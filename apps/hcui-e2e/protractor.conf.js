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
  //specs: [
      //'./src/**/*.e2e-spec.ts',
      //'./src/**/material-total-and-apply-discount-multiplier-test.e2e-spec.ts',
      //'./src/**/labor-total-tests.e2e-spec.ts',
      //'./src/**/material-total-tests.e2e-spec.ts',
      //'./src/**/priced-items-search-tests.e2e-spec.ts',
      //'./src/**/edited-cell-value-color-tests.e2e-spec.ts',
      // './src/**/apply-discount-multiplier-on-grouped-data-calculation-tests.e2e-spec.ts',
      // './src/**/apply-discount-multiplier-button-UI-tests.e2e-spec.ts',
      // './src/**/apply-discount-multiplier-pop-up-UI-tests.e2e-spec.ts',
      // './src/**/apply-discount-multiplier-calculation-tests.e2e-spec.ts',
      // './src/**/priced-items-grouping-by-columns-tests.e2e-spec.ts',
      //  './src/**/priced-items-ungrouping-tests.e2e-spec.ts',
      // './src/**/priced-items-multi-level-grouping-by-columns-tests.e2e-spec.ts',
      //  './src/**/priced-items-export-tests.e2e-spec.ts',
      //  './src/**/quoted-items-grid-ui-tests.e2e-spec.ts',
      //  './src/**/priced-items-discount-multiplier-column-tests.e2e-spec.ts',
      //  './src/**/priced-items-net-price-column-tests.e2e-spec.ts',
      // './src/**/priced-items-grid-tests.e2e-spec.ts',
      // './src/**/discount-multiplier-change-net-price-and-total-price-calculation-tests.ts',
      //  './src/**/net-price-change-discount-multiplier-and-total-price-calculation-tests.ts',
      //  './src/**/priced-items-labor-column-tests.e2e-spec.ts',
      //'./src/**/blank-drawing-name-tests.e2e-spec.ts'
      //'./src/**/priced-items-page-footer-tests.e2e-spec.ts',
      //  './src/**/apply-discount-multiplier-on-grouped-data-calculation-tests.e2e-spec.ts',
      //  './src/**/apply-discount-multiplier-button-UI-tests.e2e-spec.ts',
      //  './src/**/apply-discount-multiplier-pop-up-UI-tests.e2e-spec.ts',
      //  './src/**/apply-discount-multiplier-calculation-tests.e2e-spec.ts',
      //  './src/**/priced-items-grouping-by-columns-tests.e2e-spec.ts',
      //   './src/**/priced-items-ungrouping-tests.e2e-spec.ts',
      //  './src/**/priced-items-multi-level-grouping-by-columns-tests.e2e-spec.ts',
      //   './src/**/priced-items-export-tests.e2e-spec.ts',
      //   './src/**/quoted-items-grid-ui-tests.e2e-spec.ts',
      //   './src/**/priced-items-discount-multiplier-column-tests.e2e-spec.ts',
      //   './src/**/priced-items-net-price-column-tests.e2e-spec.ts',
      //  './src/**/priced-items-grid-tests.e2e-spec.ts',
      //  './src/**/discount-multiplier-change-net-price-and-total-price-calculation-tests.ts',
      //   './src/**/net-price-change-discount-multiplier-and-total-price-calculation-tests.ts',
      //   './src/**/priced-items-labor-column-tests.e2e-spec.ts',
      // //'./src/**/blank-drawing-name-tests.e2e-spec.ts'
      //'./src/**/tile-thumbnail-tests.e2e-spec.ts'
      //'./src/**/reorder-multi-page-drawings-tests.e2e-spec.ts'
      //'./src/**/reorder-drawings-tests.e2e-spec.ts',
      //'./src/**/busy-indicator-tests.e2e-spec.ts',
      //'./src/**/filtering-estimates-tests.e2e-spec.ts'
      //'./src/**/redirect-to-takeoff-estimates-navigation-drawing-conversion-in-progress.e2e-spec.ts',
      //'./src/**/redirect-to-takeoff-opening-estimates-basic-tests.e2e-spec.ts',
      //'./src/**/redirect-to-takeoff-refreshing-drawing-page-drawing-conversion-in-progress-test.e2e-spec.ts',
      //'./src/**/upload-multi-page-file-tests.e2e-spec.ts',
      //'./src/**/redirect-to-takeoff-refreshing-drawing-page-with-uploaded-drawing-test.e2e-spec.ts',
      //'./src/**/refreshing-drawing-page-test.e2e-spec.ts',
      //'./src/**/refreshing-drawing-page-when-drawing-conversion-in-progress-test.e2e-spec.ts'
      //'./src/**/secondary-navigation.e2e-spec.ts'
      //'./src/**/drawing-conversion-test-refreshing-the-page.e2e-spec.ts',
      //'./src/**/drawing-conversion-test-navigating-between-the-estimates.e2e-spec.ts',
      //'./src/**/drawing-conversion-test-refreshing-the-page.e2e-spec.ts'
      //'./src/**/upload-multiple-files-tests.e2e-spec.ts',
      //'./src/**/next-select-systems.e2e-spec.ts',
      //'./src/**/blank-drawing-name-tests.e2e-spec.ts',
      //'./src/**/preview-image-tests.e2e-spec.ts',
      //'./src/**/navigation-header-estimate-name.e2e-spec.ts',
      //'./src/**/delete-drawings-tests.e2e-spec.ts',
      //'./src/**/delete-multiple-drawings-tests.e2e-spec.ts',
      //'./src/**/upload-multi-page-file-tests.e2e-spec.ts',
      //'./src/**/upload-single-file-tests.e2e-spec.ts',
      //'./src/**/edit-drawing-tests.e2e-spec.ts',
      //'./src/**/preview-multi-page-file-tests.e2e-spec.ts',
  //],

  suites: {
    Drawings :  './src/**/drawings/specs/*.e2e-spec.ts',
    PricedItems: './src/**/pricedItems/specs/*.e2e-spec.ts',
    QuotedItems : './src/**/quotedItems/specs/*.e2e-spec.ts',
    Estimates : './src/**/estimates/specs/*.e2e-spec.ts',
    Common : './src/**/common/specs/*.e2e-spec.ts',
    Test : './src/**/pricedItems/specs/test.e2e-spec.ts',
  },
  capabilities: {
    'browserName': 'chrome',
     chromeOptions: {
      args: [
        "--disable-gpu", 
        "--window-size=1920,1084", "--headless"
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
    print: function() {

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