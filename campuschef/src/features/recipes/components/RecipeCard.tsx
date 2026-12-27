import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { DIFFICULTY_LABEL } from "@/constants/options";
import { theme } from "@/constants/theme";
import type { RecipeSummary } from "@/types/recipe";
import { formatTime, getTotalTime, isQuickRecipe } from "@/utils/formatTime";

type RecipeCardProps = {
  recipe: RecipeSummary;
  onPress: (id: number) => void; // báo sự kiện cho cha bằng callback
};

export function RecipeCard({ recipe, onPress }: RecipeCardProps) {
  const isQuick = isQuickRecipe(recipe.prepTimeMinutes, recipe.cookTimeMinutes);
  const totalTime = getTotalTime(recipe.prepTimeMinutes, recipe.cookTimeMinutes);

  return (
    <Pressable
      onPress={() => onPress(recipe.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View>
        {/* Ảnh từ mạng: phải có kích thước, ở đây là rộng 100% và tỉ lệ vuông */}
        <Image source={{ uri: recipe.image }} style={styles.image} />
        {isQuick && <Text style={styles.badge}>⚡ Nhanh</Text>}
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {recipe.cuisine} · {DIFFICULTY_LABEL[recipe.difficulty]}
        </Text>
        <View style={styles.bottom}>
          <Text style={styles.time}>⏱ {formatTime(totalTime)}</Text>
          <Text style={styles.rating}>★ {recipe.rating.toFixed(1)}</Text>
        </View>
        <Text style={styles.meta}>{recipe.caloriesPerServing} kcal/phần</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  card: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  image: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: theme.colors.skeleton,
  },
  badge: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.radius.sm,
    overflow: "hidden",
    backgroundColor: theme.colors.danger,
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  info: { padding: theme.spacing.sm, gap: 4 },
  title: { fontSize: 15, fontWeight: "700", color: theme.colors.text },
  meta: { fontSize: 12, color: theme.colors.muted },
  bottom: { flexDirection: "row", justifyContent: "space-between" },
  time: { fontSize: 13, fontWeight: "700", color: theme.colors.text },
  rating: { fontSize: 13, fontWeight: "700", color: theme.colors.star },
});