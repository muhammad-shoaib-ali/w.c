import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { AD_UNIT_IDS } from '@/constants/adConfig';

interface Options {
  onRewarded?: (amount: number, type: string) => void;
}

export function useRewardedAd({ onRewarded }: Options = {}) {
  const adRef = useRef<any>(null);
  const isLoadedRef = useRef(false);
  const onRewardedRef = useRef(onRewarded);
  onRewardedRef.current = onRewarded;

  useEffect(() => {
    if (Platform.OS === 'web') return;

    let RewardedAd: any;
    let RewardedAdEventType: any;
    let AdEventType: any;
    try {
      ({ RewardedAd, RewardedAdEventType, AdEventType } = require('react-native-google-mobile-ads'));
    } catch {
      return;
    }

    const ad = RewardedAd.createForAdRequest(AD_UNIT_IDS.rewarded);
    adRef.current = ad;

    const unsubLoaded = ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      isLoadedRef.current = true;
    });
    const unsubEarned = ad.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      (reward: { amount: number; type: string }) => {
        onRewardedRef.current?.(reward.amount, reward.type);
      },
    );
    const unsubClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      isLoadedRef.current = false;
      ad.load();
    });
    const unsubError = ad.addAdEventListener(AdEventType.ERROR, () => {
      isLoadedRef.current = false;
    });

    ad.load();

    return () => {
      unsubLoaded();
      unsubEarned();
      unsubClosed();
      unsubError();
    };
  }, []);

  const show = useCallback((): boolean => {
    if (Platform.OS === 'web') return false;
    if (!isLoadedRef.current || !adRef.current) return false;
    adRef.current.show();
    return true;
  }, []);

  const isLoaded = useCallback(() => isLoadedRef.current, []);

  return { show, isLoaded };
}
