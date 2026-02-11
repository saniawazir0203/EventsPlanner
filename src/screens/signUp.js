import React, { useState } from "react";
import {Text, View, StyleSheet, TextInput, TouchableOpacity, Image, Alert} from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import {doc, setDoc} from "firebase/firestore";
import {auth, db} from "../firebase/firebaseConfig";

const SignUpScreen = ({navigation}) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");


    const signupHandler = async () =>{
        if(!email || !password || !confirm){
            Alert.alert("Error, All fields are required");
            return;
        }
        if(password !== confirm){
            Alert.alert("Error, Password do not match");
            return
        }

        try{
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                password,
            );

            await setDoc(doc(db, "users", userCredential.user.uid), {
                email,
                createdAt: new Date(),
            });

            Alert.alert("Success", "Account Created");
            navigation.replace("home");
        } catch (error) {
            Alert.alert("error", error.message);
        }
    };
    return(
        <View style = {styles.container}>
            <Image 
            source={require("../assets/signUp_logo.png")}
            style = {styles.image}
            resizeMode="contain"
            />
                <Text style = {styles.title}> CREATE NEW ACCOUNT </Text>
                <TextInput 
                placeholder="Email"
                style = {styles.input}
                value={email}
                onChangeText={setEmail}
                />

                <TextInput 
                placeholder="passsword"
                style = {styles.input}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                />

                <TextInput 
                placeholder="confirm password"
                style = {styles.input}
                secureTextEntry
                value={confirm}
                onChangeText={setConfirm}
                />
                
                <TouchableOpacity style = {styles.primaryBtn}
                onPress={signupHandler}
                >
                    <Text style = {styles.primaryText}>Sign Up</Text>
                </TouchableOpacity>

                <TouchableOpacity style = {styles.secondaryBtn}
                onPress={()=> navigation.navigate("login")}
                >
                    <Text style = {styles.secondaryText}>Already have an account</Text>
                </TouchableOpacity>

            
        </View>
    );
};

export default SignUpScreen

const styles = StyleSheet.create({
    container:{
        flex:1,
        backgroundColor:"#fff",
        padding:20,
        justifyContent:"center",
    },
    image:{
        height: 220,
        alignSelf:"center",
        marginBottom:30,
        marginTop:-100,
        
    },
    title:{
        fontSize:22,
        fontWeight:"700",
        textAlign:"center",
        marginBottom:30,
        marginTop:-30
    },
    input:{
        backgroundColor:"#F1F3F6",
        padding:15,
        borderRadius:10,
        marginBottom:15,
    },
    primaryBtn:{
        backgroundColor:"#244C77",
        padding:15,
        borderRadius:10,
        marginTop:100,
    },
    primaryText:{
        color:"#fff",
        textAlign:"center",
        fontWeight:"600"
    },
    secondaryBtn:{
        borderWidth:1,
        borderColor:"#244C77",
        padding:15,
        borderRadius:10,
        marginTop:15,
    },
    secondaryText:{
        textAlign:"center",
        color:"#244C77",
        fontWeight:"500",

    },
});