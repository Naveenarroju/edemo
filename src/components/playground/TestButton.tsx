import { Pressable, Text } from "react-native";
import { controlStyles } from "./FeatureCard";

type TestButtonProps = {
  title: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
};

export function TestButton({
  title,
  onPress,
  disabled = false,
  variant = "primary",
}: TestButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => void onPress()}
      style={[
        controlStyles.button,
        variant === "secondary" && controlStyles.secondaryButton,
        variant === "danger" && controlStyles.dangerButton,
        disabled && controlStyles.disabledButton,
      ]}
    >
      <Text style={controlStyles.buttonText}>{title}</Text>
    </Pressable>
  );
}
