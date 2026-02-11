import React, { useEffect, useState } from "react";
import {View, Text, SafeAreaView, StyleSheet, TouchableOpacity, ScrollView} from "react-native";
import { useNavigation } from "@react-navigation/native";
import {doc, updateDoc, onSnapshot} from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";


const EventStatisticsScreen = ({ navigation, route })=> {
  const {eventId} = route.params;
  const [events, setEvents] = useState(null);



  useEffect(() => {
  if (!auth.currentUser || !eventId) return;

  const ref = doc(db, "users", auth.currentUser.uid, "events", eventId);

  const unsubscribe = onSnapshot(ref, async (snapshot) => {
    if (!snapshot.exists()) return;

    const data = snapshot.data();
    setEvents(data);

    // 🔥 AUTO CREATE ENTRIES IN FIRESTORE
    if (!data.entries || Object.keys(data.entries).length === 0) {
      const ENTRY_COUNT = data.numofEntries || 4;

      const entries = {};
      for (let i = 1; i <= ENTRY_COUNT; i++) {
        entries[`entry${i}`] = {
          totalIn: 0,
          totalOut: 0,
          status: "OPENED",
        };
      }

      await updateDoc(ref, { entries });
    }
  });

  return () => unsubscribe();
}, [eventId]);



  if (!events) {
  return (
    <SafeAreaView style={styles.safe}>
      <Text style={{ color: "#fff", textAlign: "center", marginTop: 50 }}>
        Loading Event...
      </Text>
    </SafeAreaView>
  );
}

const totalEventIn = Object.values(events.entries || {})
  .reduce((sum, e) => sum + (e.totalIn || 0), 0);

const remainingSeats = Math.max(
  events.maxParticipants - totalEventIn,
  0
);

 const totalEventOut = remainingSeats;
 
const progress =
  events.maxParticipants > 0
    ? (totalEventIn/ events.maxParticipants) * 100
    : 0;

    
    const ENTRY_COUNT = events.numofEntries || 4;

const entriesObject =
  events.entries && Object.keys(events.entries).length > 0
    ? events.entries
    : Array.from({ length: ENTRY_COUNT }).reduce((acc, _, index) => {
        acc[`entry${index + 1}`] = {
          totalIn: 0,
          totalOut: 0,
          status: "OPENED",
        };
        return acc;
      }, {});

    // const totalEntries = Object.keys(entriesObject).length;
    
    const openedEntries = Object.values(entriesObject)
    .filter(e =>e.status === "OPENED").length;

    const closedEntries = Object.values(entriesObject)
    .filter(e =>e.status === "CLOSED").length;
    

const entriesArray = Object.entries(entriesObject).map(
  ([entryKey, entryData], index) => {

    const isDisabled = entryData.status === "CLOSED";

    return {
      id: index + 1,
      entryKey,
      title: `Entry #${index + 1}`,
      totalIn: entryData.totalIn || 0,
      totalOut: entryData.totalOut ?? 0,
      status: entryData.status || "OPENED",
      disabled: isDisabled,
    };
  }
);



    console.log()
    return(
        <SafeAreaView 
        style={styles.safe}>
            <View style={styles.header}>
                <TouchableOpacity 
                onPress={() => navigation.goBack()}>
                    <Text style={{ color: "#fff", fontSize: 30 }}>‹</Text>
                </TouchableOpacity>

                <Text style ={styles.headerTitle}>{events.eventTitle}</Text>

                <TouchableOpacity>
                    <Text style={{ color: "#fff", fontSize: 22 }}>⚙</Text>
                </TouchableOpacity>
            </View>


            <ScrollView contentContainerStyle ={styles.container}>
                <View style ={styles.section}>
                    <Text style ={styles.sectionTitle}>Event Statistics</Text>

                    <View style ={styles.statsCard}>
                        <View style ={styles.progressHeader}>
                            <Text style={styles.progressLabel}>Current IN</Text>
                            <Text style={styles.progressValue}>
                              {totalEventIn}/{events.maxParticipants}
                            </Text>
                        </View>

                        <View style={styles.progressBarBg}>
                            <View style ={[styles.progressBarFill, {width: `${progress}%`},]} />
                        </View>

                        <View style ={styles.statsRow}>
                            <StatItem label ="Total In" value={totalEventIn} />
                            <StatItem label ="TOtal Out" value={totalEventOut} />
                            <StatItem label ="Opened Entries" value={openedEntries} />
                            <StatItem label ="Closed Entries" value ={closedEntries} />
                        </View>
                    </View>
                </View>

                <View style ={styles.entriesHeader}>
                    <Text style ={styles.sectionTitle}>Entries</Text>
                    <TouchableOpacity style ={styles.toggleBtn}>
                        <Text style ={styles.toggleText}>Toggle All</Text>
                    </TouchableOpacity>
                </View>

                <View style ={styles.entriesGrid}>
                  {entriesArray.map((entry) => (
                    <EntryCard
                    key={entry.entryKey}
                    title={entry.title}
                    status={entry.status}
                    eventId={eventId}
                    entryKey= {entry.entryKey}
                    totalIn={entry.totalIn}
                    totalOut={entry.totalOut}
                    disabled = {entry.disabled}
                    />
                  ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default EventStatisticsScreen;

const StatItem = ({ label, value}) => (
    <View style ={styles.statItem}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style ={styles.statValue}>{value}</Text>
    </View>

);

const EntryCard = ({ eventId, entryKey,title, status, totalIn, totalOut, disabled}) =>{
    const navigation = useNavigation();
    const isOpen = status === "OPENED";
    const handlePress = () =>{
        
            navigation.navigate("OpenedEntryScreen", {title, eventId, entryKey});
        
        
    };

const toggleStatus = async () => {
  const newStatus = status === "OPENED" ? "CLOSED" : "OPENED";

  const ref = doc(db, "users", auth.currentUser.uid, "events", eventId);

  await updateDoc(ref, {
    [`entries.${entryKey}.status`]: newStatus,
  });
};



    return(
        <View style={[styles.entryCard]}>
          <TouchableOpacity 
            onPress ={handlePress}
            activeOpacity={0.8}
          >
            <Text style ={styles.entryTitle}>{title}</Text>
            <Text style ={styles.entryText}>Total In</Text>
            <Text style ={styles.entryValue}>{totalIn}</Text>
            <Text style ={styles.entryText}>Total Out</Text>
            <Text style ={styles.entryValue}>{totalOut}</Text>

            <TouchableOpacity 
            style ={[
                styles.statusBtn,
                {backgroundColor:status === "OPENED" ? "#41B883" : "#E05252",},
            ]}
            onPress={toggleStatus}
            >
                <Text style ={styles.statusText}>{status}</Text>
            </TouchableOpacity>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    safe:{
        flex:1,
       backgroundColor:"#244C77"
    },
    header:{
        height:60,
        backgroundColor:"#244C77",
        flexDirection:"row",
        alignItems:"center",
        justifyContent:"space-between",
        paddingHorizontal:15,
        paddingTop:20,
    },
    headerTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    
  },

  container: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    minHeight:"100%"
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },

  statsCard: {
    backgroundColor: "#EEF1F4",
    borderRadius: 16,
    padding: 16,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  progressLabel: {
    fontSize: 12,
    color: "#555",
  },

  progressValue: {
    fontSize: 12,
    fontWeight: "600",
  },

  progressBarBg: {
    height: 8,
    backgroundColor: "#D6D6D6",
    borderRadius: 6,
    marginBottom: 16,
  },

  progressBarFill: {
    width: "70%",
    height: "100%",
    backgroundColor: "#E6C300",
    borderRadius: 6,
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
    fontSize: 10,
    color: "#777",
  },

  statValue: {
    fontSize: 14,
    fontWeight: "700",
    color:"#03264A"
  },

  entriesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 10,
  },

  toggleBtn: {
    borderWidth: 1,
    borderColor: "#244C77",
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },

  toggleText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#244C77",
  },

  entriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  entryCard: {
    justifyContent:"center",
    width: "48%",
    height:250,
    backgroundColor: "#EEF1F4",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    
  },

  entryTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    textAlign:"center"
  },

  entryText: {
    fontSize: 14,
    color: "#777",
    textAlign:"center"

  },

  entryValue: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
    textAlign:"center",
     color:"#03264A",
  },

  statusBtn: {
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: "center",
  },

  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
})