import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { doc, getDoc, updateDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";

const { width } = Dimensions.get("window");

const OpenedEntryScreen = ({ navigation, route }) => {
  const { eventId, title = "ENTRY #1", entryKey = "entry1" } =
    route.params || {};

  const [events, setEvents] = useState(null);
  const [totalIn, setTotalIn] = useState(0);
  const [totalOut, setTotalOut] = useState(0);
  const [entryStatus, setEntryStatus] = useState("OPENED");

  /* ================= GLOBAL STATS ================= */
  const getGlobalStats = (entries = {}, maxParticipants) => {
    const totalEventIn = Object.values(entries).reduce(
      (sum, e) => sum + (e.totalIn || 0),
      0
    );

    const remainingSeats = Math.max(
      maxParticipants - totalEventIn,
      0
    );

    return { totalEventIn, remainingSeats };
  };

  /* ================= REALTIME EVENT LISTENER ================= */
  useEffect(() => {
    if (!eventId) return;

    const ref = doc(
      db,
      "users",
      auth.currentUser.uid,
      "events",
      eventId
    );

    const unsub = onSnapshot(ref, (snap) => {
      if (!snap.exists()) return;

      const data = snap.data();
      setEvents(data);

      const entry = data.entries?.[entryKey];
      if (entry) {
        setTotalIn(entry.totalIn || 0);
        setTotalOut(entry.totalOut || 0);
        setEntryStatus(entry.status || "OPENED");
      }
    });

    return () => unsub();
  }, [eventId, entryKey]);

  /* ================= AUTO CLOSE ALL ENTRIES ================= */
  useEffect(() => {
    if (!events) return;

    const { remainingSeats } = getGlobalStats(
      events.entries,
      events.maxParticipants
    );

    if (remainingSeats !== 0) return;

    const alreadyClosed = Object.values(events.entries || {}).every(
      (e) => e.status === "CLOSED"
    );
    if (alreadyClosed) return;

    const ref = doc(
      db,
      "users",
      auth.currentUser.uid,
      "events",
      eventId
    );

    const updates = {};
    Object.keys(events.entries || {}).forEach((key) => {
      updates[`entries.${key}.status`] = "CLOSED";
    });

    updateDoc(ref, updates);
  }, [events, eventId]);

  /* ================= INCREMENT ================= */
  const handleIncrement = async () => {
    if (entryStatus === "CLOSED") return;

    const ref = doc(
      db,
      "users",
      auth.currentUser.uid,
      "events",
      eventId
    );

    const snap = await getDoc(ref);
    if (!snap.exists()) return;

    const data = snap.data();

    const { remainingSeats } = getGlobalStats(
      data.entries,
      data.maxParticipants
    );

    if (remainingSeats <= 0) return;

    const current = data.entries?.[entryKey]?.totalIn || 0;

    await updateDoc(ref, {
      [`entries.${entryKey}.totalIn`]: current + 1,
    });
  };

  /* ================= DECREMENT ================= */
  const handleDecrement = async () => {
    if (entryStatus === "CLOSED") return;

    const ref = doc(
      db,
      "users",
      auth.currentUser.uid,
      "events",
      eventId
    );

    const snap = await getDoc(ref);
    if (!snap.exists()) return;

    // const currentIn = snap.data().entries?.[entryKey]?.totalIn || 0;
    const currentOut = snap.data().entries?.[entryKey]?.totalOut || 0;

    // if (currentIn <= 0) return;

    await updateDoc(ref, {
    //   [`entries.${entryKey}.totalIn`]: currentIn - 1,
      [`entries.${entryKey}.totalOut`]: currentOut + 1,
    });

    setTotalOut(currentOut + 1)
  };

  /* ================= TOGGLE ENTRY STATUS ================= */
  const toggleEntryStatus = async () => {
    const newStatus = entryStatus === "OPENED" ? "CLOSED" : "OPENED";

    const ref = doc(
      db,
      "users",
      auth.currentUser.uid,
      "events",
      eventId
    );

    await updateDoc(ref, {
      [`entries.${entryKey}.status`]: newStatus,
    });
  };

  if (!events) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ color: "#fff", textAlign: "center", marginTop: 50 }}>
          Loading Entry...
        </Text>
      </SafeAreaView>
    );
  }

  /* ================= DERIVED VALUES ================= */
  const { totalEventIn, remainingSeats } = getGlobalStats(
    events.entries,
    events.maxParticipants
  );

  const openedCount = Object.values(events.entries || {}).filter(
  (e) => e.status === "OPENED"
).length;

const closedCount = Object.values(events.entries || {}).filter(
  (e) => e.status === "CLOSED"
).length;

  const progress =
    events.maxParticipants > 0
      ? (totalEventIn / events.maxParticipants) * 100
      : 0;

  /* ================= UI ================= */
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: "#fff", fontSize: 30 }}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title.toUpperCase()}</Text>
        <View style={{ width: 30 }} />
      </View>

      <View style={styles.whiteSheet}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* EVENT STATS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>EVENT STATISTICS</Text>
            <View style={styles.statsCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>CURRENT IN</Text>
                <Text style={styles.progressValue}>
                  {totalEventIn} / {events.maxParticipants}
                </Text>
              </View>

              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${progress}%` },
                  ]}
                />
              </View>

              <View style={styles.statsRow}>
                <StatItem label="TOTAL IN" value={totalEventIn} />
                <StatItem label="TOTAL OUT" value={remainingSeats} />
                <StatItem label="OPENED ENTRIES" value={openedCount} />
                <StatItem label="CLOSED ENTRIES" value={closedCount} />
              </View>
            </View>
          </View>

          {/* ENTRY STATS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ENTRY STATISTICS</Text>
            <View style={styles.entryStatsCard}>
              <View style={styles.entryStatsLeft}>
                <Text style={styles.entrySubLabel}>TOTAL IN</Text>
                <Text style={styles.entrySubValue}>{totalIn}</Text>
                <Text style={styles.entrySubLabel}>TOTAL OUT</Text>
                <Text style={styles.entrySubValue}>{totalOut}</Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.openedButton,
                  entryStatus === "CLOSED" && { backgroundColor: "#D9534F" },
                ]}
                onPress={toggleEntryStatus}
              >
                <Text style={{ fontSize: 30 }}>
                  {entryStatus === "OPENED" ? "🔓" : "🔒"}
                </Text>
                <Text style={styles.openedButtonText}>{entryStatus}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ACTIONS */}
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.decrementBtn, (totalIn <= 0 || entryStatus === "CLOSED") ]}
              onPress={handleDecrement}
              
            >
              <Text style={styles.actionBtnText}>-1</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.incrementBtn, (remainingSeats <= 0 || entryStatus === "CLOSED") && { opacity: 0.5 }]}
              onPress={handleIncrement}
              disabled={remainingSeats <= 0 || entryStatus === "CLOSED"}
            >
              <Text style={styles.actionBtnText}>+1</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};


const StatItem = ({ label, value }) => (
  <View style={styles.statItem}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles =StyleSheet.create({
    safe:{
        flex:1,
        backgroundColor:"#244C77",
    },
    header:{
        height:35,
        flexDirection:"row",
        alignItems:"center",
        justifyContent:"space-between",
        paddingHorizontal:15,
        paddingTop:5,
    },
    headerTitle:{
        color:"#fff",
        fontSize:15,
        fontWeight:"800",
        letterSpacing:1,
    },
    whiteSheet:{
        flex:1,
        backgroundColor:"#fff",
        borderTopLeftRadius:30,
        borderTopRightRadius:30,
        marginTop:10,
    },
    scrollContent:{
        padding:20,
    },
    section:{
        marginBottom:25,
    },
    sectionTitle:{
        fontSize:24,
        fontWeight:"900",
        marginBottom:15,
        color:"#1A1A1A",
    },
    statsCard:{
        backgroundColor:"#F0F3F7",
        borderRadius:20,
        padding:18,
    },
    progressHeader:{
        flexDirection:"row",
        justifyContent:"space-between",
        marginBottom:10,
    },
    progressLabel:{
        fontSize:14,
        fontWeight:"700",
        color:"#244C77",
    },
    progressValue: {
        fontSize: 14,
        fontWeight: "800",
        color: "#244C77",
    },
    progressBarBg: {
        height: 12,
        backgroundColor: "#D9DBDE",
        borderRadius: 10,
        marginBottom: 20,
    },
    progressBarFill: {
        height: "100%",
        backgroundColor: "#F1C40F", // Yellow
        borderRadius: 10,
    },
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    statItem: {
        alignItems: "center",
        flex: 1,
    },
    statLabel: {
        fontSize: 9,
        fontWeight: "600",
        color: "#7F8C8D",
        textAlign: "center",
        marginBottom: 4,
    },
    statValue: {
        fontSize: 18,
        fontWeight: "800",
        color: "#244C77",
    },
    entryStatsCard: {
        backgroundColor: "#F0F3F7",
        borderRadius: 20,
        flexDirection: "row",
        padding: 15,
        alignItems: "center",
    },
    entryStatsLeft: {
        flex: 1,
        paddingLeft: 10,
    },
    entrySubStat: {
        marginVertical: 5,
    },
    entrySubLabel: {
        fontSize: 11,
        color: "#7F8C8D",
        fontWeight: "700",
    },
    entrySubValue: {
        fontSize: 20,
        fontWeight: "900",
        color: "#244C77",
    },
    openedButton: {
        flex: 2,
        backgroundColor: "#52BE80", // Green
        borderRadius: 15,
        height: 100,
        justifyContent: "center",
        alignItems: "center",
    },
    openedButtonText: {
        color: "#fff",
        fontWeight: "800",
        fontSize: 16,
        marginTop: 5,
    },
    actionButtonsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 40,
        marginBottom: 20,
    },
    actionBtn: {
        width: "47%",
        height: 100,
        borderRadius: 15,
        justifyContent: "center",
        alignItems: "center",
        marginTop:100,
    },
    decrementBtn: {
        backgroundColor: "#D9534F", // Red
    },
    incrementBtn: {
        backgroundColor: "#244C77", // Dark Blue
    },
    actionBtnText: {
        color: "#fff",
        fontSize: 25,
        fontWeight: "700",
    },
});

export default OpenedEntryScreen;