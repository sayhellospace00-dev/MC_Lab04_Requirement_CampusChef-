import { useRef, useState } from "react";
import { toMessage } from "@/lib/errors";
import type { NewRecipeInput } from "@/types/recipe";
import { recipeService, type CreatedRecipe } from "../services/recipeService";

export type CreateState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string }
  | { status: "success"; recipe: CreatedRecipe };

export function useCreateRecipe() {
  const [state, setState] = useState<CreateState>({ status: "idle" });
  const submittingRef = useRef(false); // chặn bấm "Gửi" hai lần liên tiếp

  async function create(input: NewRecipeInput) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setState({ status: "submitting" });
    try {
      const recipe = await recipeService.create(input);
      setState({ status: "success", recipe });
    } catch (e: unknown) {
      setState({ status: "error", message: toMessage(e) });
    } finally {
      submittingRef.current = false;
    }
  }

  return { state, create };
}