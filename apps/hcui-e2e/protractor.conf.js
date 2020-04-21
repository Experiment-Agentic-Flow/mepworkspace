// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

let HtmlReporter = require('protractor-beautiful-reporter');
const { SpecReporter } = require('jasmine-spec-reporter');
var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');

// load params defined in .env file into environment variables for a local environment. 
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env' });
if (result.error) {
  throw result.error
}


exports.config = {
  allScriptsTimeout: 60000,
  specs: [
  ],

  suites: {
    Estimates: './src/**/estimates/specs/*.e2e-spec.ts',
    // UnGroupedPricedItems: './src/**/pricedItems/specs/ungrouped-priced-items-tests/*.e2e-spec.ts',
    // GroupedPricedItems: './src/**/pricedItems/specs/grouped-priced-items-tests/*.e2e-spec.ts',
    Common: './src/**/common/specs/*.e2e-spec.ts',
    MCAA: './src/**/authenticate/specs/*.e2e-spec.ts',
    Drawings: './src/**/drawings/specs/**/*.e2e-spec.ts',
    Systems: './src/**/systems/specs/*.e2e-spec.ts',
    Closeout: './src/**/closeout/specs/*.e2e-spec.ts',
    UKLogin : './hceu/login/specs/spec*.e2e-spec.ts',
    CurrencyLocalisation : './hceu/estimate-currency/specs/spec*.e2e-spec.ts',
    StringLocalisation : './hceu/string-localisation/specs/spec*.e2e-spec.ts',
    EstimateId : './hceu/estimate-id/specs/estimate-id.e2e-spec.ts',
    EstimateStatus : './hceu/estimate-status/specs/estimate-status.e2e-spec.ts',
    Summary : './hceu/summary/specs/spec*.e2e-spec.ts',
    Search:'./hceu/search/specs/*.e2e-spec.ts'
  },

  capabilities: {
    'browserName': 'chrome',
    //'shardTestFiles': true,
    'maxInstances': 1,
    'chromeOptions': {
      w3c: false,
      args: [
        "--disable-gpu",
        '--start-maximized',
        'lang=' + process.env.E2E_BROWSER_LOCALE
        //'--headless'
      ]
    },
  },
  directConnect: true,
  baseUrl: process.env.E2E_BASE_URL,
  framework: 'jasmine',

  SELENIUM_PROMISE_MANAGER: false,
  //SELENIUM_PROMISE_MANAGER: true,

  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 2500000,
    print: function () {

    }
  },
  onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json')
    });

    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));

    jasmine.getEnv().addReporter(new HtmlReporter({
      baseDirectory: './apps/hcui-e2e/reports',
      displayStacktrace: 'all'

    }).getJasmine2Reporter());
  },
  params: {
    login: {
      username: process.env.E2E_USER_NAME,
      password: process.env.E2E_USER_PWD,
      customerId: process.env.E2E_USER_CUSTOMER_ID,
      customerName: process.env.E2E_USER_CUSTOMER_NAME,
      customerName1: process.env.E2E_USER_CUSTOMER_NAME1
    },
    seedLogin: {
      username: process.env.E2E_SEED_USER_NAME,
      password: process.env.E2E_SEED_USER_PWD,
      customerId: process.env.E2E_SEED_USER_CUSTOMER_ID
    }
  },
};