import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

export function QuantityStepper({ value, onChange, min = 1, max = 20 }: QuantityStepperProps) {
  return (
    <View style={styles.row}>
      <Pressable style={styles.button} onPress={() => onChange(Math.max(min, value - 1))}>
        <Text style={styles.sign}>−</Text>
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable style={styles.button} onPress={() => onChange(Math.min(max, value + 1))}>
        <Text style={styles.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8F5EC",
  },
  sign: { fontSize: 20, fontWeight: "800", color: theme.colors.primary },
  value: { minWidth: 24, textAlign: "center", fontSize: 18, fontWeight: "800", color: theme.colors.text },
});