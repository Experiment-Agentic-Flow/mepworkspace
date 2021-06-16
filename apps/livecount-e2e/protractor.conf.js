let HtmlReporter = require('protractor-beautiful-reporter');

exports.config = {
  allScriptsTimeout: 600000,
  specs: [

    '.specs/logon/logon.e2e-spec.ts',    

  ],

  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  // PLEASE DO NOT DELETE
  suites: {
 
  },
  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!

  capabilities: {
    'browserName': 'chrome',
    'maxInstances': 1,
    'chromeOptions': {
      w3c: false,
      args: [
        "--disable-gpu",
        '--start-maximized',
      ]
    },
  },
  directConnect: true,
  framework: 'jasmine',

  SELENIUM_PROMISE_MANAGER: false,

  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 600000,
    print: function () {

    }
  },
  onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json')
    });

    jasmine.getEnv().addReporter(new HtmlReporter({
      baseDirectory: './apps/livecount-e2e/reports',
      displayStacktrace: 'all'

    }).getJasmine2Reporter());
  },

  params: {
    url: 'https://dev-hcui.trimbleplatform.ninja'
  },

};
