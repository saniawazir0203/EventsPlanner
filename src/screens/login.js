import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, Alert} from "react-native";
import { onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";


const LoginScreen = ({navigation}) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] =useState("");

    useEffect(() =>{
        const unsubscribe = onAuthStateChanged(auth, (user) =>{
            if(user){
                navigation.replace("home");
            }
        });

        return unsubscribe;
     }, [navigation]);


    const loginHandler = async () =>{
        if(!email || !password) {
            Alert.alert("Error, All fields are required")
            return;
        }

        try {
            await signInWithEmailAndPassword(auth, email, password);
            Alert.alert("Success", "Login Successful");
            navigation.replace("home");
        } catch (error) {
            Alert.alert("error", "Invalid email or password")
        }
    };

    return(
        <View style = {styles.container}>
            <Image 
            source={require("../assets/signIn_logo.png")}
            style= {styles.image}
            resizeMode="contain"
            />

            <Text style = {styles.title}>WELCOME BACK</Text>

            <TextInput 
            placeholder="Email"
            style = {styles.input}
            value={email}
            onChangeText={setEmail}
            />

            <TextInput
            placeholder="Password"
            style = {styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            />

            <TouchableOpacity style = {styles.primaryBtn}
            onPress={loginHandler}
            >
                <Text style= {styles.primaryText}>Sign In </Text>
            </TouchableOpacity>

            <TouchableOpacity style = {styles.secondaryBtn}
            onPress={() => navigation.navigate("signUp")}
            >
                <Text style = {styles.SecondaryText}>Create new account</Text>
            </TouchableOpacity>
        </View>
    );
};

export default LoginScreen;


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
    SecondaryText:{
        textAlign:"center",
        color:"#244C77",
        fontWeight:"500",

    },
});