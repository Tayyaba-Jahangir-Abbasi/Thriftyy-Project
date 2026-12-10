
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Animated,
} from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Index() {
  const [checking, setChecking] = useState(true);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const scaleAnim = useState(new Animated.Value(0.8))[0];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    checkFirstLaunch();
  }, []);

  const checkFirstLaunch = async () => {
    try {
      const completed = await AsyncStorage.getItem("onboardingCompleted");

      await new Promise((resolve) => setTimeout(resolve, 2500));

      if (completed === "true") {
        router.replace("/(tabs)");
      } else {
        router.replace("/onboarding");
      }
    } catch (error) {
      router.replace("/onboarding");
    } finally {
      setChecking(false);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Text style={styles.brandName}>THRIFTY</Text>

        <View style={styles.line} />

        <Text style={styles.tagline}>
          Discover. Shop. Repeat.
        </Text>
      </Animated.View>

      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#78836A" />
        <Text style={styles.loadingText}>Getting things ready...</Text>
      </View>

      <Text style={styles.footer}>A LITTLE FINDS, A LOT OF STYLE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F2",
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
  },
  brandName: {
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: 5,
    color: "#78836A",
  },
  line: {
    width: 45,
    height: 2,
    backgroundColor: "#C6B9A5",
    marginTop: 15,
    marginBottom: 12,
  },
  tagline: {
    fontSize: 14,
    color: "#77736B",
    letterSpacing: 1,
  },
  loadingContainer: {
    position: "absolute",
    bottom: 115,
    alignItems: "center",
    gap: 10,
  },
  loadingText: {
    fontSize: 12,
    color: "#888477",
  },
  footer: {
    position: "absolute",
    bottom: 45,
    fontSize: 9,
    letterSpacing: 2,
    color: "#A49B8D",
  },
});
