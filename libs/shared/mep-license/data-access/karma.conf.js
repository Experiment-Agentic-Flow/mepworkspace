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
      outputDir: '../../../../testreports/shared-mep-license-data-access',
      outputFile: 'shared-mep-license-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/shared-mep-license-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 95,
          branches: 94,
          functions: 92,
          lines: 96
        }
      }
    }
  });
};