import { Ionicons } from "@expo/vector-icons";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../firebase";
import { scheduleReminder } from "../notifications";
import { ThemeContext } from "../ThemeContext";

export default function HomeScreen({ navigation }) {
  const { colors } = useContext(ThemeContext); // safe, inside component
  const [habits, setHabits] = useState([]);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, "habits"),
      where("userId", "==", auth.currentUser.uid),
    );

    const unsub = onSnapshot(q, (snap) =>
      setHabits(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );

    scheduleReminder();
    return unsub;
  }, []);

  const toggleComplete = async (habit) => {
    const today = new Date().toDateString();
    let updated = habit.completedDates || [];
    updated = updated.includes(today)
      ? updated.filter((d) => d !== today)
      : [...updated, today];
    await updateDoc(doc(db, "habits", habit.id), { completedDates: updated });
  };

  const getStreak = (dates = []) => {
    let s = 0;
    let d = new Date();
    while (dates.includes(d.toDateString())) {
      s++;
      d.setDate(d.getDate() - 1);
    }
    return s;
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.header, { color: colors.primary }]}>My Habits</Text>

      <FlatList
        data={habits}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => {
          const done = item.completedDates?.includes(new Date().toDateString());
          return (
            <View
              style={[
                styles.card,
                { backgroundColor: done ? "#E0E7FF" : colors.card },
              ]}
            >
              <TouchableOpacity onPress={() => toggleComplete(item)}>
                <Ionicons
                  name={done ? "checkmark-circle" : "ellipse-outline"}
                  size={28}
                  color={colors.primary}
                />
              </TouchableOpacity>

              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text
                  style={[
                    styles.title,
                    {
                      textDecorationLine: done ? "line-through" : "none",
                      color: done ? "#6B7280" : colors.text,
                    },
                  ]}
                >
                  {item.title}
                </Text>
                <Text style={[styles.streak, { color: colors.subtext }]}>
                  🔥 {getStreak(item.completedDates)} days
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => deleteDoc(doc(db, "habits", item.id))}
              >
                <Ionicons
                  name="trash-outline"
                  size={22}
                  color={colors.danger}
                />
              </TouchableOpacity>
            </View>
          );
        }}
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate("AddHabit")}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 28, fontWeight: "700", marginBottom: 15 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: "600" },
  streak: { marginTop: 4 },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
});
