import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import LoginScreen from "./src/screens/login";
import SignUpScreen from "./src/screens/signUp"
import HomeScreen from "./src/screens/homePage"
import EventStatisticsScreen from "./src/screens/eventsDetail";
import OpenedEntryScreen from "./src/screens/openedEvents"
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { auth } from './src/firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';



const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() =>{
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);
  
  if (loading) return null;
  
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions = {{headerShown: false}}>
        {user ? (
          <>
            <Stack.Screen name = "home" component={HomeScreen} />
            <Stack.Screen name = "EventStatistics" component={EventStatisticsScreen} />
            <Stack.Screen name = "OpenedEntryScreen" component={OpenedEntryScreen} />
          </>
        ): (
          <>
            <Stack.Screen name = "login" component = {LoginScreen} />
            <Stack.Screen name = "signUp" component = {SignUpScreen} />
          </>
        )}
        
      </Stack.Navigator>
      </NavigationContainer>
  );
}
