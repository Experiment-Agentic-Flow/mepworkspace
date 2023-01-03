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
      outputDir: '../../testreports/construction-content-portal',
      outputFile: 'construction-content-portal.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../testreports/construction-content-portal/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 75,
          branches: 60,
          lines: 75
        }
      }
    }
  });
};
