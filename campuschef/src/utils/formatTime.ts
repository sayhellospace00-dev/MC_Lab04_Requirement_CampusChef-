/**Quy đổi thời gian ra tiếng Việt*/
export function formatTime(totalMinutes: number): string {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) {
    return "0 phút";
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} phút`;
  }

  if (minutes === 0) {
    return `${hours} giờ`;
  }

  return `${hours} giờ ${minutes} phút`;
}

/**Tính tổng thời gian chuẩn bị và nấu.*/
export function getTotalTime(
  prepTimeMinutes: number,
  cookTimeMinutes: number
): number {
  return prepTimeMinutes + cookTimeMinutes;
}

/** Kiểm tra công thức có nhãn "Nhanh" hay không.*/
export function isQuickRecipe(
  prepTimeMinutes: number,
  cookTimeMinutes: number
): boolean {
  return getTotalTime(prepTimeMinutes, cookTimeMinutes) <= 30;
}