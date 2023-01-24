// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig('hcui/content-providers/my-content/data-access');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
    },
  });
};
