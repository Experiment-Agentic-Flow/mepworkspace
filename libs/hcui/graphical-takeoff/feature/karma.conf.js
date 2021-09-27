// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../testreports/hcui-graphical-takeoff-feature',
      outputFile: 'hcui-graphical-takeoff-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-graphical-takeoff-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 97,
          branches: 88,
          functions: 96,
          lines: 97
        }
      }
    }
  });
};
