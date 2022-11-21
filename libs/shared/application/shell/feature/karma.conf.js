// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig('shared/application/shell/feature');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-application-shell-feature/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 99,
          branches: 92,
          functions: 97,
          lines: 99,
        },
      },
    },
  });
};
