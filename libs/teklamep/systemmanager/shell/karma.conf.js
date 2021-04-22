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
      outputDir: join(__dirname, '../../../../testreports/teklamep-systemmanager-shell'),
      outputFile: 'teklamep-systemmanager-shell.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/teklamep-systemmanager-shell/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 99,
          branches: 100,
          functions: 100,
          lines: 99
        }
      }
    }
  });
};
