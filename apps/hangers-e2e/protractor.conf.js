// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

let HtmlReporter = require('protractor-beautiful-reporter');
var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
const { SpecReporter } = require('jasmine-spec-reporter');
var jasmineReporters = require('jasmine-reporters');

exports.config = {
  allScriptsTimeout: 30000,
  specs: ['./src/**/*.e2e-spec.ts'],

  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  // PLEASE DO NOT DELETE
  suites: {
    Hangers: './src/integration/*.e2e-spec.ts',
  },
  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!

  SELENIUM_PROMISE_MANAGER: false,
  capabilities: {
    browserName: 'chrome',
    chromeOptions: {
      args: ['--no-sandbox', '--headless', '--disable-gpu', '--disable-dev-shm-using', '--remote-debugging-port=9222', '--disable-setuid-sandbox']
      }
  },
  directConnect: true,
  framework: 'jasmine',
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 30000,
    print: function() {}
  },

  baseUrl: 'http://localhost:4200/',

  onPrepare() {
    browser.manage().window().maximize();

    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json'),
    });

    jasmine.getEnv().addReporter(new SpecReporter({
      spec: {
          displayStacktrace: 'none'
          }
    }));

    jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({
      savePath: 'test-reports/reports',
      screenshotsFolder: 'images',
      cleanDestination: true,
      showSummary: true,
      showQuickLinks: true,
      showConfiguration: true,
      takeScreenshots: true,
      takeScreenshotsOnlyOnFailures: false,
      consolidate: false
    }));

    jasmine.getEnv().addReporter(new HtmlReporter({
      preserveDirectory: false,
      baseDirectory: 'test-reports/html',
      screenshotsSubfolder: 'images',
      docTitle: 'HTML Report',
      docName: 'index.html',
      displayStacktrace: 'all'
    }).getJasmine2Reporter());

    jasmine.getEnv().addReporter(new jasmineReporters.JUnitXmlReporter({
      savePath: 'test-reports',
      filePrefix: "testResults"}));
  },
};
