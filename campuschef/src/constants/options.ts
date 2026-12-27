import type { MealType, RecipeSummary, SortOption } from "@/types/recipe";

export const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "breakfast", label: "Bữa sáng" },
  { value: "lunch", label: "Bữa trưa" },
  { value: "dinner", label: "Bữa tối" },
  { value: "snack", label: "Ăn vặt" },
  { value: "dessert", label: "Tráng miệng" },
  { value: "appetizer", label: "Khai vị" },
  { value: "beverage", label: "Đồ uống" },
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "default", label: "Mặc định" },
  { value: "name", label: "Tên A→Z" },
  { value: "calories", label: "Ít calo" },
  { value: "rating", label: "Đánh giá cao" },
];

// Tham số gắn thêm vào URL cho từng kiểu sắp xếp
export const SORT_PARAMS: Record<SortOption, string> = {
  default: "",
  name: "&sortBy=name&order=asc",
  calories: "&sortBy=caloriesPerServing&order=asc",
  rating: "&sortBy=rating&order=desc",
};

export const DIFFICULTY_LABEL: Record<RecipeSummary["difficulty"], string> = {
  Easy: "Dễ",
  Medium: "Vừa",
  Hard: "Khó",
};