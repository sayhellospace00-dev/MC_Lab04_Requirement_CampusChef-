import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
 
export default function Index() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>CampusChef</Text>
      <Text style={styles.subtitle}>Dữ liệu sản phẩm lấy từ REST API</Text>
    </View>
  );
}
 
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.background,
  },
  title: { fontSize: 28, fontWeight: "800", color: theme.colors.primary },
  subtitle: { color: theme.colors.muted },
});
