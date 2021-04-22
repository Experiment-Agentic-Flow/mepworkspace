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
      outputDir: join(__dirname, '../../../../testreports/teklamep-shared-data-access-msds'),
      outputFile: 'teklamep-shared-data-access-msds.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/teklamep-shared-data-access-msds/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 100,
          branches: 96,
          functions: 100,
          lines: 100
        }
      }
    }
  });
};
