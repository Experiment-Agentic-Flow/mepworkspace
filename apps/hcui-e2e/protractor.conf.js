// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const { SpecReporter } = require('jasmine-spec-reporter');
var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');

exports.config = {
  allScriptsTimeout: 30000,
  specs: [
    './src/**/*.e2e-spec.ts'
    //'./src/**/drawing-link.e2e-spec.ts',
    //'./src/**/drawing-list.e2e-spec.ts',
    //'./src/**/upload-single-file-tests.e2e-spec.ts',     
    //'./src/**/upload-multiple-files-tests.e2e-spec.ts', 
    //'./src/**/sorting-name-column.e2e-sepc.ts'
    //'./src/**/next-select-systems.e2e-spec.ts'
  ],
  //restartBrowserBetweenTests: true,
  capabilities: {
    'browserName': 'chrome',
     chromeOptions: {
      args: [
          //'--no-sandbox',
          //'--start-maximized',
          //'--disable-gpu'
      ]
    },
  },
  directConnect: true,
  baseUrl: 'http://localhost:4200',
  framework: 'jasmine',
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 200000,
    print: function() {}
  },
  onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json')
    });
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: './apps/hcui-e2e/reports/',displayStacktrace: true }));
  }
};