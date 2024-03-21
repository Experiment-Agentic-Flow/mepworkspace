const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig('shared/estimating/graphical-takeoff/data-access');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      check: {
        emitWarning: false,
        global: {
          statements: 88,
          branches: 84,
          functions: 89,
          lines: 88,
        },
      },
    },
  });
};
