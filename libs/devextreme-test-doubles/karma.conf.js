// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../testreports/devextreme-test-doubles',
      outputFile: 'devextreme-test-doubles.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../testreports/devextreme-test-doubles/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 98,
          functions: 98,
          statements: 98,
          lines: 98
        }
      }
    }
  });
};
