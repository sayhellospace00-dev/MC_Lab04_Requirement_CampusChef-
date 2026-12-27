import { useCallback, useEffect, useState } from "react";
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
  const [isRefreshing, setIsRefreshing] = useState(false); // cờ riêng: dữ liệu cũ vẫn hiện
  const [reloadKey, setReloadKey] = useState(0);
 
  useEffect(() => {
    let isActive = true;
 
    async function loadFirstPage() {
      try {
        const page = await recipeService.list(0);
        if (!isActive) return;
        setItems(page.items);
        setTotal(page.total);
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
 
  return { items, total, status, error, isRefreshing, retry, refresh };
}
