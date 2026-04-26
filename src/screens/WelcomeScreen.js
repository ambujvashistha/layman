import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADIUS, SPACING } from "../theme/theme";

export default function WelcomeScreen({ navigation }) {
  return (
    <LinearGradient colors={["#F8E8DA", "#FBEBDD", "#F5C8A6"]} start={{ x: 0.1, y: 0 }} end={{ x: 0.95, y: 1 }} style={styles.container}>
      <Text style={styles.logo}>Layman</Text>

      <View style={styles.centerContent}>
        <Text style={styles.slogan}>
          Business,{"\n"}tech & startups{"\n"}<Text style={styles.simple}>made simple</Text>
        </Text>
      </View>

      <Pressable style={styles.swipeButton} onPress={() => navigation.navigate("Auth")} hitSlop={8}>
        <View style={styles.swipeIconWrap}>
          <Ionicons name="chevron-forward" size={18} color={COLORS.orangeDeep} />
        </View>
        <Text style={styles.swipeText}>Swipe to get started</Text>
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 34,
    alignItems: "center",
  },
  logo: { fontSize: 38, fontWeight: "700", color: "#1F1108", letterSpacing: 0.3 },
  centerContent: { flex: 1, justifyContent: "center", alignItems: "center" },
  slogan: {
    fontSize: 45,
    lineHeight: 50,
    color: "#15100B",
    textAlign: "center",
    fontWeight: "700",
    letterSpacing: -0.8,
  },
  simple: { color: COLORS.orangeDeep, fontWeight: "700" },
  swipeButton: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "rgba(221, 121, 63, 0.8)",
    borderRadius: RADIUS.pill,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(192, 102, 48, 0.45)",
  },
  swipeIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFE9D7",
    alignItems: "center",
    justifyContent: "center",
  },
  swipeText: {
    color: "#FFF5ED",
    fontWeight: "600",
    fontSize: 12,
    marginLeft: 10,
  },
});
