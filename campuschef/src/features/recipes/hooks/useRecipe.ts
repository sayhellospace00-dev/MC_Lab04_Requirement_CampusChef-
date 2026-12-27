import { useCallback, useEffect, useState } from "react";
import { isAbortError, toMessage } from "@/lib/errors";
import type { Recipe } from "@/types/recipe";
import { recipeService } from "../services/recipeService";

// Discriminated union: chỉ khi status là "success" mới có recipe
export type RecipeState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; recipe: Recipe };

export function useRecipe(id: number) {
  const [state, setState] = useState<RecipeState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    recipeService
      .get(id, controller.signal)
      .then((recipe) => setState({ status: "success", recipe }))
      .catch((e: unknown) => {
        if (!isAbortError(e)) setState({ status: "error", message: toMessage(e) });
      });
    return () => controller.abort(); // rời màn hình trước khi dữ liệu về -> hủy
  }, [id, reloadKey]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setReloadKey((current) => current + 1);
  }, []);

  return { state, retry };
}