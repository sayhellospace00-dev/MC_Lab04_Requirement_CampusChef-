import { ApiError } from "./http";
 
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
 
// Chỉ thử lại khi lỗi TẠM THỜI: mất mạng hoặc 5xx.
// Lỗi 4xx là request sai -> thử lại bao nhiêu lần cũng vẫn sai.
export function isRetryable(e: unknown): boolean {
  if (e instanceof ApiError) return e.status >= 500;
  return e instanceof TypeError; // fetch ném TypeError khi mất mạng
}
 
// Exponential backoff: chờ 500 ms, 1000 ms, 2000 ms giữa các lần thử
export async function withRetry<T>(
  task: () => Promise<T>,
  retries = 3,
  baseDelay = 500,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await task();
    } catch (e: unknown) {
      if (attempt >= retries || !isRetryable(e)) throw e;
      const delay = baseDelay * 2 ** attempt;
      console.log(`[retry] Lần ${attempt + 1} thất bại, thử lại sau ${delay} ms`);
      await wait(delay);
    }
  }
}