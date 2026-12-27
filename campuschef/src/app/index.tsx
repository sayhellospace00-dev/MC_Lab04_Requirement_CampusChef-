import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { theme } from "@/constants/theme";

const URL = "https://dummyjson.com/recipes?limit=5&select=name";

export default function Index() {
  const [names, setNames] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState("Đang gọi API...");

  useEffect(() => {
    // Hàm truyền cho useEffect không được là async -> khai báo load() bên trong
    async function load() {
      try {
        const res = await fetch(URL); // GET
        if (!res.ok) {
          // fetch KHÔNG tự ném lỗi khi gặp 404, 500
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json(); // rê chuột vào data: kiểu any!
        setTotal(data.total);
        setNames(data.recipes.map((p: { name: string }) => p.name));
        setMessage(`Mã trạng thái ${res.status}`);
      } catch (e: unknown) {
        setMessage(e instanceof Error ? e.message : "Lỗi lạ");
      }
    }
    load();
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Gọi API lần đầu</Text>
      <Text style={styles.muted}>{message}</Text>
      <Text style={styles.muted}>Tổng số công thức trên server: {total}</Text>
      {names.map((name, index) => (
        <Text key={name} style={styles.item}>
          {index + 1}. {name}
        </Text>
      ))}
    </ScrollView>
  );
}
 
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.sm },
  title: { fontSize: 22, fontWeight: "800", color: theme.colors.text },
  muted: { color: theme.colors.muted },
  item: { fontSize: 16, color: theme.colors.text },
});
