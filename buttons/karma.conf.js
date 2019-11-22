/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

/**
 * Karma configuration file, see link for more information
 * https://karma-runner.github.io/1.0/config/configuration-file.html
 */

const { join } = require('path');
const getBaseKarmaConfig = require('../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../coverage/libs/shared/buttons'),
      thresholds: {
        emitWarning: true,
        global: {
          statements: 90,
          branches: 100,
          functions: 60,
          lines: 87
        }
      }
    }
  });
};
