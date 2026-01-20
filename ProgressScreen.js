import { collection, onSnapshot } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { Dimensions, StyleSheet, Text } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../firebase";
import { ThemeContext } from "../ThemeContext";

export default function ProgressScreen() {
  const { colors } = useContext(ThemeContext);
  const [data, setData] = useState(Array(7).fill(0));

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "habits"), (snap) => {
      let days = Array(7).fill(0);

      snap.docs.forEach((d) => {
        const h = d.data();
        h.completedDates?.forEach((date) => {
          const parsed = new Date(date);
          if (isNaN(parsed)) return; // skip invalid dates

          const diff = Math.floor((new Date() - parsed) / 86400000);
          if (diff >= 0 && diff < 7) days[6 - diff]++;
        });
      });

      setData(days);
    });

    return unsub;
  }, []);

  // Highlight today as last item (index 6)
  const lineColors = data.map((_, i) => (i === 6 ? "#EC4899" : colors.primary));

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.header, { color: colors.primary }]}>
        Last 7 Days Progress
      </Text>

      <LineChart
        data={{
          labels: ["-6", "-5", "-4", "-3", "-2", "-1", "Today"],
          datasets: [
            {
              data: data.map((d) => (isFinite(d) ? d : 0)),
              color: (opacity = 1, index) =>
                lineColors[index] || colors.primary,
            },
          ],
        }}
        width={Dimensions.get("window").width - 20}
        height={220}
        yAxisLabel=""
        chartConfig={{
          backgroundGradientFrom: colors.background,
          backgroundGradientTo: colors.background,
          color: (opacity = 1) => colors.primary,
          labelColor: () => colors.subtext,
          decimalPlaces: 0,
          propsForDots: { r: "6", strokeWidth: "2", stroke: colors.primary },
        }}
        style={{ borderRadius: 16 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 26, fontWeight: "700", marginBottom: 15 },
});
