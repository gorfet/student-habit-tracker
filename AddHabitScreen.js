import { addDoc, collection } from "firebase/firestore";
import { useContext, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../firebase";
import { ThemeContext } from "../ThemeContext";

export default function AddHabitScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleAddHabit = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a habit title.");
      return;
    }

    try {
      await addDoc(collection(db, "habits"), {
        userId: auth.currentUser.uid,
        title: title.trim(),
        description: description.trim(),
        createdAt: new Date().toISOString(),
        completedDates: [],
      });
      setTitle("");
      setDescription("");
      navigation.goBack(); // return to HomeScreen
    } catch (err) {
      console.log("Error adding habit:", err);
      Alert.alert("Error", "Failed to add habit. Try again.");
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.header, { color: colors.primary }]}>
        Add New Habit
      </Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <Text style={[styles.label, { color: colors.subtext }]}>Title</Text>
        <TextInput
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.primary },
          ]}
          placeholder="Enter habit title"
          placeholderTextColor={colors.subtext}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={[styles.label, { color: colors.subtext, marginTop: 16 }]}>
          Description
        </Text>
        <TextInput
          style={[
            styles.input,
            { color: colors.text, borderColor: colors.primary, height: 80 },
          ]}
          placeholder="Optional description"
          placeholderTextColor={colors.subtext}
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={handleAddHabit}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>Add Habit</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 28, fontWeight: "700", marginBottom: 20 },
  card: { padding: 16, borderRadius: 16 },
  label: { fontSize: 14, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  button: {
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
});
