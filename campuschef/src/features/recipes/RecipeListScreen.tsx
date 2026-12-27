import { ActivityIndicator, FlatList, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { theme } from "@/constants/theme";
import { RecipeCard } from "./components/RecipeCard"; 
import { useRecipes } from "./hooks/useRecipes";

const MIN_CARD_WIDTH = 180; 
const MAX_LIST_WIDTH = 1200;

export function RecipeListScreen() {
  const { width } = useWindowDimensions()
  const { items, total, status, error, retry } = useRecipes();
 
  if (status === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.muted}>Đang tải công thức...</Text>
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

  const gap = theme.spacing.md;
  const contentWidth = Math.min(width, MAX_LIST_WIDTH) - theme.spacing.lg * 2;
  const numColumns = Math.max(2, Math.floor((contentWidth + gap) / (MIN_CARD_WIDTH + gap)));
  const cardWidth = (contentWidth - gap * (numColumns - 1)) / numColumns;
 
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={items} // mảng dữ liệu
      keyExtractor={(item) => String(item.id)} // key ổn định, duy nhất
      numColumns={2} // lưới 2 cột
      columnWrapperStyle={styles.column}
      renderItem={({ item }) => <RecipeCard recipe={item} />}
      ListHeaderComponent={
        <Text style={styles.muted}>
          Hiển thị {items.length}/{total} công thức
        </Text>
      }
      initialNumToRender={8}
    />
  );
}
 
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  list: {
  padding: theme.spacing.lg,
  gap: theme.spacing.md,
  width: "100%",
  maxWidth: MAX_LIST_WIDTH,
  alignSelf: "center",
  },
  column: { gap: theme.spacing.md },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  muted: { color: theme.colors.muted },
});
