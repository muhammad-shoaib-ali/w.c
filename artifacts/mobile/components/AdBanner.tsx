import React, { useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AD_UNIT_IDS } from '@/constants/adConfig';

// react-native-google-mobile-ads is a native module — not available on web
let BannerAd: any = null;
let BannerAdSize: any = null;
if (Platform.OS !== 'web') {
  const admob = require('react-native-google-mobile-ads');
  BannerAd = admob.BannerAd;
  BannerAdSize = admob.BannerAdSize;
}

interface AdBannerProps {
  style?: object;
}

export default function AdBanner({ style }: AdBannerProps) {
  const [failed, setFailed] = useState(false);
  const { width } = useWindowDimensions();

  if (Platform.OS === 'web' || !BannerAd || failed) return null;

  // Adaptive inline banner fills the screen width for best fill rate and CPM
  const adaptiveSize = BannerAdSize?.getCurrentOrientationAnchoredAdaptiveBannerAdSize(width);

  return (
    <View style={[styles.container, style]}>
      <BannerAd
        unitId={AD_UNIT_IDS.banner}
        size={adaptiveSize ?? BannerAdSize?.BANNER}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 8,
  },
});
