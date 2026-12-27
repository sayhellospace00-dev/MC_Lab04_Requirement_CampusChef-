import { useCallback, useEffect, useRef, useState } from "react";
import { toMessage } from "@/lib/errors";
import type { RecipeSummary } from "@/types/recipe";
import { recipeService } from "../services/recipeService";
 
// MỘT biến trạng thái kiểu union thay cho isLoading, isError, isSuccess rời rạc
export type LoadStatus = "loading" | "success" | "error";
 
export function useRecipes() {
  const [items, setItems] = useState<RecipeSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  // Cờ chặn bằng ref: đổi NGAY, không chờ render lại như state
  const loadingMoreRef = useRef(false);

 
  useEffect(() => {
    let isActive = true;
 
    async function loadFirstPage() {
      try {
        const page = await recipeService.list(0);
        if (!isActive) return;
        setItems(page.items);
        setTotal(page.total);
        setLoadMoreError(null);
        setStatus("success");
      } catch (e: unknown) {
        if (!isActive) return;
        setError(toMessage(e));
        setStatus("error");
      }
      finally {
        if (isActive) setIsRefreshing(false);
      }
    }
 
    loadFirstPage();
    return () => {
      isActive = false;
    };
  }, [reloadKey]);

  const hasMore = items.length < total; // derived data, không lưu thành state
 
  const loadMore = useCallback(async () => {
    // onEndReached có thể gọi nhiều lần liên tiếp: chặn khi đang tải, đã hết, hoặc chưa xong trang đầu
    if (loadingMoreRef.current || !hasMore || status !== "success") return;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    setLoadMoreError(null);
    try {
      const page = await recipeService.list(items.length); // skip = số đã có
      setItems((prev) => [...prev, ...page.items]); // functional update: luôn nối vào mảng mới nhất
      setTotal(page.total);
    } catch (e: unknown) {
      setLoadMoreError(toMessage(e)); // giữ nguyên sản phẩm đã có
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [hasMore, status, items.length]);
  
  const retry = useCallback(() => {
    setError(null);
    setStatus("loading");
    setReloadKey((current) => current + 1);
  }, []);

  // Kéo để làm mới: KHÔNG đổi status về loading, danh sách cũ vẫn hiển thị
  const refresh = useCallback(() => {
    setIsRefreshing(true);
    setReloadKey((current) => current + 1);
  }, []);
 
    return {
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
  };
}
