type Difficulty = "Easy" | "Medium" | "Hard";

export interface RecipeSummary { 
    id: number; 
    name: string; 
    image: string; 
    cuisine: string; 
    difficulty: Difficulty; 
    prepTimeMinutes: number; 
    cookTimeMinutes: number; 
    caloriesPerServing: number; 
    rating: number;
}
 
export interface Recipe extends RecipeSummary {
  ingredients: string[];
  instructions: string[];
  servings: number;
  tags: string[];
  mealType: string[];
  reviewCount: number;
}

export interface RecipeListResponse {
  recipes: unknown[];
  total: number;
  skip: number;
  limit: number;
}

export type MealType =
  | "all"
  | "breakfast"
  | "lunch"
  | "dinner"
  | "snack"
  | "dessert"
  | "appetizer"
  | "beverage";

export const MEAL_TYPE_OPTIONS: { value: MealType; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "breakfast", label: "Bữa sáng" },
  { value: "lunch", label: "Bữa trưa" },
  { value: "dinner", label: "Bữa tối" },
  { value: "snack", label: "Ăn vặt" },
  { value: "dessert", label: "Tráng miệng" },
  { value: "appetizer", label: "Khai vị" },
  { value: "beverage", label: "Đồ uống" },
];

export type SortOption = "default" | "name" | "calories" | "rating";

// Discriminated union: mỗi kiểu truy vấn có đúng các trường nó cần
export type RecipeQuery =
  | { kind: "all"; sort: SortOption }
  | { kind: "search"; keyword: string; sort: SortOption }
  | { kind: "mealType"; mealType: MealType; sort: SortOption };

export interface NewRecipeInput {
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: Difficulty;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDifficulty(value: unknown): value is Difficulty {
  return (
    value === "Easy" ||
    value === "Medium" ||
    value === "Hard"
  );
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string")
  );
}

// Type guard
export function isRecipeSummary(value: unknown): value is RecipeSummary {
  if (!isRecord(value)) 
    return false;
  return (
    Number.isFinite(value.id) &&
    typeof value.name === "string" &&
    typeof value.image === "string" &&
    typeof value.cuisine === "string" &&
    isDifficulty(value.difficulty) &&
    Number.isFinite(value.prepTimeMinutes) &&
    Number.isFinite(value.cookTimeMinutes) &&
    Number.isFinite(value.caloriesPerServing) &&
    Number.isFinite(value.rating)
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value) || !isRecipeSummary(value)) {
    return false;
    }
  return (
    isStringArray(value.ingredients) &&
    isStringArray(value.instructions) &&
    Number.isFinite(value.servings) &&
    isStringArray(value.tags) &&
    isStringArray(value.mealType) &&
    Number.isFinite(value.reviewCount)
  );
}