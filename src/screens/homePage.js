import React, { useEffect, useState } from "react";
import {Text, View, Modal,Image,SafeAreaView, TouchableOpacity, StyleSheet,FlatList, Alert} from "react-native";
import Ionicon from "react-native-vector-icons/Ionicons";
import CreateEventModal from "../components/modal";
import { useNavigation } from "@react-navigation/native";


import { signOut } from "firebase/auth";
import { collection,addDoc, onSnapshot,query,orderBy } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";

const HomeScreen = ({navigation})=>{
    const [modalVisible, setModalVisible] = useState(false);
    const [events,setEvents] = useState([]);
    const [showMenu, setShowMenu] = useState(false);
    const [language, setLanguage] = useState("English");
    const [openLang, setOpenLang] = useState(false);
    

    useEffect(() =>{
        if(!auth.currentUser)
            return;

        const q = query(
            collection(db, "users", auth.currentUser.uid, "events"),
            orderBy("createdAt", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) =>{
            const eventsList = snapshot.docs.map(doc =>({
                id: doc.id,
                ...doc.data(),
            }));
            setEvents(eventsList);
        });
        return unsubscribe;
    }, []);


    const handleCreate = async(eventsData)=>{

        try{
            if(!auth.currentUser) return;

            await addDoc(
                collection(db, "users", auth.currentUser.uid, "events"),
                {
                    ...eventsData,
                    createdAt: new Date(),
                }
            );
            setModalVisible(false);
        } catch (error) {
            Alert.alert("Error", error.message);
        }
    };

    const handleLogout = async () =>{
        await signOut(auth);
        setShowMenu(false);
        
    };

    return(
        <SafeAreaView style = {styles.safe}>
            <CreateEventModal
            visible = {modalVisible}
            onClose ={() =>setModalVisible(false)}
            onCreate = {handleCreate}
            />

        <View style = {styles.header}>
            <TouchableOpacity
            onPress={() => setShowMenu(true)}
            >
                 <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>≡</Text>
            </TouchableOpacity>

            <Text style = {styles.headerTitle}>APP TITLE</Text>
            <View style = {{ width:26}} />
        </View>
        <Modal 
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
        >

            <View style = {styles.overlay}>
                <View style = {styles.sheet}>
                    <TouchableOpacity 
                    style ={styles.closeBtn}
                    onPress={() =>setShowMenu(false)}
                    >
                        <Text style={{ color: "#fff", fontSize: 30, fontWeight: "900" }}>×</Text>
                    </TouchableOpacity>

                    <Text style = {styles.sheetTitle}> APP TITLE</Text>
                    <TouchableOpacity style = {styles.logoutBtn} onPress={handleLogout}>
                        <Text style={styles.logoutText}>Log Out</Text>
                    </TouchableOpacity>

                    <Text style={styles.langLabel}>Change Language</Text>
                    <TouchableOpacity 
                    style={styles.langSelect}
                    onPress={()=> setOpenLang(!openLang)}
                    >
                        <View style ={styles.langRow}>
                            <Text style={styles.flag}>🇬🇧</Text>
                            <Text style ={styles.langText}>{language}</Text>
                        </View>
                        <Ionicon name="chevron-down" size={20} color="#244C77" />
                    </TouchableOpacity>

                    {openLang && (
                        <View style={styles.langDropdown}>
                            <TouchableOpacity
                            style ={styles.langOption}
                            onPress={()=> {
                                setLanguage("French");
                                setOpenLang(false);
                            }}
                            >
                                <Text style={styles.flag}>🇫🇷</Text>
                                <Text style ={styles.langText}>French</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                            style ={styles.langOption}
                            onPress={() => {
                                setLanguage("German");
                                setOpenLang(false);
                            }}
                            >
                                <Text style={styles.flag}>🇩🇪</Text>
                                <Text style={styles.langText}>German</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>
        </Modal>


        <View style ={styles.body}>
            <Text style= {styles.pageTitle}>Events</Text>

            {events.length === 0 ? (
                <>
                <Image
                  source= {require("../assets/home.png")}
                  style = {styles.image}
                  resizeMode = "contain"
                />
                <Text style = {styles.bodyText}>No Events Found</Text>
                </>
            ): (
                <FlatList
                data = {events}
                keyExtractor={(item) =>item.id}
                renderItem={({ item }) => <EventCard item ={item} />}
                showsVerticalScrollIndicator={false}
                />
            )} 
        </View>

        <View style={styles.footer}>
            <TouchableOpacity 
            style = {styles.button}
            onPress={() => setModalVisible(true)}
            >
                <Text style={styles.buttonText}>Create new Event</Text>
            </TouchableOpacity>
        </View>
        </SafeAreaView>
    );
};

const EventCard =({item}) => {
    const navigation = useNavigation();

    const totalAvatars = item.numofEntries || 0;
    const avatarsToShow = Math.min(totalAvatars, 3);
    const remainingAvatars = totalAvatars - avatarsToShow;

    return(
    <View style = {styles.card}>
        <Text style={styles.cardTitle}>{item.eventTitle}</Text>
        <View style = {styles.statsRow}>
            <Stat label ="ENTRIES" value={item.numofEntries} />
            <Stat label ="MAX PARTICIPANTS" value = {item.maxParticipants} />
            <Stat label ="TOTAL PARTICIPANTS" value = {item.alertPoint} />
        </View>

        <View style = {styles.cardFooter}>
            <View style = {styles.avatarRow}>
                {Array.from({length: avatarsToShow}).map((_, index) => (
                    <View key={index} style={styles.avatar} />
                ))}

                {remainingAvatars > 0 && (
                    <View style={styles.moreAvatar}>
                        <Text style = {styles.moreText}>+{remainingAvatars}</Text>
                    </View>
                )}
                </View>

            <TouchableOpacity style = {styles.seeMoreBtn}
            onPress={() => navigation.navigate("EventStatistics", 
                {eventId: item.id}
            )}
            >
                <Text style = {styles.seeMoreText}>SEE MORE</Text>
            </TouchableOpacity>
        </View>
    </View>
    );
};

const Stat = ({ label, value }) =>(
    <View style={styles.stat}>
        <Text style = {styles.statLabel}>{label}</Text>
        <Text style = {styles.statValue}>{value}</Text>
    </View>
);

export default HomeScreen;

const styles = StyleSheet.create({
    safe:{
        flex:1,
        backgroundColor:"#fff",
    },
    header:{
        height:60,
        backgroundColor:"#244C77",
        flexDirection:"row",
        alignItems:"center",
        paddingTop:17,
        paddingHorizontal:15,
        justifyContent:"space-between",
    },
    headerTitle:{
        color:"#fff",
        fontSize:18,
        fontWeight:"600",
    },
    overlay: {
    flex: 1,
    backgroundColor: "#244C77",
    paddingTop: 50,
    marginBottom:400,

  },

  sheet: {
    paddingHorizontal: 20,
  },

  closeBtn: {
    marginBottom: 15,
  },

  sheetTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
  },

  logoutBtn: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 25,
  },

  logoutText: {
    color: "#244C77",
    fontSize: 16,
    fontWeight: "600",
  },

  langLabel: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 8,
  },

  langSelect: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  langRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  flag: {
    fontSize: 20,
    marginRight: 10,
  },

  langText: {
    fontSize: 15,
    color: "#244C77",
    fontWeight: "500",
  },

  langDropdown: {
    backgroundColor: "#fff",
    borderRadius: 12,
    maxWidth:"40%",
    paddingVertical: 8,
    marginTop:10,
    
  },

  langOption: {

    backgroundColor:"#fff",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
    body:{
        flex:1,
        paddingHorizontal:20,
        justifyContent:"center",

    },

    image:{
        width:300,
        height:300,
        marginTop:-80,
        justifyContent:"center",
        marginLeft:20,
    },
    bodyText:{
        marginTop:-50,
        fontSize:16,
        color:"#555",
        textAlign:"center"
    },
    footer:{
        padding:20,
    },
    button:{
        backgroundColor:"#244C77",
        paddingVertical:15,
        borderRadius:10,
    },
    buttonText:{
        color:"#fff",
        textAlign:"center",
        fontSize:16,
        fontWeight:"600",
    },
    content:{
        flex:1,
        padding:20,

    },
    pageTitle:{
        fontSize:22,
        fontWeight:"700",
        marginBottom:15,
        textAlign:"center",
    },

    card:{
        width:"100%",
        backgroundColor:"#EEF1F4",
        borderRadius:18,
        padding:16,
        marginBottom:15,
        
    },
    cardTitle:{
        fontSize:16,
        fontWeight:"600",
        marginBottom:12,
    },
    statsRow:{
        flexDirection:"row",
        justifyContent:"space-between",
        marginBottom:15,
    },
    stat:{
        alignItems:"center",
        flex:1,
    },
    statLabel:{
        fontSize:11,
        color:"#888",
        marginBottom:4,
    },
    statValue:{
        fontSize:14,
        fontWeight:"700",
        color:"#244C77",
    },
    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    avatarRow: {
        flexDirection: "row",
    },

    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#244C77",
        marginRight: -8,
        borderLeftWidth:2,
        borderLeftColor:"#fff",
    },

    moreAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#244C77",
        justifyContent: "center",
        alignItems: "center",
        marginLeft: 4,
        borderLeftWidth:3,
        borderLeftColor:"#fff",
    },

    moreText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "600",
    },

    seeMoreBtn: {
        borderWidth: 1,
        borderColor: "#244C77",
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 16,
        
    },

    seeMoreText: {
        color: "#244C77",
        fontSize: 12,
        fontWeight: "600",
    },
});