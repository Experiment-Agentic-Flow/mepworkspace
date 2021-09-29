// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/shared-login-orchestration-data-access/coverage'),
    },
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../testreports/shared-login-orchestration-data-access',
      outputFile: 'shared-login-orchestration-data-access.xml'
    },

  });
};
