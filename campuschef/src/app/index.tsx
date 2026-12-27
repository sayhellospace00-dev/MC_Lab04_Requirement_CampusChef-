import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { theme } from "@/constants/theme";
import { useRecipes } from "@/features/recipes/hooks/useRecipes";
import { formatTime, getTotalTime, isQuickRecipe } from "@/utils/formatTime";

export default function Index() {
  // Màn hình chỉ lấy dữ liệu và trạng thái từ hook, không biết fetch hay URL
  const { items, total, status, error, retry } = useRecipes();

  if (status === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.muted}>Đang tải công thức món ăn...</Text>
      </View>
    );
  }
 
  if (status === "error") {
    return (
      <View style={styles.center}>
        <EmptyState
          icon="📡"
          title="Không tải được"
          message={error ?? undefined}
          action={<AppButton title="Thử lại" onPress={retry} />}
        />
      </View>
    );
  }


  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.muted}>
        Hiển thị {items.length}/{total} sản phẩm
      </Text>
      {items.map((recipe) => (
        <Text key={recipe.id} style={styles.item}>
          #{recipe.id} {recipe.name} ·{" "}
          {recipe.cuisine} ·{" "} {recipe.difficulty}
          {" "}· {formatTime(getTotalTime(recipe.prepTimeMinutes, recipe.cookTimeMinutes))}
          {" "}· ★ {recipe.rating}
          {" "}· {recipe.caloriesPerServing}
          {isQuickRecipe(recipe.prepTimeMinutes, recipe.cookTimeMinutes) && " · Nhanh"}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.sm },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  muted: { color: theme.colors.muted },
  item: { fontSize: 16, color: theme.colors.text },
});