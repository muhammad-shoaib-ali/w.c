import { Platform } from 'react-native';

// In __DEV__ builds, Google's official test IDs are used so you never get invalid ID errors.
// For production, replace every 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX' with your real IDs
// from the AdMob dashboard: https://admob.google.com

const TEST = __DEV__;

export const ADMOB_APP_ID = {
  android: 'ca-app-pub-9616786711360389~6119593898',
  ios:     'ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX', // TODO: your iOS AdMob App ID (if publishing to iOS)
};

export const AD_UNIT_IDS = {
  banner: Platform.select({
    ios: TEST
      ? 'ca-app-pub-3940256099942544/2934735716'
      : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // TODO: your iOS banner ad unit ID
    android: TEST
      ? 'ca-app-pub-3940256099942544/6300978111'
      : 'ca-app-pub-9616786711360389/7144859396',
    default: 'ca-app-pub-3940256099942544/6300978111',
  })!,

  interstitial: Platform.select({
    ios: TEST
      ? 'ca-app-pub-3940256099942544/4411468910'
      : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // TODO: your iOS interstitial ad unit ID
    android: TEST
      ? 'ca-app-pub-3940256099942544/1033173712'
      : 'ca-app-pub-9616786711360389/7966986473',
    default: 'ca-app-pub-3940256099942544/1033173712',
  })!,

  rewarded: Platform.select({
    ios: TEST
      ? 'ca-app-pub-3940256099942544/1712485313'
      : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // TODO: your iOS rewarded ad unit ID
    android: TEST
      ? 'ca-app-pub-3940256099942544/5224354917'
      : 'ca-app-pub-9616786711360389/6558577594',
    default: 'ca-app-pub-3940256099942544/5224354917',
  })!,
};
