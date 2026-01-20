import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../firebase";
import { ThemeContext } from "../ThemeContext";

export default function AnalyticsScreen() {
  const { colors } = useContext(ThemeContext);

  const [totalHabits, setTotalHabits] = useState(0);
  const [completedToday, setCompletedToday] = useState(0);
  const [monthlyCompletions, setMonthlyCompletions] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  useEffect(() => {
    if (!auth.currentUser) return;

    const today = new Date().toDateString();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const q = query(
      collection(db, "habits"),
      where("userId", "==", auth.currentUser.uid),
    );

    const unsub = onSnapshot(q, (snap) => {
      let completed = 0;
      let monthly = 0;
      let best = 0;

      setTotalHabits(snap.docs.length);

      snap.docs.forEach((d) => {
        const dates = d.data().completedDates || [];

        // Completed today
        if (dates.includes(today)) completed++;

        // Monthly count
        dates.forEach((date) => {
          const parsed = new Date(date);
          if (
            parsed.getMonth() === currentMonth &&
            parsed.getFullYear() === currentYear
          ) {
            monthly++;
          }
        });

        // Best streak
        let streak = 0;
        let day = new Date();
        while (dates.includes(day.toDateString())) {
          streak++;
          day.setDate(day.getDate() - 1);
        }
        best = Math.max(best, streak);
      });

      setCompletedToday(completed);
      setMonthlyCompletions(monthly);
      setBestStreak(best);
    });

    return unsub;
  }, []);

  const completionRate =
    totalHabits === 0 ? 0 : Math.round((completedToday / totalHabits) * 100);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.header, { color: colors.primary }]}>Analytics</Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.text, { color: colors.text }]}>
          📌 Total Habits: {totalHabits}
        </Text>

        <Text style={[styles.text, { color: colors.text }]}>
          ✅ Completed Today: {completedToday}
        </Text>

        <Text style={[styles.text, { color: colors.text }]}>
          📊 Completion Rate: {completionRate}%
        </Text>

        <Text style={[styles.text, { color: colors.text }]}>
          📅 Monthly Completions: {monthlyCompletions}
        </Text>

        <Text style={[styles.text, { color: colors.text }]}>
          🔥 Best Streak: {bestStreak} days
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 28, fontWeight: "700", marginBottom: 20 },
  card: { padding: 20, borderRadius: 16 },
  text: { fontSize: 18, marginBottom: 12 },
});
