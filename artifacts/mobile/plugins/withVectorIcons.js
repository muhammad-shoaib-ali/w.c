const { withAppBuildGradle } = require("@expo/config-plugins");

/**
 * Expo config plugin to apply react-native-vector-icons fonts.gradle
 * to the generated android/app/build.gradle.
 */
function withVectorIcons(config) {
  return withAppBuildGradle(config, (config) => {
    const buildGradle = config.modResults.contents;

    // StackOverflow License Attribution
    const gradleSnippet = `
/*
Source - https://stackoverflow.com/a/38882087
Posted by Luis Fer Garcia, modified by community. See post 'Timeline' for change history
Retrieved 2026-06-13, License - CC BY-SA 4.0
*/
apply from: file("../../node_modules/react-native-vector-icons/fonts.gradle")
`;

    if (!buildGradle.includes("react-native-vector-icons/fonts.gradle")) {
      config.modResults.contents = buildGradle + "\n" + gradleSnippet + "\n";
    }

    return config;
  });
}

module.exports = withVectorIcons;
