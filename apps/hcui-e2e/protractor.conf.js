// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

let HtmlReporter = require('protractor-beautiful-reporter');
var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
const { SpecReporter } = require('jasmine-spec-reporter');

var jasmineReporters = require('jasmine-reporters');
var htmlReport = require('protractor-html-reporter-2');
var fs = require('fs-extra');

// load params defined in .env file into environment variables for a local environment. 
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env' });
if (result.error) {
  throw result.error
}

let baseTestUrl, baseWSUrl;
switch (process.env.TEST_ENV) {
  case 'STG':
    baseTestUrl = process.env.STG_BASE_URL;
    baseWSUrl = process.env.STG_WS_URL;
    break;
  case 'DEV':
    baseTestUrl = process.env.DEV_BASE_URL;
    baseWSUrl = process.env.DEV_WS_URL;
    break;
  case 'LOCAL':
    baseTestUrl = process.env.LOCAL_BASE_URL;
    baseWSUrl = process.env.DEV_WS_URL;
    break;
  default:
    baseTestUrl = process.env.QA_BASE_URL;
    baseWSUrl = process.env.DEV_WS_URL;
    break;
}

exports.config = {
  allScriptsTimeout: 90000,
  specs: [],

  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  // PLEASE DO NOT DELETE
  suites: {
    //V1 estimates
    Common: './src/**/common/specs/*.e2e-spec.ts',
    ContentSearch: './src/**/takeoff-ticksheet/content-search/specs/*.e2e-spec.ts',
    CloseoutFinalPricingMaterial: './src/**/material-specs/*.e2e-spec.ts',
    CloseoutFinalPricingGeneralExpenses: './src/**/general-expenses-specs/*.e2e-spec.ts',
    CloseoutFinalPricingSubContractor: './src/**/sub-contractors-specs/*.e2e-spec.ts',
    CloseoutFinalPricingRentalEquipment: './src/**/rental-equipment-specs/*.e2e-spec.ts',
    CloseoutGeneralExpenses: './src/**/closeout/general-expenses/specs/*.e2e-spec.ts',
    CloseoutLaborDirectLaborAverageCrewRate: './src/**/closeout/**/average-crew-rate/specs/*.e2e-spec.ts',
    CloseoutLaborDirectLaborCalculatedCrewRate: './src/**/closeout/**/calculated-crew-rate/specs/*.e2e-spec.ts',
    CloseoutLaborIndirectLabor: './src/**/closeout/labor/indirect-labor/specs/*.e2e-spec.ts',
    CloseoutRentalEquipment: './src/**/closeout/rental-equipment/specs/*.e2e-spec.ts',
    CloseoutSubContractors: './src/**/closeout/sub-contractors/specs/*.e2e-spec.ts',
    Drawings: './src/**/drawings/specs/*.e2e-spec.ts',
    Estimates: './src/**/estimates/specs/*.e2e-spec.ts',
    GroupedPricedItems: './src/**/pricedItems/specs/grouped-priced-items-tests/*.e2e-spec.ts',
    MCAA: './src/**/authenticate/specs/*.e2e-spec.ts',
    PhysicalDrawings: './src/**/physical-drawings-tests/*.e2e-spec.ts',
    Systems: './src/**/systems/specs/*.e2e-spec.ts',
    UnGroupedPricedItems: './src/**/pricedItems/specs/ungrouped-priced-items-tests/*.e2e-spec.ts',
    //Contacts: './src/**/contacts/specs/*.e2e-spec.ts',
    //ItemManager: './specs/item-manager/**/*.e2e-spec.ts',
    //Schedule Items behind FF for all the regions
    //EstimateSetup: './src/**/estimate-setup/specs/*.e2e-spec.ts',
    //ScheduleItems: './src/**/estimate-setup/schedule-items/specs/*.e2e-spec.ts',

    //V2 estimates
    Summary: './specs/**/summary/*.e2e-spec.ts',
    Assemblies: './specs/**/assemblies/*.e2e-spec.ts',
    CustomItem:'./specs/estimates/takeoff/custom-item/custom*.e2e-spec.ts',
    FullscreenSearch:'./specs/estimates/takeoff/search/full*.e2e-spec.ts',
    AuditTrail: './specs/estimates/takeoff/audit-trail/audit*.e2e-spec.ts',
    WorkBreakdownStructure: './specs/estimates/takeoff/work-breakdown/work*.e2e-spec.ts',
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
        'lang=' + process.env.E2E_BROWSER_LOCALE,
      ],
      excludeSwitches: ['enable-logging'],
    },
  },
  directConnect: true,
  baseUrl: baseTestUrl,
  framework: 'jasmine',

  SELENIUM_PROMISE_MANAGER: false,

  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 300000,
    print: function () {

    }
  },
  onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json')
    });

    jasmine.getEnv().addReporter(new jasmineReporters.JUnitXmlReporter({
      consolidateAll: true,
      savePath: process.env.E2E_REPORTS_PATH,
      filePrefix: 'xmlresults',
      testBrowser: 'Chrome',
      platform: 'Windows',
      environment: 'DEV',
    }))

    fs.emptyDir(process.env.E2E_REPORTS_PATH + '/screenshots/', function (err) {
      console.log(err);
    });

    jasmine.getEnv().addReporter({
      specDone: function (result) {
        if (result.status == 'failed') {
          browser.getCapabilities().then(function (caps) {
            var browserName = caps.get('browserName');

            browser.takeScreenshot().then(function (png) {
              var stream = fs.createWriteStream(process.env.E2E_REPORTS_PATH + '/screenshots/' + browserName + '-' + result.fullName + '.png');
              stream.write(new Buffer(png, 'base64'));
              stream.end();
            });
          });
        }
      }
    });

    jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));

    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));

    jasmine.getEnv().addReporter(new HtmlReporter({
      baseDirectory: './apps/hcui-e2e/reports',
      displayStacktrace: 'all'

    }).getJasmine2Reporter());
  },

  onComplete: function () {
    var browserName, browserVersion;
    var capsPromise = browser.getCapabilities();

    capsPromise.then(function (caps) {
      browserName = caps.get('browserName');
      browserVersion = caps.get('version');
      platform = caps.get('platform');

      testConfig = {
        reportTitle: process.env.E2E_COMPANY_REGION+' Test Execution Report',
        outputPath: process.env.E2E_REPORTS_PATH,
        outputFilename: 'ProtractorTestReport',
        screenshotPath: './screenshots',
        testBrowser: browserName,
        browserVersion: browserVersion,
        modifiedSuiteName: false,
        screenshotsOnlyOnFailure: false,
        testPlatform: platform
      };
      new htmlReport().from(process.env.E2E_REPORTS_PATH + '/xmlresults.xml', testConfig);
    });
  },

  params: {
    login: {
      username: process.env.E2E_USER_NAME,
      password: process.env.E2E_USER_PWD,
      customerId: process.env.E2E_USER_CUSTOMER_ID,
      customerName: process.env.E2E_USER_CUSTOMER_NAME,
      customerName1: process.env.E2E_USER_CUSTOMER_NAME1,
      browserLocale: process.env.E2E_BROWSER_LOCALE,
      currencyLocale: process.env.E2E_CURRENCY_LOCALE,
      region: process.env.E2E_COMPANY_REGION,
      currency: process.env.E2E_CURRENCY,
      industry: process.env.E2E_INDUSTRY,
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
    },
    baseWSUrl: baseWSUrl,
  },
};