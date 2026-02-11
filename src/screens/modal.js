/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState } from "react";
import {Text, View, Modal, TextInput, ScrollView, TouchableOpacity, StyleSheet} from "react-native";

const createEventModal = ({visible, onClose, onCreate}) =>{
    const [eventTitle, setEventTitle] = useState("some event Title");
    const [venue, setVenue] = useState("Some Location");
    const [maxParticipants, setMaxParticipants] = useState("500");
    const [alertPoint, setAlertPoint] = useState("355");
    const [numofEntries, setNumofEntries] = useState("7");

    const handleCreate = () =>{
        const eventsData = {
            eventTitle,
            venue,
            maxParticipants,
            alertPoint,
            numofEntries,
        };
        onCreate(eventsData)
    };

    return(
        <Modal
        animationType="slide"
        transparent={false}
        visible= {visible}
        onRequestClose={onClose}
        >
            <View style={styles.modalContainer}>
                <ScrollView style = {styles.modalContent}>
                    <Text style= {styles.modalTitle}>CREATE NEW EVENT</Text>

                    <View style={styles.inputContainer}>
                        <Text style = {styles.inputLabel}>EVENT TITLE</Text>
                        <View style={styles.inputWrapper}>
                            <TextInput
                            style={styles.input}
                            value={eventTitle}
                            onChangeText={setEventTitle}
                            placeholder="Enter event title"
                            />
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>VENUE</Text>
                        <View style={styles.inputWrapper}>
                            <TextInput
                            style={styles.input}
                            value={venue}
                            onChangeText={setVenue}
                            placeholder="Enter venue"
                            />
                        </View>
                    </View>

                    <View style = {styles.inputContainer}>
                        <Text style={styles.inputLabel}>MAX PARTICIPANTS</Text>
                        <View style={styles.inputWrapper}>
                            <TextInput
                            style={styles.input}
                            value={maxParticipants}
                            onChangeText={setMaxParticipants}
                            placeholder="Enter Max Participants"
                            />
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>ALERT POINT</Text>
                        <View style = {styles.inputWrapper}>
                            <TextInput
                            style={styles.input}
                            value={alertPoint}
                            onChangeText={setAlertPoint}
                            placeholder="Enter alert point"
                            />
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>NUMBER OF ENTRIES</Text>
                        <View style={styles.inputWrapper}>
                            <TextInput
                            style={styles.input}
                            value={numofEntries}
                            onChangeText={setNumofEntries}
                            placeholder="Enter number of entries"
                            />
                        </View>
                    </View>

                    <View style ={styles.buttonRow}>
                        <TouchableOpacity
                        style={[styles.modalButton, styles.cancelButton]}
                        onPress={onClose}
                        >
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                        style={[styles.modalButton, styles.createButton]}
                        onPress={handleCreate}
                        >
                            <Text style={styles.createText}>Create</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        </Modal>
    );
};
export default createEventModal;

const styles = StyleSheet.create({
    modalContainer:{
        flex:1,
        backgroundColor:"#fff"
    },
    modalContent:{
        flex:1,
        padding:20,
    },
    modalTitle:{
        fontSize:24,
        fontWeight:"bold",
        textAlign:"center",
        marginBottom:40,
        color:"#333",
    },
    inputContainer:{
        marginBottom:25,
    },
    inputLabel:{
        fontSize:14,
        fontWeight:"600",
        color:"#666",
        marginBottom:8,
        textTransform:"uppercase",
    },
    inputWrapper:{
        borderWidth:1,
        borderColor:"#244C77",
        borderRadius:8,
        paddingHorizontal:12,
        backgroundColor:"#fff",
    },
    input:{
        height:50,
        fontSize:16,
        color:"#333",
    },
    buttonRow:{
        flexDirection:"row",
        justifyContent:"center",
        marginTop:20,
        marginBottom:40,
    },
    modalButton:{
        flex:1,
        paddingVertical:15,
        borderRadius:8,
        alignItems:"center",
        justifyContent:"center"
    },
    cancelButton:{
        backgroundColor:"#f0f0f0",
        marginRight:10,
    },
    createButton:{
        backgroundColor:"#244C77",
        marginLeft:10,
    },
    cancelText:{
        color:"#666",
        fontSize:16,
        fontWeight:"600",
    },
    createText:{
        color:"#fff",
        fontSize:16,
        fontWeight:"600",
    },

});
