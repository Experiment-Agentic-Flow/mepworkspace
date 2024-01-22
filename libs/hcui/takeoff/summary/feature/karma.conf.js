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
      outputDir: '../../../../../testreports/hcui-takeoff-summary-feature',
      outputFile: 'hcui-takeoff-summary-feature.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/hcui-takeoff-summary-feature/coverage'),
      check: {
        emitWarning: false,
        // HON-23316 - Add missing tests
        global: {
          statements: 96,
          branches: 92,
          functions: 94,
          lines: 96,
        },
      },
    },
  });
};

// module.exports = function (config) {
//   const baseConfig = getBaseKarmaConfig();
//   config.set({
//     ...baseConfig,
//     junitReporter: {
//       ...baseConfig.junitReporter,
//       outputDir: '../../../../../testreports/hcui-takeoff-summary-feature',
//       outputFile: 'hcui-takeoff-summary-feature.xml',
//     },
//     coverageReporter: {
//       ...baseConfig.coverageReporter,
//       dir: join(__dirname, '../../../../../testreports/hcui-takeoff-summary-feature/coverage'),
//       check: {
//         emitWarning: false,
//         // HON-23316 - Add missing tests
//         global: {
//           statements: 96,
//           branches: 92,
//           functions: 94,
//           lines: 96,
//         },
//       },
//     },
//   });
// };
