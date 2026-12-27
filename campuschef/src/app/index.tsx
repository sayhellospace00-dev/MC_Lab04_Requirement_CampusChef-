import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { theme } from "@/constants/theme";
import {
  isRecipeSummary,
  type RecipeListResponse,
  type RecipeSummary,
} from "@/types/recipe";
import { formatTime, getTotalTime, isQuickRecipe } from "@/utils/formatTime";

const API_URL = "https://dummyjson.com/recipes?limit=5";

export default function Index() {
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState("Đang gọi API...");

  useEffect(() => {
    // Hàm truyền cho useEffect không được là async -> khai báo load() bên trong
    async function load() {
      try {
        const res = await fetch(API_URL); // GET
        if (!res.ok) {
          // fetch KHÔNG tự ném lỗi khi gặp 404, 500
          throw new Error(`HTTP ${res.status}`);
        }
        // as: chỉ là lời hứa của lập trình viên, TypeScript không kiểm tra lúc chạy
        const data = (await res.json()) as RecipeListResponse;
        const valid = data.recipes.filter(isRecipeSummary); // unknown[] -> RecipeSummary[]
        setTotal(data.total);
        setRecipes(valid);
        setMessage(`Hợp lệ ${valid.length}/${data.recipes.length} công thức`);
      } catch (e: unknown) {
        setMessage(e instanceof Error ? e.message : "Lỗi lạ");
      }
    }
    load();
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Dữ liệu đã gắn kiểu</Text>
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