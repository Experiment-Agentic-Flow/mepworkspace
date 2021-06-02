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
      outputDir: join(__dirname, '../../../../testreports/teklamep-shared-entity-list'),
      outputFile: 'teklamep-shared-entity-list.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/teklamep-shared-entity-list/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 0,
          branches: 0,
          functions: 0,
          lines: 0,
        },
      },
    },
  });
};
