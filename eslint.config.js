const { defineConfig } = require('eslint-define-config');
const { expoConfig } = require('@expo/eslint-config');

module.exports = defineConfig([
  expoConfig,
  {
    ignorePatterns: ['dist/*'],
  }
]);
