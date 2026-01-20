import { Ionicons } from "@expo/vector-icons";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../firebase";
import { ThemeContext } from "../ThemeContext";

export default function AchievementsScreen() {
  const { colors } = useContext(ThemeContext);
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, "habits"),
      where("userId", "==", auth.currentUser.uid),
    );
    const unsub = onSnapshot(q, (snap) => {
      let ach = [
        { title: "7-Day Streak", earned: false },
        { title: "First 5 Habits", earned: false },
        { title: "Month Master", earned: false },
      ];
      snap.docs.forEach((d) => {
        const data = d.data();
        const streak = data.completedDates?.length || 0;
        if (streak >= 7) ach[0].earned = true;
        if (snap.docs.length >= 5) ach[1].earned = true;
        if (streak >= 30) ach[2].earned = true;
      });
      setAchievements(ach);
    });
    return unsub;
  }, []);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.header, { color: colors.primary }]}>
        Achievements
      </Text>
      {achievements.map((a, i) => (
        <View key={i} style={[styles.card, { backgroundColor: colors.card }]}>
          <Ionicons
            name={a.earned ? "trophy" : "trophy-outline"}
            size={28}
            color={a.earned ? colors.primary : colors.subtext}
          />
          <Text style={[styles.title, { color: colors.text, marginLeft: 10 }]}>
            {a.title}
          </Text>
        </View>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 26, fontWeight: "700", marginBottom: 15 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: "600" },
});
