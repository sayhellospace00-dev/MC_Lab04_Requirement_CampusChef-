import { getJson } from "@/lib/http";
import {
  isRecipeSummary,
  type RecipeListResponse,
  type RecipeSummary,
} from "@/types/recipe";

export const PAGE_SIZE = 10;
const LIST_FIELDS = [
  "id",
  "name",
  "image",
  "cuisine",
  "difficulty",
  "prepTimeMinutes",
  "cookTimeMinutes",
  "caloriesPerServing",
  "rating",
].join(",");

export type RecipePage = {
  items: RecipeSummary[];
  total: number;
};
 
// Service: hàm có tên nghiệp vụ. Màn hình không cần biết URL hay fetch.
export const recipeService = {
  async list(skip: number): Promise<RecipePage> {
    const data = await getJson<RecipeListResponse>(
      `/recipes?limit=${PAGE_SIZE}&skip=${skip}&select=${LIST_FIELDS}`,
    );
    if (!Array.isArray(data.recipes)) {
      throw new Error("Dữ liệu công thức không đúng định dạng.");
    }
    return { items: data.recipes.filter(isRecipeSummary), total: data.total };
  },
};
