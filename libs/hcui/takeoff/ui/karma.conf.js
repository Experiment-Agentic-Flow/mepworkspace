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
      outputDir: '../../../../testreports/hcui-takeoff-ui',
      outputFile: 'hcui-takeoff-ui.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-takeoff-ui/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 80,
          branches: 38,
          functions: 77,
          lines: 80,
        }
      }
    }
  });
};
