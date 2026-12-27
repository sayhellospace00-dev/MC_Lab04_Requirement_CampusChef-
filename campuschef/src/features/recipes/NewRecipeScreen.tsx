import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { AppButton } from "@/components/AppButton";
import { ChipGroup } from "@/components/ChipGroup";
import { QuantityStepper } from "@/components/QuantityStepper";
import { DIFFICULTY_LABEL } from "@/constants/options";
import { theme } from "@/constants/theme";
import { useCreateRecipe } from "./hooks/useCreateRecipe";
import { validateRecipe, type RecipeForm, type RecipeFormErrors } from "../utils/validateRecipe";

const DIFFICULTY_OPTIONS = (["Easy", "Medium", "Hard"] as const).map((value) => ({
  value,
  label: DIFFICULTY_LABEL[value],
}));

const INITIAL_FORM: RecipeForm = {
  name: "",
  prepTime: "10",
  cookTime: "20",
  servings: 2,
  difficulty: "Easy",
  ingredients: "",
  instructions: "",
};

type FieldProps = TextInputProps & { label: string; error?: string };

// Khai báo NGOÀI màn hình để ô nhập không bị tạo lại (mất bàn phím)
function Field({ label, error, style, multiline, ...props }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        multiline={multiline}
        placeholderTextColor={theme.colors.muted}
        style={[styles.input, multiline && styles.multiline, style]}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

export function NewRecipeScreen() {
  const [form, setForm] = useState<RecipeForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<RecipeFormErrors>({});
  const { state, create } = useCreateRecipe();

  function update<K extends keyof RecipeForm>(key: K, value: RecipeForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function submit() {
    const result = validateRecipe(form);
    setErrors(result.errors);
    if (result.isValid) create(result.input);
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Field label="Tên món" placeholder="Ví dụ: Phở bò" value={form.name}
          onChangeText={(text) => update("name", text)} error={errors.name} />

        <View style={styles.row}>
          <View style={styles.half}>
            <Field label="Chuẩn bị (phút)" keyboardType="number-pad" value={form.prepTime}
              onChangeText={(text) => update("prepTime", text)} error={errors.prepTime} />
          </View>
          <View style={styles.half}>
            <Field label="Nấu (phút)" keyboardType="number-pad" value={form.cookTime}
              onChangeText={(text) => update("cookTime", text)} error={errors.cookTime} />
          </View>
        </View>

        <Text style={styles.label}>Khẩu phần</Text>
        <QuantityStepper max={12} value={form.servings} onChange={(value) => update("servings", value)} />

        <Text style={styles.label}>Độ khó</Text>
        <ChipGroup options={DIFFICULTY_OPTIONS} selected={form.difficulty}
          onSelect={(value) => update("difficulty", value)} />

        <Field label="Nguyên liệu (mỗi dòng một)" multiline placeholder={"Bánh phở\nThịt bò"}
          value={form.ingredients} onChangeText={(text) => update("ingredients", text)}
          error={errors.ingredients} />
        <Field label="Các bước (mỗi dòng một)" multiline placeholder={"Ninh xương 6 giờ\nTrụng bánh, chan nước dùng"}
          value={form.instructions} onChangeText={(text) => update("instructions", text)}
          error={errors.instructions} />

        <AppButton 
          title={state.status === "submitting" ? "Đang gửi..." : "Gửi công thức"} 
          disabled={state.status === "submitting"}
          onPress={submit}        
        />

        {state.status === "success" && (
          <Text style={styles.success}>
            ✓ Server đã tạo công thức #{state.recipe.id} “{state.recipe.name}” (mã {state.recipe.status}).
            DummyJSON chỉ giả lập nên món này không xuất hiện trong danh sách.
          </Text>
        )}
        {state.status === "error" && <Text style={styles.error}>{state.message}</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.sm, width: "100%", maxWidth: 600, alignSelf: "center" },
  row: { flexDirection: "row", gap: theme.spacing.md },
  half: { flex: 1 },
  field: { gap: theme.spacing.xs },
  label: { fontWeight: "700", color: theme.colors.text },
  input: {
    padding: theme.spacing.md,
    fontSize: 15,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
  },
  multiline: { minHeight: 80, textAlignVertical: "top" },
  error: { color: theme.colors.danger },
  success: { color: theme.colors.success },
});