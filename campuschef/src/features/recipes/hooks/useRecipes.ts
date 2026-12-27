import { useCallback, useEffect, useRef, useState } from "react";
import { isAbortError, toMessage } from "@/lib/errors";
import type { RecipeSummary, RecipeQuery } from "@/types/recipe";
import { recipeService } from "../services/recipeService";
 
// MỘT biến trạng thái kiểu union thay cho isLoading, isError, isSuccess rời rạc
export type LoadStatus = "loading" | "success" | "error";
 
// query phải ỔN ĐỊNH (tạo bằng useMemo ở màn hình), nếu không effect chạy mãi
export function useRecipes(query: RecipeQuery) {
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
  const moreControllerRef = useRef<AbortController | null>(null);
 
  // Query đổi -> về trạng thái tải lần đầu NGAY trong lần render này
  const [prevQuery, setPrevQuery] = useState(query);
  if (query !== prevQuery) {
    setPrevQuery(query);
    setItems([]);
    setStatus("loading");
    setError(null);
  }
  
  useEffect(() => {
    const controller = new AbortController();
    moreControllerRef.current?.abort(); // hủy luôn request "tải thêm" của query cũ

    async function loadFirstPage() {
      try {
        const page = await recipeService.list(query, 0, controller.signal);
        setItems(page.items);
        setTotal(page.total);
        setLoadMoreError(null);
        setStatus("success");
      } catch (e: unknown) {
        if (isAbortError(e)) return; // request cũ bị hủy: không phải lỗi
        setError(toMessage(e));
        setStatus("error");
      }
      finally {
        if (!controller.signal.aborted) setIsRefreshing(false);
      }
    }
 
    loadFirstPage();
    return () => controller.abort(); // query đổi hoặc rời màn hình -> hủy request cũ
  }, [query, reloadKey]);

  const hasMore = items.length < total;
 
  const loadMore = useCallback(async () => {
    // onEndReached có thể gọi nhiều lần liên tiếp: chặn khi đang tải, đã hết, hoặc chưa xong trang đầu
    if (loadingMoreRef.current || !hasMore || status !== "success") return;
    loadingMoreRef.current = true;
    const controller = new AbortController();
    moreControllerRef.current = controller;
    setIsLoadingMore(true);
    setLoadMoreError(null);
    try {
      const page = await recipeService.list(query, items.length, controller.signal);
      setItems((prev) => [...prev, ...page.items]);
      setTotal(page.total);
    } catch (e: unknown) {
      if (!isAbortError(e)) setLoadMoreError(toMessage(e));
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [hasMore, status, query, items.length]);
  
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
