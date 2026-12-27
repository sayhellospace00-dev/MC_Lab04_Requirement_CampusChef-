import { StyleSheet, View } from "react-native";
import { theme } from "@/constants/theme";
 
// Khối xám có HÌNH DẠNG giống Card thật: người dùng thấy app "nhanh" hơn vòng quay trống
function SkeletonCard({ width }: { width: number }) {
  return (
    <View style={[styles.card, { width }]}>
      <View style={styles.image} />
      <View style={styles.info}>
        <View style={[styles.line, { width: "80%" }]} />
        <View style={[styles.line, { width: "50%" }]} />
        <View style={[styles.line, { width: "35%" }]} />
      </View>
    </View>
  );
}

type RecipeSkeletonProps = {
  cardWidth: number;
  count?: number;
};

export function RecipeSkeleton({ cardWidth, count = 6 }: RecipeSkeletonProps) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }, (_, index) => (
        <SkeletonCard key={index} width={cardWidth} />
      ))}
    </View>
  );
}
 
const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.md },
  card: {
    overflow: "hidden",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  image: { width: "100%", aspectRatio: 1, backgroundColor: theme.colors.skeleton },
  info: { padding: theme.spacing.sm, gap: theme.spacing.sm },
  line: { height: 12, borderRadius: 6, backgroundColor: theme.colors.skeleton },
});
