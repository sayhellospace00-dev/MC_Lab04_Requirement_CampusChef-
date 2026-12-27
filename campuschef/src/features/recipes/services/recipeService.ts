import { SORT_PARAMS } from "@/constants/options";
import { getJson, postJson } from "@/lib/http";
import { withRetry } from "@/lib/retry";
import {
  isRecipeSummary,
  type RecipeListResponse,
  type RecipeSummary,
  type RecipeQuery,
  isRecipe,
  type Recipe,
  type NewRecipeInput,
} from "@/types/recipe";

export const PAGE_SIZE = 10;

const LIST_FIELDS =
  "id,name,image,cuisine,difficulty,prepTimeMinutes,cookTimeMinutes,caloriesPerServing,rating";

export type CreatedRecipe = { id: number; name: string; status: number };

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

  // POST không bọc withRetry: gửi lại có thể tạo trùng món
  async create(input: NewRecipeInput): Promise<CreatedRecipe> {
    const { status, data } = await postJson<{ id?: unknown; name?: unknown }>("/recipes/add", input);
    if (typeof data.id !== "number" || typeof data.name !== "string") {
      throw new Error("Server trả về dữ liệu không đúng định dạng.");
    }
    return { id: data.id, name: data.name, status };
  },
};