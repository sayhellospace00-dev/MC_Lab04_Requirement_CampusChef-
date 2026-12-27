import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { ChipGroup } from "@/components/ChipGroup";
import { EmptyState } from "@/components/EmptyState";
import { SearchBar } from "@/components/SearchBar";
import { MEAL_TYPES, SORT_OPTIONS } from "@/constants/options";
import { theme } from "@/constants/theme";
import { useDebounce } from "@/hooks/useDebounce";
import type { MealType, RecipeQuery, SortOption } from "@/types/recipe";
import { ListFooter } from "./components/ListFooter";
import { RecipeCard } from "./components/RecipeCard";
import { RecipeSkeleton } from "./components/RecipeSkeleton";
import { useRecipes } from "./hooks/useRecipes";

const MIN_CARD_WIDTH = 180; // bề rộng tối thiểu của một thẻ
const MAX_LIST_WIDTH = 1200; // màn hình quá rộng thì dừng ở đây
const MIN_KEYWORD_LENGTH = 2;

export function RecipeListScreen() {
  const { width } = useWindowDimensions(); // tự cập nhật khi đổi kích thước
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebounce(keyword.trim(), 400);

  // Từ khóa đang dùng để tìm: chỉ đổi khi rỗng hoặc đủ 2 ký tự
  const [searchTerm, setSearchTerm] = useState("");
  const isValid =
    debouncedKeyword.length === 0 || debouncedKeyword.length >= MIN_KEYWORD_LENGTH;
  if (isValid && debouncedKeyword !== searchTerm) {
    setSearchTerm(debouncedKeyword);
  }

  const [mealType, setMealType] = useState<MealType>("all");
  const [sort, setSort] = useState<SortOption>("default");
  // Ô tìm kiếm đã trống thì bỏ từ khóa cũ ngay, không chờ debounce
  const activeTerm = keyword.trim() ? searchTerm : "";

  // Đang tìm kiếm thì ưu tiên từ khóa (tìm trên mọi bữa), không thì lọc theo bữa
  const query = useMemo<RecipeQuery>(() => {
    if (activeTerm) return { kind: "search", keyword: activeTerm, sort };
    if (mealType !== "all") return { kind: "mealType", mealType, sort };
    return { kind: "all", sort };
  }, [activeTerm, mealType, sort]);

  // Bấm chip: xóa từ khóa rồi lọc theo bữa đã chọn
  function selectMealType(value: MealType) {
    setKeyword("");
    setMealType(value);
  }

  // Truyền id qua route, màn hình chi tiết tự tải dữ liệu
  function openRecipe(id: number) {
    router.push({ pathname: "/recipe/[id]", params: { id: String(id) } });
  }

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
  } = useRecipes(query);

  const isTooShort = keyword.trim().length === 1;
  const isTyping = keyword.trim() !== debouncedKeyword;

  const gap = theme.spacing.md;
  const contentWidth = Math.min(width, MAX_LIST_WIDTH) - theme.spacing.lg * 2;
  const numColumns = Math.max(2, Math.floor((contentWidth + gap) / (MIN_CARD_WIDTH + gap)));
  const cardWidth = (contentWidth - gap * (numColumns - 1)) / numColumns;

  // Nội dung khi data rỗng: xét đang tải trước, rồi mới tới lỗi và rỗng thật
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
    if (!activeTerm) return <EmptyState icon="🍳" title="Chưa có công thức nào" />;
    return (
      <EmptyState
        icon="🔎"
        title="Không có công thức phù hợp"
        message={`Không tìm thấy kết quả cho "${activeTerm}".`}
        action={<AppButton title="Xóa từ khóa" variant="outline" onPress={() => setKeyword("")} />}
      />
    );
  }

  return (
    <FlatList
      key={numColumns} // đổi số cột thì phải tạo lại FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={status === "success" ? items : []}
      keyExtractor={(item) => String(item.id)}
      numColumns={numColumns}
      columnWrapperStyle={styles.column} // khoảng cách giữa các cột
      renderItem={({ item }) => (
        <View style={{ width: cardWidth, flexShrink: 1 }}>
          <RecipeCard recipe={item} onPress={openRecipe} />
        </View>
      )}
      keyboardShouldPersistTaps="handled"
      // Truyền phần tử JSX để ô nhập không bị tạo lại
      ListHeaderComponent={
        <View style={styles.header}>
          <SearchBar value={keyword} onChangeText={setKeyword} placeholder="Tìm món ăn..." />
          <ChipGroup
            options={MEAL_TYPES}
            selected={activeTerm ? "all" : mealType}
            onSelect={selectMealType}
          />
          <View style={styles.sortRow}>
            <Text style={styles.muted}>Sắp xếp</Text>
            <View style={styles.sortChips}>
              <ChipGroup options={SORT_OPTIONS} selected={sort} onSelect={setSort} />
            </View>
          </View>
          <View style={styles.countRow}>
          <Text style={[styles.muted, styles.countText]}>
            {isTooShort
              ? "Nhập ít nhất 2 ký tự để tìm"
              : isTyping
                ? "Đang chờ bạn gõ xong..."
                : status === "success"
                  ? `Hiển thị ${items.length}/${total} công thức`
                  : " "}
          </Text>
            <Pressable onPress={() => router.push("/new")} hitSlop={8}>
              <Text style={styles.addButton}>+ Thêm món</Text>
            </Pressable>
          </View>
        </View>
      }
      ListEmptyComponent={renderEmpty()}
      refreshing={isRefreshing}
      onRefresh={refresh}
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
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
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
  header: { gap: theme.spacing.sm },
  sortRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
  sortChips: { flex: 1 },
  countRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
  countText: { flex: 1 },
  addButton: { color: theme.colors.primary, fontWeight: "800" },
  muted: { color: theme.colors.muted },
});