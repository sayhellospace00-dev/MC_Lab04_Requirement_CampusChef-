import { Redirect } from "expo-router";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { DIFFICULTY_LABEL } from "@/constants/options";
import { theme } from "@/constants/theme";
import type { Recipe } from "@/types/recipe";
import { formatTime, getTotalTime } from "@/utils/formatTime";
import { useRecipe } from "./hooks/useRecipe";

export function RecipeDetailScreen({ id }: { id: number }) {
  const { state, retry } = useRecipe(id);

  switch (state.status) {
    case "loading":
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.muted}>Đang tải công thức...</Text>
        </View>
      );
    case "error":
      return (
        <View style={styles.center}>
          <EmptyState
            icon="📡"
            title="Không tải được công thức"
            message={state.message}
            action={<AppButton title="Thử lại" onPress={retry} />}
          />
        </View>
      );
    case "notFound":
      return <Redirect href="/" />;
    case "success":
      return <RecipeDetailView recipe={state.recipe} />;
  }
}

function RecipeDetailView({ recipe }: { recipe: Recipe }) {
  const stats = [
    {
      label: "Tổng thời gian",
      value: formatTime(getTotalTime(recipe.prepTimeMinutes, recipe.cookTimeMinutes)),
    },
    { label: "Khẩu phần", value: `${recipe.servings} người` },
    { label: "Độ khó", value: DIFFICULTY_LABEL[recipe.difficulty] },
    { label: "Calo/phần", value: String(recipe.caloriesPerServing) },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Image source={{ uri: recipe.image }} style={styles.image} />
      <Text style={styles.title}>{recipe.name}</Text>
      <Text style={styles.muted}>
        {recipe.cuisine} · ★ {recipe.rating.toFixed(1)} ({recipe.reviewCount} đánh giá)
      </Text>

      <View style={styles.stats}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.stat}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.tags}>{recipe.tags.map((tag) => `#${tag}`).join(" ")}</Text>

      <Text style={styles.section}>Nguyên liệu ({recipe.ingredients.length})</Text>
      {recipe.ingredients.map((ingredient, index) => (
        <Text key={index} style={styles.body}>
          • {ingredient}
        </Text>
      ))}

      <Text style={styles.section}>Cách làm</Text>
      {recipe.instructions.map((step, index) => (
        <View key={index} style={styles.step}>
          <Text style={styles.stepNumber}>{index + 1}</Text>
          <Text style={[styles.body, styles.stepText]}>{step}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    paddingBottom: 48,
    width: "100%",
    maxWidth: 600, // web không bị kéo quá rộng
    alignSelf: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  image: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.skeleton,
  },
  title: { fontSize: 22, fontWeight: "800", color: theme.colors.text },
  muted: { color: theme.colors.muted },
  stats: { flexDirection: "row", gap: theme.spacing.sm },
  stat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    backgroundColor: "#E8F5EC",
  },
  statValue: { fontWeight: "800", color: theme.colors.primary },
  statLabel: { fontSize: 11, color: theme.colors.muted },
  tags: { fontWeight: "700", color: theme.colors.danger },
  section: { fontSize: 18, fontWeight: "800", color: theme.colors.text, marginTop: theme.spacing.md },
  body: { fontSize: 15, lineHeight: 22, color: theme.colors.text },
  step: { flexDirection: "row", gap: theme.spacing.sm },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: "hidden",
    textAlign: "center",
    lineHeight: 24,
    color: "#FFFFFF",
    fontWeight: "700",
    backgroundColor: theme.colors.primary,
  },
  stepText: { flex: 1 },
});