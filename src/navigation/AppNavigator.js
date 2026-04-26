import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { COLORS } from "../theme/theme";
import { supabase } from "../lib/supabase";
import {
  deleteSavedArticle,
  fetchSavedArticlesForUser,
  upsertSavedArticle,
} from "../services/savedArticles";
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
        tabBarStyle: {
          backgroundColor: COLORS.warmWhite,
          borderTopColor: COLORS.border,
        },
        tabBarIcon: ({ color, size }) => {
          const iconMap = {
            Home: "home-outline",
            Saved: "bookmark-outline",
            Profile: "person-outline",
          };
          return (
            <Ionicons name={iconMap[route.name]} size={size} color={color} />
          );
        },
      })}
    >
      <Tabs.Screen name="Home">
        {(props) => (
          <HomeScreen
            {...props}
            savedArticles={savedArticles}
            onToggleSave={onToggleSave}
          />
        )}
      </Tabs.Screen>
      <Tabs.Screen name="Saved">
        {(props) => (
          <SavedScreen
            {...props}
            savedArticles={savedArticles}
            onToggleSave={onToggleSave}
          />
        )}
      </Tabs.Screen>
      <Tabs.Screen name="Profile">
        {(props) => (
          <ProfileScreen {...props} user={user} onSignOut={onSignOut} />
        )}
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
        console.log("[Auth] No Supabase client - skipping bootstrap");
        setIsBootstrapping(false);
        return;
      }

      try {
        // First, try to get any existing session
        const { data: sessionData } = await supabase.auth.getSession();

        if (mounted) {
          console.log(
            "[Auth] Initial session check:",
            sessionData?.session ? "Found" : "None",
          );
          setSession(sessionData?.session || null);
          setIsBootstrapping(false);
        }

        // If no session yet, wait briefly for async storage restoration
        if (!sessionData?.session) {
          console.log("[Auth] Waiting for session restoration...");
          await new Promise((resolve) => setTimeout(resolve, 500));

          const { data: retryData } = await supabase.auth.getSession();
          if (mounted && retryData?.session) {
            console.log("[Auth] Session restored after wait");
            setSession(retryData.session);
          }
        }
      } catch (err) {
        console.error("[Auth] Bootstrap error:", err);
        if (mounted) {
          setIsBootstrapping(false);
        }
      }
    };

    bootstrapAuth();

    // Listen for auth changes
    const { data: subscription } = supabase
      ? supabase.auth.onAuthStateChange((event, nextSession) => {
          console.log(
            "[Auth] State change:",
            event,
            nextSession ? "User present" : "No user",
          );
          if (mounted) {
            setSession(nextSession);
          }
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
    console.log(
      "[Save] Toggle save called, session:",
      session ? "Present" : "Null",
    );

    if (!session?.user?.id) {
      console.log("[Save] No session - user needs to login");
      setSavedError("Please log in to save articles.");
      return;
    }

    const userId = session.user.id;
    const sourceUrl = article.sourceUrl;

    console.log("[Save] User ID:", userId);
    console.log("[Save] Article sourceUrl:", sourceUrl);

    if (!sourceUrl) {
      console.log("[Save] No sourceUrl - cannot save");
      setSavedError("Cannot save: missing article URL.");
      return;
    }

    const exists = savedArticles.find((item) => item.sourceUrl === sourceUrl);

    if (exists) {
      console.log("[Save] Deleting article:", sourceUrl);
      const { error } = await deleteSavedArticle(userId, sourceUrl);

      if (error) {
        console.error("[Save] Delete failed:", error);
        setSavedError("Failed to remove article: " + error);
        return;
      }

      console.log("[Save] Delete successful");
      setSavedArticles((current) =>
        current.filter((item) => item.sourceUrl !== sourceUrl),
      );
      setSavedError("");
      return;
    }

    console.log("[Save] Saving article:", sourceUrl);
    const { error } = await upsertSavedArticle(userId, article);

    if (error) {
      console.error("[Save] Save failed:", error);
      setSavedError("Failed to save article: " + error);
      return;
    }

    console.log("[Save] Save successful");
    setSavedArticles((current) => [
      {
        ...article,
        id: article.sourceUrl,
      },
      ...current,
    ]);
    setSavedError("");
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
            {(props) => (
              <ArticleDetailScreen
                {...props}
                onToggleSave={onToggleSave}
                savedArticles={savedArticles}
              />
            )}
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
