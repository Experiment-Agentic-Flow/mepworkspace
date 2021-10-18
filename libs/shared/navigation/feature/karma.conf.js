// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../testreports/shared-navigation-feature',
      outputFile: 'shared-navigation-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/shared-navigation-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 96,
          branches: 100,
          functions: 89,
          lines: 96,
        }
      }
    },
  });
};
