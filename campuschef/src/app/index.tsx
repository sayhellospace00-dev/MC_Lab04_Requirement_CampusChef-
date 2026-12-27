import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { theme } from "@/constants/theme";
import { RecipeSummary, } from "@/types/recipe";
import { recipeService } from "@/features/recipes/services/recipeService";
import { formatTime, getTotalTime, isQuickRecipe } from "@/utils/formatTime";

export default function Index() {
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState("Đang gọi API...");

  useEffect(() => {
    // Hàm truyền cho useEffect không được là async -> khai báo load() bên trong
    async function load() {
      try {
        const page = await recipeService.list(0); // không còn URL, fetch, res.ok
        setRecipes(page.items);
        setTotal(page.total);
        setMessage(`Đã tải ${page.items.length} công thức qua recipeService`);
      } catch (e: unknown) {
        setMessage(e instanceof Error ? e.message : "Lỗi lạ");
      }
    }
    load();
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Gọi API qua service</Text>
      <Text style={styles.muted}>{message}</Text>
      <Text style={styles.muted}>Tổng số công thức trên server: {total}</Text>
      {recipes.map((recipe) => (
        // recipe có kiểu RecipeSummary: gõ recipe. là VS Code gợi ý đủ trường
        <Text key={recipe.id} style={styles.item}>
          #{recipe.id} {recipe.name} ·{" "}
          {formatTime(getTotalTime(recipe.prepTimeMinutes, recipe.cookTimeMinutes))}
          {" "}· ★ {recipe.rating}
          {isQuickRecipe(recipe.prepTimeMinutes, recipe.cookTimeMinutes) && " · Nhanh"}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.sm },
  title: { fontSize: 22, fontWeight: "800", color: theme.colors.text },
  muted: { color: theme.colors.muted },
  item: { fontSize: 16, color: theme.colors.text },
});