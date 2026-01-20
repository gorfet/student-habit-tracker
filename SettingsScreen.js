import { useContext, useEffect, useState } from "react";
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../firebase";
import { ThemeContext } from "../ThemeContext";

export default function SettingsScreen() {
  const { colors, toggleTheme, isDark } = useContext(ThemeContext);
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) setUserEmail(currentUser.email);
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (err) {
      console.log("Logout error:", err);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.header, { color: colors.primary }]}>Settings</Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.label, { color: colors.subtext }]}>Email:</Text>
        <Text style={[styles.value, { color: colors.text }]}>
          {userEmail || "N/A"}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          },
        ]}
      >
        <Text style={{ color: colors.text, fontSize: 16 }}>Dark Mode</Text>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ false: "#ccc", true: colors.primary }}
          thumbColor="#fff"
        />
      </View>

      <TouchableOpacity
        style={[styles.logoutButton, { backgroundColor: colors.danger }]}
        onPress={handleLogout}
      >
        <Text style={{ color: "#fff", fontWeight: "600" }}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 28, fontWeight: "700", marginBottom: 20 },
  card: { padding: 16, borderRadius: 16, marginBottom: 12 },
  label: { fontSize: 14 },
  value: { fontSize: 16, fontWeight: "600", marginTop: 4 },
  logoutButton: {
    marginTop: 30,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
});
