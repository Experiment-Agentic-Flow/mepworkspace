// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const { SpecReporter } = require('jasmine-spec-reporter');
var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');

// load params defined in .env file into environment variables for a local environment. All other environments (dev, stg, prod) will define these variables during the build.
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env', debug: true });
if (result.error) {
  throw result.error
}

exports.config = {
  allScriptsTimeout: 60000,
  specs: [
<<<<<<< HEAD
  //'./src/**/missing-labor-warning-tests.e2e-spec.ts',
  './src/**/missing-net-price-warning-tests.e2e-spec.ts'
=======
     './src/**/spec5-discount-multiplier-column-tests.e2e-spec.ts',
     './src/**/spec3-net-price-column-tests.e2e-spec.ts'
>>>>>>> 3a83bda83ae020a956f277d8935d4780c115fda5
  ],
  suites: {
    //Drawings: './src/**/drawings/specs/*.e2e-spec.ts',
    //PricedItems: './src/**/pricedItems/specs/*.e2e-spec.ts',
    UngroupedPricedItems: './src/**/pricedItems/specs/ungrouped-priced-items-tests/*.e2e-spec.ts',
   //QuotedItems: './src/**/quotedItems/specs/*.e2e-spec.ts',
   //Estimates: './src/**/estimates/specs/*.e2e-spec.ts',
   //Common: './src/**/common/specs/*.e2e-spec.ts',
  },
  capabilities: {
    'browserName': 'chrome',
    chromeOptions: {
      args: [
        "--disable-gpu",
        "--window-size=1920,1080",
        //"incognito"
        //"--window-size=1280,1024", "--headless"
      ]
    },
  },
  directConnect: true,
  baseUrl: process.env.E2E_BASE_URL,
  framework: 'jasmine',
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 250000,
    print: function () {

    }
  },
  onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json')
    });
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));
  },
  params: {
    login: {
      username: process.env.E2E_USER_NAME,
      password: process.env.E2E_USER_PWD
    }
  },
};