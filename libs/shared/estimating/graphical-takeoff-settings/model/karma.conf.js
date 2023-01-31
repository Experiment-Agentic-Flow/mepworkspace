// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../testreports/shared-estimating-graphical-takeoff-settings-model',
      outputFile: 'shared-estimating-graphical-takeoff-settings-model.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-estimating-graphical-takeoff-settings-model/coverage'),
    },
  });
};
