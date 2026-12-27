import { Stack } from "expo-router";
import { theme } from "@/constants/theme";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerTransparent: false, // header đục, không đè lên nội dung
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.primary,
        headerShadowVisible: false,
        headerTitleAlign: "center",
      }}
    >
      <Stack.Screen name="index" options={{ title: "CampusChef" }} />
      <Stack.Screen
        name="recipe/[id]"
        options={{ title: "Công thức", headerBackTitle: "Công thức" }}
      />
      <Stack.Screen name="new" options={{ title: "Thêm công thức", presentation: "modal" }} />
    </Stack>
  );
}