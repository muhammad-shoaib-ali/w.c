import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { AD_UNIT_IDS } from '@/constants/adConfig';

// Show an interstitial at most every FREQUENCY match detail opens (session-scoped)
let _openCount = 0;
const FREQUENCY = 3;

// Module-level singleton — preloaded once on first use, shared across all screens
let _adInstance: any = null;
let _isLoaded = false;

function getOrCreateAd() {
  if (Platform.OS === 'web') return null;
  if (_adInstance) return _adInstance;

  let InterstitialAd: any;
  let AdEventType: any;
  try {
    ({ InterstitialAd, AdEventType } = require('react-native-google-mobile-ads'));
  } catch {
    return null;
  }

  const ad = InterstitialAd.createForAdRequest(AD_UNIT_IDS.interstitial);
  ad.addAdEventListener(AdEventType.LOADED, () => { _isLoaded = true; });
  ad.addAdEventListener(AdEventType.CLOSED, () => {
    _isLoaded = false;
    ad.load(); // preload next immediately after close
  });
  ad.addAdEventListener(AdEventType.ERROR, () => { _isLoaded = false; });
  ad.load();
  _adInstance = ad;
  return ad;
}

export function useInterstitialAd() {
  // Ensure the singleton is created and preloading as early as possible
  useEffect(() => {
    getOrCreateAd();
  }, []);

  const show = useCallback(() => {
    if (Platform.OS === 'web') return;
    _openCount++;
    if (_openCount % FREQUENCY !== 0) return;
    if (!_isLoaded || !_adInstance) return;
    _adInstance.show();
  }, []);

  return { show };
}
