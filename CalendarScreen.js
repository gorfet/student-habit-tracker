import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Calendar } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../firebase";
import { ThemeContext } from "../ThemeContext";

export default function CalendarScreen() {
  const { colors } = useContext(ThemeContext);
  const [marked, setMarked] = useState({});

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, "habits"),
      where("userId", "==", auth.currentUser.uid),
    );
    const unsub = onSnapshot(q, (snap) => {
      let marks = {};

      // Mark completed habit dates
      snap.docs.forEach((d) => {
        d.data().completedDates?.forEach((date) => {
          const key = new Date(date).toISOString().split("T")[0];
          marks[key] = { marked: true, dotColor: colors.primary };
        });
      });

      // Mark today with a special style
      const today = new Date().toISOString().split("T")[0];
      marks[today] = {
        ...(marks[today] || {}),
        selected: true,
        selectedColor: colors.primary,
      };

      setMarked(marks);
    });

    return unsub;
  }, [colors.primary]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.header, { color: colors.primary }]}>
        Habit Calendar
      </Text>
      <Calendar
        markedDates={marked}
        theme={{
          backgroundColor: colors.background,
          calendarBackground: colors.background,
          dayTextColor: colors.text,
          monthTextColor: colors.text,
          arrowColor: colors.primary,
          todayTextColor: colors.primary,
          selectedDayBackgroundColor: colors.primary,
          selectedDayTextColor: "#fff",
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 26, fontWeight: "700", marginBottom: 15 },
});
