import { FlatList, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { theme } from "@/constants/theme";
import { ListFooter } from "./components/ListFooter";
import { RecipeCard } from "./components/RecipeCard";
import { RecipeSkeleton } from "./components/RecipeSkeleton";
import { useRecipes } from "./hooks/useRecipes";

const MIN_CARD_WIDTH = 180; 
const MAX_LIST_WIDTH = 1200;

export function RecipeListScreen() {
  const { width } = useWindowDimensions()
  const {
    items,
    total,
    status,
    error,
    isRefreshing,
    isLoadingMore,
    loadMoreError,
    hasMore,
    retry,
    refresh,
    loadMore,
  } = useRecipes(); 

  const gap = theme.spacing.md;
  const contentWidth = Math.min(width, MAX_LIST_WIDTH) - theme.spacing.lg * 2;
  const numColumns = Math.max(2, Math.floor((contentWidth + gap) / (MIN_CARD_WIDTH + gap)));
  const cardWidth = (contentWidth - gap * (numColumns - 1)) / numColumns;  
  
  function renderEmpty() {
    if (status === "loading") return <RecipeSkeleton cardWidth={cardWidth} />;
    if (status === "error") {
      return (
        <EmptyState
          icon="📡"
          title="Không tải được công thức"
          message={error ?? undefined}
          action={<AppButton title="Thử lại" onPress={retry} />}
        />
      );
    }
    return <EmptyState icon="🍳" title="Chưa có công thức nào" />;
  }

  return (
    <FlatList
      key={numColumns}
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={status === "success" ? items : []}
      keyExtractor={(item) => String(item.id)}
      numColumns={2} // lưới 2 cột
      columnWrapperStyle={styles.column}
      renderItem={({ item }) => <RecipeCard recipe={item} />}
      // Header cuộn cùng danh sách, không làm mất ảo hóa
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.heading}>Công thức cho sinh viên</Text>
          {status === "success" && (
            <Text style={styles.muted}>
              Hiển thị {items.length}/{total} công thức · kéo xuống để làm mới
            </Text>
          )}
        </View>
      }
      ListEmptyComponent={renderEmpty()}
            ListFooterComponent={
        status === "success" && items.length > 0 ? (
          <ListFooter
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
            error={loadMoreError}
            onRetry={loadMore}
          />
        ) : undefined
      }
      onEndReached={loadMore} // gọi khi cuộn GẦN tới cuối
      onEndReachedThreshold={0.5} // còn khoảng nửa màn hình
      refreshing={isRefreshing}
      onRefresh={refresh}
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
  header: { gap: theme.spacing.xs, marginBottom: theme.spacing.md },
  heading: { fontSize: 22, fontWeight: "800", color: theme.colors.text },
  muted: { color: theme.colors.muted },
});
