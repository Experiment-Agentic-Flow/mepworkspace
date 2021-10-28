// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../../testreports/shared-content-distributor-management-feature',
      outputFile: 'shared-content-distributor-management-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/shared-content-distributor-management-feature/coverage'),
      thresholds: {
        emitWarning: false,
        //Lower threshold because of transloco scope loader. 
        //We have separate story to handle as globally.
        global: {
          statements: 95,
          branches: 75,
          functions: 94,
          lines: 94,
        }
      }
    },
  });
};
