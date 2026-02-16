import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './screens/HomeScreen';
import CreateScreen from './screens/CreateScreen';
import EditScreen from './screens/EditScreen';
import DetailScreen from './screens/DetailScreen';
import { AlertProvider } from './context/AlertContext';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <AlertProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#1e293b',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'Heyama Objects', headerShown: false }}
          />
          <Stack.Screen
            name="Create"
            component={CreateScreen}
            options={{ title: 'Create Object' }}
          />
          <Stack.Screen
            name="Edit"
            component={EditScreen}
            options={{ title: 'Edit Object' }}
          />
          <Stack.Screen
            name="Detail"
            component={DetailScreen}
            options={{ title: 'Object Details', headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AlertProvider>
  );
}
