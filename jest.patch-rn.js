const mockComponentPath = require.resolve('react-native/jest/mockComponent');
const patched = require('./jest.mockComponent');

require.cache[mockComponentPath] = {
  id: mockComponentPath,
  filename: mockComponentPath,
  loaded: true,
  exports: patched,
  children: [],
  paths: [],
  parent: module,
};
