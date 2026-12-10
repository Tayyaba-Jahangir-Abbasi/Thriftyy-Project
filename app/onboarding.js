import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

const slides = [
  {
    title: "Discover Something Special",
    description:
      "Explore unique collections from local brands and creative sellers around you.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000",
    icon: "compass-outline",
  },
  {
    title: "Find Your Perfect Style",
    description:
      "From fashion and accessories to handmade treasures, find things you will love.",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000",
    icon: "heart-outline",
  },
  {
    title: "Shop Better, Reuse More",
    description:
      "Discover affordable finds, support local sellers and give pre-loved items a new life.",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000",
    icon: "bag-handle-outline",
  },
];

export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const currentSlide = slides[currentIndex];
  const isLast = currentIndex === slides.length - 1;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentIndex]);

  const finishOnboarding = async () => {
    try {
      await AsyncStorage.setItem("onboardingCompleted", "true");
      router.replace("/(tabs)");
    } catch (error) {
      router.replace("/(tabs)");
    }
  };

  const nextSlide = () => {
    if (isLast) {
      finishOnboarding();
    } else {
      setCurrentIndex((previous) => previous + 1);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF7F2" />

      <View style={styles.topBar}>
        <Text style={styles.logo}>thrifty.</Text>

        {!isLast && (
          <TouchableOpacity onPress={finishOnboarding}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      <Animated.View
        style={[styles.content, { opacity: fadeAnim }]}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: currentSlide.image }}
            style={styles.mainImage}
            resizeMode="cover"
          />

          <LinearGradient
            colors={["transparent", "rgba(30,20,15,0.45)"]}
            style={styles.imageGradient}
          />

          <View style={styles.imageIcon}>
            <Ionicons
              name={currentSlide.icon}
              size={27}
              color="#FFFFFF"
            />
          </View>
        </View>

        <View style={styles.textSection}>
          <Text style={styles.title}>{currentSlide.title}</Text>

          <Text style={styles.description}>
            {currentSlide.description}
          </Text>
        </View>
      </Animated.View>

      <View style={styles.bottomSection}>
        <View style={styles.dots}>
          {slides.map((item, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentIndex === index && styles.activeDot,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.nextButton}
          activeOpacity={0.85}
          onPress={nextSlide}
        >
          <Text style={styles.buttonText}>
            {isLast ? "Get Started" : "Continue"}
          </Text>

          <Ionicons
            name={isLast ? "arrow-forward" : "chevron-forward"}
            size={21}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Discover. Shop. Reuse.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F2",
    paddingHorizontal: 22,
  },

  topBar: {
    height: 58,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logo: {
    fontSize: 28,
    fontWeight: "800",
    color: "#342A26",
    letterSpacing: -1,
  },

  skipText: {
    fontSize: 15,
    color: "#78836A",
    fontWeight: "600",
  },

  content: {
    flex: 1,
    justifyContent: "center",
  },

  imageContainer: {
    width: "100%",
    height: height * 0.46,
    borderRadius: 25,
    overflow: "hidden",
    position: "relative",
  },

  mainImage: {
    width: "100%",
    height: "100%",
  },

  imageGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "45%",
  },

  imageIcon: {
    position: "absolute",
    bottom: 20,
    left: 20,
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#C99A91",
    justifyContent: "center",
    alignItems: "center",
  },

  textSection: {
    alignItems: "center",
    paddingHorizontal: 8,
    marginTop: 30,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#342A26",
    textAlign: "center",
    lineHeight: 35,
  },

  description: {
    fontSize: 15,
    color: "#887C73",
    textAlign: "center",
    lineHeight: 24,
    marginTop: 13,
    paddingHorizontal: 8,
  },

  bottomSection: {
    paddingBottom: 12,
    alignItems: "center",
  },

  dots: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
    gap: 8,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 10,
    backgroundColor: "#D8CFC5",
  },

  activeDot: {
    width: 25,
    backgroundColor: "#78836A",
  },

  nextButton: {
    width: "100%",
    height: 56,
    borderRadius: 17,
    backgroundColor: "#78836A",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  footerText: {
    color: "#A69B91",
    fontSize: 12,
    marginTop: 17,
    letterSpacing: 1,
  },
});