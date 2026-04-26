import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { COLORS } from "../theme/theme";
import { supabase } from "../lib/supabase";
import { deleteSavedArticle, fetchSavedArticlesForUser, upsertSavedArticle } from "../services/savedArticles";
import WelcomeScreen from "../screens/WelcomeScreen";
import AuthScreen from "../screens/AuthScreen";
import HomeScreen from "../screens/HomeScreen";
import SavedScreen from "../screens/SavedScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ArticleDetailScreen from "../screens/ArticleDetailScreen";
import ChatScreen from "../screens/ChatScreen";

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs({ savedArticles, onToggleSave, user, onSignOut }) {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.orangeDeep,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: { backgroundColor: COLORS.warmWhite, borderTopColor: COLORS.border },
        tabBarIcon: ({ color, size }) => {
          const iconMap = { Home: "home-outline", Saved: "bookmark-outline", Profile: "person-outline" };
          return <Ionicons name={iconMap[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Home">
        {(props) => <HomeScreen {...props} savedArticles={savedArticles} onToggleSave={onToggleSave} />}
      </Tabs.Screen>
      <Tabs.Screen name="Saved">
        {(props) => <SavedScreen {...props} savedArticles={savedArticles} onToggleSave={onToggleSave} />}
      </Tabs.Screen>
      <Tabs.Screen name="Profile">
        {(props) => <ProfileScreen {...props} user={user} onSignOut={onSignOut} />}
      </Tabs.Screen>
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const [session, setSession] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [savedArticles, setSavedArticles] = useState([]);
  const [savedError, setSavedError] = useState("");

  useEffect(() => {
    let mounted = true;

    const bootstrapAuth = async () => {
      if (!supabase) {
        setIsBootstrapping(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (mounted) {
        setSession(data.session || null);
        setIsBootstrapping(false);
      }
    };

    bootstrapAuth();
    const { data: subscription } = supabase
      ? supabase.auth.onAuthStateChange((_event, nextSession) => {
          setSession(nextSession || null);
        })
      : { data: { subscription: { unsubscribe: () => {} } } };

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) {
      setSavedArticles([]);
      return;
    }

    const loadSavedArticles = async () => {
      const { data, error } = await fetchSavedArticlesForUser(userId);
      setSavedError(error);
      setSavedArticles(data);
    };
    loadSavedArticles();
  }, [session?.user?.id]);

  const onToggleSave = async (article) => {
    if (!session?.user?.id) return;
    const userId = session.user.id;

    const exists = savedArticles.find((item) => item.id === article.id);
    if (exists) {
      const { error } = await deleteSavedArticle(userId, article.id);
      if (!error) {
        setSavedArticles((current) => current.filter((item) => item.id !== article.id));
      } else {
        setSavedError(error);
      }
      return;
    }

    const { error } = await upsertSavedArticle(userId, article);
    if (!error) {
      setSavedArticles((current) => [article, ...current]);
    } else {
      setSavedError(error);
    }
  };

  const onSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  if (isBootstrapping) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={COLORS.orangeDeep} />
      </View>
    );
  }

  const isAuthenticated = Boolean(session?.user);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="Welcome">
            {(props) => <WelcomeScreen {...props} />}
          </Stack.Screen>
          <Stack.Screen name="Auth" component={AuthScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Tabs">
            {(props) => (
              <MainTabs
                {...props}
                savedArticles={savedArticles}
                onToggleSave={onToggleSave}
                user={session.user}
                onSignOut={onSignOut}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="ArticleDetail">
            {(props) => <ArticleDetailScreen {...props} onToggleSave={onToggleSave} savedArticles={savedArticles} />}
          </Stack.Screen>
          <Stack.Screen
            name="AskLayman"
            component={ChatScreen}
            options={{
              presentation: "transparentModal",
              animation: "fade",
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loaderWrap: {
    flex: 1,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "center",
  },
});
