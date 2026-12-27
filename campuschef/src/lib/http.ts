// Tầng thấp nhất: MỌI request của app đi qua file này
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "https://dummyjson.com";
 
// Lỗi HTTP mang theo mã trạng thái để tầng trên quyết định cách xử lý
export class ApiError extends Error {
  readonly status: number;
 
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}
 
// Generic: người gọi cho biết kiểu T mong đợi
export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    throw new ApiError(res.status, `HTTP ${res.status} tại ${path}`);
  }
  return (await res.json()) as T;
}
