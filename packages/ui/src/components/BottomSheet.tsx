import React from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "./PrimaryButton";
import { colors, radii, spacing } from "../tokens";

type BottomSheetProps = {
  visible: boolean;
  title: string;
  description: string;
  onClose: () => void;
};

export const BottomSheet: React.FC<BottomSheetProps> = ({ visible, title, description, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
          <PrimaryButton label="Got it" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(5,4,12,0.6)",
    justifyContent: "flex-end"
  },
  sheet: {
    backgroundColor: colors.inkLight,
    padding: spacing.lg,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    gap: spacing.md
  },
  title: {
    color: colors.cloud,
    fontSize: 18,
    fontWeight: "700"
  },
  description: {
    color: "rgba(245,241,255,0.8)",
    fontSize: 14
  }
});
