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
      outputDir: join(__dirname, '../../../../testreports/teklamep-contentbrowser-shell'),
      outputFile: 'teklamep-contentbrowser-shell.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/teklamep-contentbrowser-shell/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 93,
          branches: 92,
          functions: 90,
          lines: 93,
        },
      },
    },
  });
};
