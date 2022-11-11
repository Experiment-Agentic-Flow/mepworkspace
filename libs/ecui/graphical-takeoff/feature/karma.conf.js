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
      outputDir: '../../../../testreports/ecui-graphical-takeoff-feature',
      outputFile: 'ecui-graphical-takeoff-feature.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/ecui-graphical-takeoff-feature/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 94,
          branches: 75,
          functions: 92,
          lines: 94
        }
      }
    }
  });
};
