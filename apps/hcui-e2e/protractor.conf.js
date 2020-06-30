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

let baseTestUrl;
switch (process.env.TEST_ENV) {
  case 'STG':
    baseTestUrl = process.env.STG_BASE_URL;
    break;
  case 'DEV':
    baseTestUrl = process.env.DEV_BASE_URL;
    break;
  default:
    baseTestUrl = process.env.QA_BASE_URL;
    break;
}

exports.config = {
  allScriptsTimeout: 90000,
  specs: [
  ],

  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  // PLEASE DO NOT DELETE
  suites: {
    Common: './src/**/common/specs/*.e2e-spec.ts',
    Closeout: './src/**/closeout/specs/*.e2e-spec.ts',
    Drawings: './src/**/drawings/specs/*.e2e-spec.ts',
    Estimates: './src/**/estimates/specs/*.e2e-spec.ts',
    EstimateSetup: './src/**/estimate-setup/specs/*.e2e-spec.ts',
    GroupedPricedItems: './src/**/pricedItems/specs/grouped-priced-items-tests/*.e2e-spec.ts',
    ItemManager: './specs/item-manager/**/*.e2e-spec.ts',
    MCAA: './src/**/authenticate/specs/*.e2e-spec.ts',
    PhysicalDrawings: './src/**/physical-drawings-tests/*.e2e-spec.ts',
    ScheduleItems: './src/**/estimate-setup/schedule-items/specs/*.e2e-spec.ts',
    Systems: './src/**/systems/specs/*.e2e-spec.ts',
    UnGroupedPricedItems: './src/**/pricedItems/specs/ungrouped-priced-items-tests/*.e2e-spec.ts'
  },
  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!

  capabilities: {
    'browserName': 'chrome',
    //'shardTestFiles': true,
    'maxInstances': 1,
    'chromeOptions': {
      w3c: false,
      args: [
        "--disable-gpu",
        '--start-maximized',
        'lang=' + process.env.E2E_BROWSER_LOCALE,
        //'--headless'
      ]
    },
  },
  directConnect: true,
  baseUrl: baseTestUrl,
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
      customerName1: process.env.E2E_USER_CUSTOMER_NAME1,
      browserLocale:process.env.E2E_BROWSER_LOCALE,
      currencyLocale: process.env.E2E_CURRENCY_LOCALE,
      region: process.env.E2E_COMPANY_REGION,
      currency: process.env.E2E_CURRENCY
    },
    regionLogin: {
      email: process.env.E2E_REGION_EMAIL,
      password: process.env.E2E_REGION_PASSWORD,
      customerName: process.env.E2E_REGION_CUSTOMER_NAME
    },
    seedLogin: {
      username: process.env.E2E_SEED_USER_NAME,
      password: process.env.E2E_SEED_USER_PWD,
      customerId: process.env.E2E_SEED_USER_CUSTOMER_ID
    }
  },
};