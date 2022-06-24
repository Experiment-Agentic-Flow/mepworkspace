// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../../testreports/shared-testing-devextreme-test-double-util',
      outputFile: 'shared-testing-devextreme-test-double-util.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/shared-testing-devextreme-test-double-util/coverage'),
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
