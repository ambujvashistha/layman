import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Linking from "expo-linking";
import AppNavigator from "./src/navigation/AppNavigator";
import { THEME } from "./src/theme/theme";

const linking = {
  prefixes: [Linking.createURL("/"), "layman://", "https://layman.app"],
  config: {
    screens: {
      Welcome: "welcome",
      Auth: "auth",
      Tabs: {
        screens: {
          Home: "home",
          Saved: "saved",
          Profile: "profile",
        },
      },
      ArticleDetail: "article",
      AskLayman: "ask",
    },
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={THEME.navigationTheme} linking={linking}>
        <StatusBar style="dark" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
