import { SORT_PARAMS } from "@/constants/options";
import { getJson } from "@/lib/http";
import { withRetry } from "@/lib/retry";
import {
  isRecipeSummary,
  type RecipeListResponse,
  type RecipeSummary,
  type RecipeQuery,
  isRecipe,
  type Recipe,
} from "@/types/recipe";

export const PAGE_SIZE = 10;

const LIST_FIELDS =
  "id,name,image,cuisine,difficulty,prepTimeMinutes,cookTimeMinutes,caloriesPerServing,rating";

export type RecipePage = {
  items: RecipeSummary[];
  total: number;
};

// Mỗi kiểu truy vấn ứng với một endpoint REST
function pathFor(query: RecipeQuery): string {
  switch (query.kind) {
    case "all":
      return "/recipes?";
    case "search":
      return `/recipes/search?q=${encodeURIComponent(query.keyword)}&`;
    case "mealType":
      return query.mealType === "all" ? "/recipes?" : `/recipes/meal-type/${query.mealType}?`;
  }
}

export const recipeService = {
  async list(query: RecipeQuery, skip: number, signal?: AbortSignal): Promise<RecipePage> {
    const url = `${pathFor(query)}limit=${PAGE_SIZE}&skip=${skip}&select=${LIST_FIELDS}${SORT_PARAMS[query.sort]}`;
    // GET an toàn để gọi lại nhiều lần -> bọc bằng withRetry
    const data = await withRetry(() => getJson<RecipeListResponse>(url, signal));
    if (!Array.isArray(data.recipes)) {
      throw new Error("Dữ liệu công thức không đúng định dạng.");
    }
    return { items: data.recipes.filter(isRecipeSummary), total: data.total };
  },

  // GET /recipes/{id}
  async get(id: number, signal?: AbortSignal): Promise<Recipe> {
    const data = await withRetry(() => getJson<unknown>(`/recipes/${id}`, signal));
    if (!isRecipe(data)) {
      throw new Error("Dữ liệu công thức không đúng định dạng.");
    }
    return data;
  },
};