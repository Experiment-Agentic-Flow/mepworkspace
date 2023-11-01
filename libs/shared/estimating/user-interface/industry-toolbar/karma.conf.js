const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig('shared/estimating/user-interface/industry-toolbar');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      check: {
        emitWarning: false,
        global: {
          statements: 100,
          branches: 100,
          functions: 100,
          lines: 100,
        },
      },
    },
  });
};
