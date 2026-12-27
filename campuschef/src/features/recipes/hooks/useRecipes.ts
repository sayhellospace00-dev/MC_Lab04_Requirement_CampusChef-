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
  const [reloadKey, setReloadKey] = useState(0);
 
  useEffect(() => {
    let isActive = true; // cờ: màn hình còn hiển thị hay không
 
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
    }
 
    loadFirstPage();
    return () => {
      isActive = false; // cleanup: bỏ qua kết quả về trễ
    };
  }, [reloadKey]);
 
  const retry = useCallback(() => {
    setError(null);
    setStatus("loading");
    setReloadKey((current) => current + 1); // đổi dependency -> effect chạy lại
  }, []);
 
  return { items, total, status, error, retry };
}
