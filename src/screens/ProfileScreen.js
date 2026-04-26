import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../theme/theme";

function getInitials(email) {
  if (!email) return "LR";
  return email.slice(0, 2).toUpperCase();
}

export default function ProfileScreen({ user, onSignOut }) {
  const email = user?.email || "reader@example.com";
  const displayName = user?.user_metadata?.full_name || "Layman Reader";

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Profile</Text>
      <View style={styles.heroCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(email)}</Text>
        </View>
        <View style={styles.heroInfo}>
          <Text style={styles.heroName}>{displayName}</Text>
          <Text style={styles.heroEmail}>{email}</Text>
        </View>
        <Pressable style={styles.editButton} onPress={() => Alert.alert("Edit profile", "Profile edit UI comes next.")}>
          <Ionicons name="create-outline" size={16} color={COLORS.orangeDeep} />
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>{displayName}</Text>
        <Text style={[styles.label, styles.spacingTop]}>Email</Text>
        <Text style={styles.value}>{email}</Text>
      </View>
      <Pressable style={styles.button} onPress={onSignOut}>
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, paddingTop: 64, paddingHorizontal: SPACING.lg },
  header: { fontSize: 32, fontWeight: "800", color: COLORS.textPrimary },
  heroCard: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.warmWhite,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.peach,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: COLORS.orangeDeep, fontSize: 18, fontWeight: "800" },
  heroInfo: { flex: 1, marginLeft: SPACING.sm },
  heroName: { color: COLORS.textPrimary, fontSize: 17, fontWeight: "800" },
  heroEmail: { marginTop: 2, color: COLORS.textSecondary, fontSize: 13, fontWeight: "500" },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF2E7",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  editText: { color: COLORS.orangeDeep, fontSize: 13, fontWeight: "700" },
  card: { marginTop: SPACING.lg, backgroundColor: COLORS.card, borderRadius: RADIUS.card, padding: SPACING.lg },
  label: { color: COLORS.textSecondary, fontSize: 13, fontWeight: "600" },
  value: { color: COLORS.textPrimary, fontSize: 17, fontWeight: "700", marginTop: 4 },
  spacingTop: { marginTop: SPACING.md },
  button: { marginTop: SPACING.lg, backgroundColor: COLORS.orange, paddingVertical: 15, borderRadius: RADIUS.card, alignItems: "center" },
  buttonText: { color: COLORS.warmWhite, fontWeight: "700", fontSize: 16 },
});
