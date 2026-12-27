import type { NewRecipeInput } from "@/types/recipe";

// Ô nhập luôn cho chuỗi -> giữ form ở dạng chuỗi, đổi kiểu khi kiểm tra
export type RecipeForm = {
  name: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  difficulty: NewRecipeInput["difficulty"];
  ingredients: string;
  instructions: string;
};

export type RecipeFormErrors = Partial<Record<keyof RecipeForm, string>>;

// Mỗi dòng là một mục, bỏ dòng trống
const toLines = (text: string) =>
  text.split("\n").map((line) => line.trim()).filter((line) => line.length > 0);

const isMinutes = (text: string) => /^\d+$/.test(text.trim());

export function validateRecipe(form: RecipeForm) {
  const name = form.name.trim();
  const ingredients = toLines(form.ingredients);
  const instructions = toLines(form.instructions);
  const errors: RecipeFormErrors = {};

  if (name.length < 3) errors.name = "Tên món tối thiểu 3 ký tự.";
  if (!isMinutes(form.prepTime)) errors.prepTime = "Nhập số phút.";
  if (!isMinutes(form.cookTime)) errors.cookTime = "Nhập số phút.";
  if (ingredients.length < 2) errors.ingredients = "Cần ít nhất 2 nguyên liệu (mỗi dòng một).";
  if (instructions.length < 1) errors.instructions = "Cần ít nhất 1 bước làm.";

  const input: NewRecipeInput = {
    name,
    ingredients,
    instructions,
    prepTimeMinutes: Number(form.prepTime),
    cookTimeMinutes: Number(form.cookTime),
    servings: form.servings,
    difficulty: form.difficulty,
  };

  return { errors, input, isValid: Object.keys(errors).length === 0 };
}