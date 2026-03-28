module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        blacklist: null,
        whitelist: ['GOOGLE_CLOUD_TTS_API_KEY', 'APP_ENV'],
        safe: false,
        allowUndefined: true,
      },
    ],
    'react-native-reanimated/plugin', // must be last
  ],
};
