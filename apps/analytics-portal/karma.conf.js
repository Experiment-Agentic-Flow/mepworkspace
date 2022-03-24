// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-junit-reporter'),
      require('karma-coverage-istanbul-reporter'),
      require('@angular-devkit/build-angular/plugins/karma'),
    ],
    client: {
      clearContext: false, // leave Jasmine Spec Runner output visible in browser
    },

    junitReporter: {
      outputDir: './testreports',
      outputFile: 'analytics-portal.xml',
      suite: '',
      useBrowserName: false,
      nameFormatter: undefined,
      classNameFormatter: undefined,
      properties: {},
      xmlVersion: null,
    },

    coverageIstanbulReporter: {
      reports: ['html', 'lcovonly', 'clover', 'text-summary'],
      dir: './testreports/analytics-portal/coverage',
      'report-config': {
        html: {
          subdir: 'html',
        },
      },
      thresholds: {
        emitWarning: false,
        global: {
          statements: 75,
          branches: 60,
          lines: 75,
        },
      },
    },

    reporters: ['progress', 'junit', 'kjhtml'],

    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    singleRun: true,
    autoWatch: false,
    captureTimeout: 50000,
    browserDisconnectTolerance: 1,
    browserDisconnectTimeout: 100000,
    browserNoActivityTimeout: 60000,
    browsers: ['ChromeHeadless'],
    customLaunchers: {
      ChromeHeadless: {
        base: 'Chrome',
        flags: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--headless',
          '--disable-gpu',
          '--remote-debugging-port=9222',
          '--disable-dev-shm-usage',
        ],
      },
    },
  });
};
