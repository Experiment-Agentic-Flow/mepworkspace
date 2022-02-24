// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

let HtmlReporter = require('protractor-beautiful-reporter');
// var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
// const { SpecReporter } = require('jasmine-spec-reporter');

// var jasmineReporters = require('jasmine-reporters');
// var htmlReport = require('protractor-html-reporter-2');
var fs = require('fs-extra');

// load params defined in .env file into environment variables for a local environment. 
var result = require('dotenv').config({ path: './apps/livecount-e2e/.env' });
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
  allScriptsTimeout: 600000,
  specs: [
      './specs/logon/logon.e2e-spec.ts',
    // './specs/createEstimate/createEstimateEn-UsImperial.e2e-spec.ts', 
    // './specs/drawingUpload/uploadSinglePagePDF.e2e-spec.ts',
    // './specs/canvasAnnotationToolbar/verifyCanvasAnnotationToolbar-enUs.e2e-spec.ts',
    // './specs/lineHighlighter/drawLineHighlighter.e2e-spec.ts',
    // './specs/polygon/drawPolygon.e2e-spec.ts',
    // './specs/rectangularWorkspace/drawRectangularWorkspace.e2e-spec.ts',
    // './specs/polygonWorkspace/drawPolygonWorkspace.e2e-spec.ts',
    // './specs/dimension/drawDimension.e2e-spec.ts',
    // './specs/dimension/deleteDimensionVerifyGreenToaster.e2e-spec.ts',
    // './specs/manualCount/drawManualCount.e2e-spec.ts',
    // './specs/rectangularWorkspace/updateDrawingScaleVerifyQuantityOfAnnotationsInRectangularWorkspace.e2e-spec.ts',
    // './specs/rectangularWorkspace/annotationDrawnInWorkspaceHonorsDetailScale.e2e-spec.ts',
    // './specs/length/drawLengthRun.e2e-spec.ts',
    // './specs/rectangularWorkspace/calibrateRectangularWorkspace.e2e-spec.ts',
    // './specs/copyPaste/copyPasteRectangleAnnotation.e2e-spec.ts',
    // './specs/copyPaste/copyPasteCircleAnnotation.e2e-spec.ts',
    // './specs/polygonWorkspace/calibratePolygonWorkspace.e2e-spec.ts',
    // './specs/freehandHighlighter/drawFreehandHighlighter.e2e-spec.ts',
    // './specs/rectangularWorkspace/lockRectangularWorkspaceVerifyLockRetained.e2e-spec.ts',
    // './specs/polygonWorkspace/lockPolygonWorkspaceVerifyLockRetained.e2e-spec.ts',
    // './specs/copyPaste/copyPastePolygonAnnotation.e2e-spec.ts',
    // './specs/manualCount/addToRunManualCount.e2e-spec.ts',
    // './specs/length/addToRunLength.e2e-spec.ts',
    // './specs/rectangularWorkspace/moveRectangularWorkspaceVerifyMoveRetained.e2e-spec.ts',
    // './specs/polygonWorkspace/movePolygonWorkspaceVerifyMoveRetained.e2e-spec.ts',
    // './specs/manualCount/undoDrawManualCount.e2e-spec.ts',
    // './specs/length/undoDrawLengthRun.e2e-spec.ts',
    // './specs/copyPaste/copyPasteFreehandHighlighter.e2e-spec.ts',
    // './specs/copyPaste/copyPasteNoteAnnotation.e2e-spec.ts',
    // './specs/copyPaste/copyPasteDimensionAnnotation.e2e-spec.ts',
    // './specs/length/deleteLengthVerifyGreenToaster.e2e-spec.ts',
    // './specs/lineHighlighter/deleteLineHighlighterVerifyGreenToaster.e2e-spec.ts',
    // './specs/freehandHighlighter/deleteFreehandHighlighterVerifyGreenToaster.e2e-spec.ts',
    // './specs/manualCount/deleteManualCountVerifyGreenToaster.e2e-spec.ts',
    // './specs/polygon/deletePolygonVerifyGreenToaster.e2e-spec.ts',
    // './specs/polygonWorkspace/deletePolygonWorkspaceVerifyGreenToaster.e2e-spec.ts',
    // './specs/rectangularWorkspace/deleteRectangularWorkspaceVerifyGreenToaster.e2e-spec.ts',
    // './specs/length/drawLengthRunWithPolarModeEnabled.e2e-spec.ts',
    // './specs/copyPaste/copyPastePolygonWorkspaceAnnotation.e2e-spec.ts',
    // './specs/copyPaste/copyPasteRectangularWorkspaceAnnotation.e2e-spec.ts',
    // './specs/userSettings/styles/createStyle.e2e-spec.ts',
    // './specs/copyPaste/copyPasteLineHighlighter.e2e-spec.ts',
    // './specs/length/multipleSelectMoveLengthAnnotation.e2e-spec.ts',
    // './specs/length/multipleSelectDeleteLengthAnnotation.e2e-spec.ts',
    // './specs/annotationSidePanel/selectAnnotationsVerifySidePanel.e2e-spec.ts',
    // './specs/manualCount/multipleSelectMoveCountAnnotation.e2e-spec.ts'
    // './specs/manualCount/multipleSelectDeleteCountAnnotation.e2e-spec.ts'
    // './specs/primaryAutoCount/autoCountNewPrimarySearchVerifyModal.e2e-spec.ts'
    // './specs/length/drawLengthRunWithCustomStyle.e2e-spec.ts'
    // './specs/manualCount/drawManualCountWithCustomStyle.e2e-spec.ts',
    // './specs/polygon/drawPolygonWithCustomStyle.e2e-spec.ts',
    // './specs/lineHighlighter/drawLineHighlighterWithCustomStyle.e2e-spec.ts',
    // './specs/dimension/drawDimensionWithCustomStyle.e2e-spec.ts',
    // './specs/freehandHighlighter/drawFreehandHighlighterWithCustomStyle.e2e-spec.ts',
    // './specs/polygonWorkspace/drawPolygonWorkspaceWithCustomStyle.e2e-spec.ts',
    // './specs/rectangularWorkspace/drawRectangularWorkspaceWithCustomStyle.e2e-spec.ts',
    // './specs/length/drawLengthRunWithAdders.e2e-spec.ts',
    // './specs/copyPaste/copyPasteManualCountAnnotation.e2e-spec.ts',
    // './specs/length/drawLengthRunWithAdders.e2e-spec.ts',
    // './specs/primaryAutoCount/createPrimaryAutoCountOriginalRotationVaryingConfidence.e2e-spec.ts',
    // './specs/primaryAutoCount/createPrimaryAutoCount90RotationVaryingConfidence.e2e-spec.ts',
    // './specs/primaryAutoCount/createPrimaryAutoCountCustomRotationVaryingConfidence.e2e-spec.ts',
    // './specs/stickyNote/drawNote.e2e-spec.ts',
    // './specs/stickyNote/deleteNoteVerifyGreenToaster.e2e-spec.ts',
    // './specs/manualCount/splitUnlinkedManualCount.e2e-spec.ts',
    // './specs/secondaryAutoCount/createSecondaryAutoCount90RotationVaryingConfidence.e2e-spec.ts',
    // './specs/secondaryAutoCount/createSecondaryAutoCountCustomRotationVaryingConfidence.e2e-spec.ts',
    // './specs/secondaryAutoCount/createSecondaryAutoCountOriginalRotationVaryingConfidence.e2e-spec.ts',
    
    // './specs/length/addPointToLengthRun.e2e-spec.ts',
    // './specs/length/mergeTwoUnlinkedLengthAnnotations.e2e-spec.ts',
    // './specs/manualCount/mergeUnlinkedCountAnnotations.e2e-spec.ts',
    // './specs/length/splitUnlinkedLengthAnnotation.e2e-spec.ts',

    //  PERFORMANCE TESTS
    // './performance/drawingUpload/upload50Drawings.e2e-spec.ts',
    // './performance/drawingUpload/upload100Drawings.e2e-spec.ts',
    // './performance/drawingUpload/upload200Drawings.e2e-spec.ts',
    // './performance/canvas/launchCanvas500Annotations.e2e-spec.ts',
    // './performance/canvas/launchCanvas1000Annotations.e2e-spec.ts',
    // './performance/canvas/launchCanvas2500Annotations.e2e-spec.ts',
    // './performance/canvas/launchCanvas5000Annotations.e2e-spec.ts',
    // './performance/autoCount/openPrimaryAutoCountSearch500Results.e2e-spec.ts',
    // './performance/autoCount/openPrimaryAutoCountSearch1000Results.e2e-spec.ts',
    // './performance/autoCount/openPrimaryAutoCountSearch2500Results.e2e-spec.ts',
    // './performance/autoCount/openPrimaryAutoCountSearch5000Results.e2e-spec.ts',
    // './performance/autoCount/closePrimaryAutoCountSearch5000Results.e2e-spec.ts',
    // './performance/autoCount/closePrimaryAutoCountSearch2500Results.e2e-spec.ts',
    // './performance/autoCount/closePrimaryAutoCountSearch1000Results.e2e-spec.ts',
    // './performance/autoCount/closePrimaryAutoCountSearch500Results.e2e-spec.ts',
    // './performance/autoCount/createPrimaryAutoCount80ConfidenceOriginalRotation.e2e-spec.ts',
    // './performance/autoCount/createPrimaryAutoCount60ConfidenceOriginalRotation.e2e-spec.ts',
    // './performance/autoCount/createPrimaryAutoCount40ConfidenceOriginalRotation.e2e-spec.ts',
  ],

  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  // PLEASE DO NOT DELETE
  suites: {

  },
 

  capabilities: {
    'browserName': 'chrome',
    'maxInstances': 1,
    'chromeOptions': {
      w3c: false,
      args: [
        "--disable-gpu",
        '--start-maximized',
        'lang=' + process.env.E2E_BROWSER_LOCALE,
      ]
    },
  },
  directConnect: true,
  baseUrl: baseTestUrl,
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

    // jasmine.getEnv().addReporter(new jasmineReporters.JUnitXmlReporter({
    //   consolidateAll: true,
    //   savePath: process.env.E2E_REPORTS_PATH,
    //   filePrefix: 'xmlresults',
    //   testBrowser: 'Chrome',
    //   platform: 'Windows',
    //   environment: 'DEV',
    // }))

    // fs.emptyDir(process.env.E2E_REPORTS_PATH + '/screenshots/', function (err) {
    //   console.log(err);
    // });

    // jasmine.getEnv().addReporter({
    //   specDone: function (result) {
    //     if (result.status == 'failed') {
    //       browser.getCapabilities().then(function (caps) {
    //         var browserName = caps.get('browserName');

    //         browser.takeScreenshot().then(function (png) {
    //           var stream = fs.createWriteStream(process.env.E2E_REPORTS_PATH + '/screenshots/' + browserName + '-' + result.fullName + '.png');
    //           stream.write(new Buffer(png, 'base64'));
    //           stream.end();
    //         });
    //       });
    //     }
    //   }
    // });

    // jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));

    // jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));

    jasmine.getEnv().addReporter(new HtmlReporter({
      baseDirectory: './apps/livecount-e2e/reports',
      displayStacktrace: 'all'

    }).getJasmine2Reporter());
  },

  // onComplete: function () {
  //   var browserName, browserVersion;
  //   var capsPromise = browser.getCapabilities();

  //   capsPromise.then(function (caps) {
  //     browserName = caps.get('browserName');
  //     browserVersion = caps.get('version');
  //     platform = caps.get('platform');

  //     testConfig = {
  //       reportTitle: 'Protractor Test Execution Report',
  //       outputPath: process.env.E2E_REPORTS_PATH,
  //       outputFilename: 'ProtractorTestReport',
  //       screenshotPath: './screenshots',
  //       testBrowser: browserName,
  //       browserVersion: browserVersion,
  //       modifiedSuiteName: false,
  //       screenshotsOnlyOnFailure: false,
  //       testPlatform: platform
  //     };
  //     new htmlReport().from(process.env.E2E_REPORTS_PATH + '/xmlresults.xml', testConfig);
  //   });
  // },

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