import { Redirect, useLocalSearchParams } from "expo-router";
import { RecipeDetailScreen } from "@/features/recipes/RecipeDetailScreen";

export default function RecipeRoute() {
  // Tham số route luôn là chuỗi -> đổi sang số và kiểm tra
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);

  if (!Number.isInteger(recipeId) || recipeId <= 0) {
    return <Redirect href="/" />;
  }
  return <RecipeDetailScreen id={recipeId} />;
}