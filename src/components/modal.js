/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState } from "react";
import {Text, View, Modal, TextInput, ScrollView, TouchableOpacity,KeyboardAvoidingView,TouchableWithoutFeedback, StyleSheet, Keyboard, Platform, Alert} from "react-native";
;

const createEventModal = ({visible, onClose, onCreate}) =>{
    const [eventTitle, setEventTitle] = useState("");
    const [venue, setVenue] = useState("");
    const [maxParticipants, setMaxParticipants] = useState("");
    const [alertPoint, setAlertPoint] = useState("");
    const [numofEntries, setNumofEntries] = useState("");


    const resetForm =() =>{
        setEventTitle("");
        setVenue("");
        setMaxParticipants("");
        setAlertPoint("");
        setNumofEntries("");
    };


    const handleCreate = () =>{
        if(!eventTitle.trim()) {
            Alert.alert("Validation error", "Event title is required");
            return;
        }
        if(!venue.trim()) {
            Alert.alert("Validation error", "Event title is required");
            return;
        }
        if(!maxParticipants || parseInt(maxParticipants) <= 0 ) {
            Alert.alert("Validation error", "Event title is required");
            return;
        }
        if(!alertPoint || parseInt(alertPoint) < 0 ) {
            Alert.alert("Validation error", "Event title is required");
            return;
        }
        if(!numofEntries || parseInt(numofEntries) <= 0 ) {
            Alert.alert("Validation error", "Event title is required");
            return;
        }

        const eventsData = {
            eventTitle,
            venue,
            maxParticipants: Number(maxParticipants),
            alertPoint: Number(alertPoint),
            numofEntries: Number(numofEntries),
        };
        onCreate(eventsData)
        resetForm();
        onClose();
    };

    const updateValue = (setter, val, increment) =>{
        const num = parseInt(val) || 0;
        setter(increment? num + 1 : ( num > 0 ? num - 1 : 0 ));
    };

    return(
        <Modal
        animationType="fade"
        transparent={true}
        visible= {visible}
        onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAvoidingView 
                behaviour={Platform.OS === "ios" ? "padding": "height"}
                style={styles.modaloverlay}
                >
                <View style={styles.modalContainer}>
                   <View style={styles.modalCard}>
                    <ScrollView
                      style={styles.modalContent}
                      showsVerticalScrollIndicator={false}
                    >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>CREATE NEW EVENT</Text>
                </View>

                    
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

                    <StepperRow 
                        label ="MAX PARTICIPANTS"
                        value ={maxParticipants}
                        onIncrement ={() => updateValue(setMaxParticipants, maxParticipants, true)}
                        onDecrement = {() => updateValue(setMaxParticipants,maxParticipants,false)}
                    />

                    <StepperRow
                        label = "ALERT POINT"
                        value = {alertPoint}
                        onIncrement = {() => updateValue(setAlertPoint, alertPoint, true)}
                        onDecrement = {() => updateValue(setAlertPoint, alertPoint, false)}
                    />

                    <StepperRow
                        label = "NUMBER OF ENTRIES"
                        value ={numofEntries}
                        onIncrement = {() => updateValue(setNumofEntries, numofEntries, true)}
                        onDecrement = {() => updateValue(setNumofEntries, numofEntries, false)}
                    />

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
            </View>
            </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </Modal>
    );
};
export default createEventModal;

const StepperRow = ({label, value, onIncrement, onDecrement}) => (
    <View style = {styles.stepperContainer}>
        <View style = {styles.stepperInputPart}>
            <Text style ={styles.inputLabel}>{label}</Text>
            <Text style ={styles.stepperValueText}>{value}</Text>
        </View>
        <View style = {styles.stepperButtonsPart}>
            <TouchableOpacity style={styles.circleButton} onPress={onDecrement}>
                <Text style ={styles.circleButtonText}>—</Text>
            </TouchableOpacity>
            <TouchableOpacity style ={styles.circleButton} onPress={onIncrement}>
                <Text style ={styles.circleButtonText}>+</Text>
            </TouchableOpacity>
        </View>
    </View>
);

const styles = StyleSheet.create({
    modaloverlay:{
        flex:1,
        backgroundColor:"rgba(0, 0, 0, 0.5)",
        justifyContent:"center",
        alignItems:"center",
    },
    modalContainer:{
        width:"90%",
        height:350,
        flex:1,
    },
    modalCard:{
        backgroundColor:"#fff",
        borderRadius:20,
        shadowColor:"#000",
        shadowOffset:{
            width:0,
            height:2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        overflow: "hidden",
    },
    modalContent:{
        
        padding:25,
    },
    modalHeader:{
        marginBottom:25,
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
        backgroundColor:"#274D761A",
    },
    input:{
        fontSize:16,
        color:"#333",
    },
    stepperContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 15,
    },
    stepperInputPart: {
        flex: 1,
        backgroundColor: "#EEF1F4",
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 10,
        marginRight: 15,
    },
    stepperValueText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#000",
    },
    stepperButtonsPart: {
        flexDirection: "row",
    },
    circleButton: {
        backgroundColor: "#3A5C82",
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: "center",
        alignItems: "center",
        marginLeft: 10,
    },
    circleButtonText: {
        color: "#fff",
        fontSize: 24,
        fontWeight: "400",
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
