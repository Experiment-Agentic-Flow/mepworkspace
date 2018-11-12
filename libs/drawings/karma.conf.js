// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    autoWatch: true,
<<<<<<< HEAD
    singleRun: false,
=======
    singleRun: true,
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../coverage/libs/drawings')
    }
  });
};
