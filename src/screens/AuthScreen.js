import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { hasSupabaseCredentials, supabase } from "../lib/supabase";
import { COLORS, RADIUS, SPACING } from "../theme/theme";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const canSubmit = useMemo(() => {
    return email.includes("@") && password.length >= 6;
  }, [email, password]);

  const onSubmit = async () => {
    if (!canSubmit) {
      setError("Enter a valid email and at least 6 characters password.");
      return;
    }

    if (!hasSupabaseCredentials || !supabase) {
      setError("Missing Supabase env variables. Add URL and anon key in .env.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const cleanEmail = email.trim().toLowerCase();

      let authResponse;

      if (isSignUp) {
        // Explicit signup only
        authResponse = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });

        const { error: authError } = authResponse;

        if (authError) {
          const message = authError.message?.toLowerCase() || "";

          if (message.includes("already registered")) {
            setError("Account already exists. Please log in.");
          } else if (message.includes("rate limit")) {
            setError(
              "Too many attempts. Please wait a few minutes and try again.",
            );
          } else {
            setError(authError.message || "Signup failed.");
          }

          return;
        }

        setError(
          "Account created successfully. Please log in with your email and password.",
        );
        setIsSignUp(false);
        setPassword("");
        return;
      }

      // Login flow
      authResponse = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      const { error: authError } = authResponse;

      if (authError) {
        const message = authError.message?.toLowerCase() || "";

        if (
          message.includes("invalid login credentials") ||
          message.includes("invalid credentials")
        ) {
          setError("Invalid email or password.");
        } else if (message.includes("email not confirmed")) {
          setError("Please verify your email first before logging in.");
        } else {
          setError(authError.message || "Login failed.");
        }

        return;
      }
    } catch (err) {
      console.log("AUTH SCREEN ERROR:", err);
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>
        {isSignUp ? "Create account" : "Welcome back"}
      </Text>

      <Text style={styles.subtitle}>
        Continue to read today’s startup and tech stories.
      </Text>

      <View style={styles.form}>
        <TextInput
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (error) setError("");
          }}
          placeholder="Email"
          placeholderTextColor={COLORS.textSecondary}
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
        />

        <TextInput
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (error) setError("");
          }}
          placeholder="Password"
          placeholderTextColor={COLORS.textSecondary}
          style={styles.input}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />

        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable
          style={[
            styles.button,
            (!canSubmit || isLoading) && styles.buttonDisabled,
          ]}
          onPress={onSubmit}
          disabled={!canSubmit || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.warmWhite} size="small" />
          ) : (
            <Text style={styles.buttonText}>
              {isSignUp ? "Sign up" : "Log in"}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => {
            setIsSignUp((prev) => !prev);
            setError("");
            setPassword("");
          }}
        >
          <Text style={styles.toggleText}>
            {isSignUp
              ? "Already have an account? Log in"
              : "No account yet? Sign up"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: SPACING.xl,
    paddingTop: 90,
  },

  title: {
    fontSize: 34,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    lineHeight: 24,
  },

  form: {
    marginTop: 40,
    gap: SPACING.md,
  },

  input: {
    backgroundColor: COLORS.warmWhite,
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
  },

  error: {
    color: "#BD2E2E",
    fontSize: 13,
    lineHeight: 18,
  },

  button: {
    backgroundColor: COLORS.orange,
    borderRadius: RADIUS.card,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
  },

  buttonDisabled: {
    opacity: 0.55,
  },

  buttonText: {
    color: COLORS.warmWhite,
    fontWeight: "700",
    fontSize: 16,
  },

  toggleText: {
    textAlign: "center",
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontSize: 14,
  },
});
