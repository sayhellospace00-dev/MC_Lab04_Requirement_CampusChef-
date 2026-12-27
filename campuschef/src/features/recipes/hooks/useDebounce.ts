import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // gõ tiếp trước khi hết giờ -> hủy hẹn giờ cũ
  }, [value, delay]);

  return debounced;
}

