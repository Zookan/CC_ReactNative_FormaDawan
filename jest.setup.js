jest.mock('react-native-screens', () => {
  const MockReact = require('react');
  const ReactNative = require('react-native');
  const passthrough = ({ children }) =>
    MockReact.createElement(ReactNative.View, null, children);

  return {
    enableScreens: jest.fn(),
    screensEnabled: () => false,
    compatibilityFlags: {},
    ScreenStack: passthrough,
    ScreenStackItem: ({ children, activityState }) =>
      activityState === 0
        ? null
        : MockReact.createElement(ReactNative.View, null, children),
    Screen: passthrough,
    ScreenContainer: passthrough,
    NativeScreen: passthrough,
    NativeScreenContainer: passthrough,
    FullWindowOverlay: passthrough,
    ScreenStackHeaderConfig: () => null,
    ScreenStackHeaderSubview: passthrough,
  };
});
