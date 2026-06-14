import { ScrollView, ScrollViewProps } from "react-native";

// Simplified cross-platform scroll view — no keyboard-controller dependency
// required for Expo Go / standalone APK compatibility.
export function KeyboardAwareScrollViewCompat({
  children,
  keyboardShouldPersistTaps = "handled",
  ...props
}: ScrollViewProps & { keyboardShouldPersistTaps?: "always" | "never" | "handled" }) {
  return (
    <ScrollView keyboardShouldPersistTaps={keyboardShouldPersistTaps} {...props}>
      {children}
    </ScrollView>
  );
}
