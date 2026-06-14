import React from "react";
import { Image, StyleSheet, View } from "react-native";

interface FlagImageProps {
  iso2: string;
  size?: number;
  style?: object;
}

const VALID_WIDTHS = [20, 40, 80, 160, 320, 640, 1280];

function nearestWidth(px: number): number {
  for (const w of VALID_WIDTHS) {
    if (w >= px) return w;
  }
  return 640;
}

export default function FlagImage({ iso2, size = 32, style }: FlagImageProps) {
  const displayWidth = Math.round(size * 1.5);
  const displayHeight = size;
  const cdnWidth = nearestWidth(displayWidth * 2);
  const uri = `https://flagcdn.com/w${cdnWidth}/${iso2.toLowerCase()}.png`;

  return (
    <Image
      source={{ uri }}
      style={[{ width: displayWidth, height: displayHeight, borderRadius: 3 }, style]}
      resizeMode="cover"
    />
  );
}
