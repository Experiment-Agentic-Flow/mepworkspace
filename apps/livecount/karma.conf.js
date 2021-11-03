// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../testreports/livecount',
      outputFile: 'livecount.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../testreports/livecount/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 92,
          branches: 71,
          functions: 87,
          lines: 92,
        },
      },
    },
  });
};
