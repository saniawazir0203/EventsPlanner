import React from "react";
import {Text, View, TouchableOpacity, StyleSheet, } from "react-native";
import { Icon } from "react-native-vector-icons/Icon";
import Ionicon from "react-native-vector-icons/Ionicon";

const dropdownMenu = ({ visible, onclose, onlanguagePress, onLogoutPress}) =>{
    if(!visible) return null;

    return (
        <View style={styles.overlay}>
            <View style={styles.menu}>
                <TouchableOpacity style ={styles.menuItem} onPress={onlanguagePress}>
                    <Icon name ="language-outline" size= {20} color="#244C77" />
                    <Text style = {styles.menuText}>Change Language</Text>
                    <Icon name = "chevron-forward" size={16} color="#666" />
                </TouchableOpacity>

                <TouchableOpacity style = {styles.menuItem} onPress={onLogoutPress}>
                    <Icon name="log-out-outline" size={20} color="#244C77" />
                    <Text style={styles.menuText}>logout</Text>
                    <Icon name="chevron-forward" size={16} color="#666" />
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default dropdownMenu;

const styles = StyleSheet.create({
    overlay:{
        position:"absolute",
        top:0,
        left:0,
        right:0,
        bottom:0,
    },
    menu:{
        position:"absolute",
        top:60,
        left:10,
        width:200,
        backgroundColor:'white',
        borderRadius:8,
        elevation:5,
        shadowColor:"#000",
        shadowOffset:{width:0,height:2},
        shadowOpacity:0.25,
        shadowRadius:3.84,
        paddingVertical:8,
    },
    menuItem:{
        flex:1,
        marginLeft:10,
        fontSize:14,
        color:"#333",      
    },
});