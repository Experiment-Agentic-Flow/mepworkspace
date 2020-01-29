"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

let SpecReporter = require('jasmine-spec-reporter').SpecReporter;
let Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
let HtmlReporter = require('protractor-beautiful-reporter');
let path = require('path');
exports.config = {
    seleniumAddress: 'http://localhost:4444/wd/hub',
    edgeDriver: "C:/Users/Prajan/Desktop/Edge/mepworkspace/node_modules/protractor/node_modules/webdriver-manager/selenium/MicrosoftWebDriver.exe",
    getPageTimeout: 90000,
    directConnect: true,
    params: {
        username: 'twine@bharath.mxdev.pro',
        password: 'Welcome@123',
        // baseUrl:  'http://localhost:4200/'
        baseUrl: 'https://dev-twine.trimbleplatform.ninja/'
        // baseUrl: 'https://staging.stimating.com/twine/'
    },
    multiCapabilities: [
        {
            'browserName': 'chrome',
            // 'shardTestFiles': true,
            // 'maxInstances': 2,
        },
        // { 'browserName' : 'MicrosoftEdge'},
        // { 'browserName': 'firefox' }
    ],
    framework: 'jasmine',
    specs: [
        // './src/**/specs/spec1-verify-cost-library-creation-ux-test.e2e-spec.ts',
        // './src/**/specs/spec2-name-min-length-test.e2e-spec.ts',
        // './src/**/specs/spec1-verify-wbs-items-ux-test.e2e-spec.ts',
        // './src/**/specs/spec2-either-code-or-description-is-required-test.e2e-spec.ts',
        // './src/**/specs/spec3-code-field-max-length-test.e2e-spec.ts'
        // './src/**/specs/spec1-wbs-creation-wizard-esc-button-test.e2e-spec.ts',
        // './src/**/specs/spec2-wbs-name-default-test.e2e-spec.ts',
        //'./src/**/specs/spec3-blank-wbs-name-test.e2e-spec.ts',
        // './src/**/specs/spec4-wbs-name-min&max-length-test.e2e-spec.ts',
        // './src/**/specs/spec5-wbs-name-allowed-characters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec6-duplicate-WBS-name-validations-test.e2e-spec.ts',
        // './src/**/specs/spec7-plus-spinner-control-validations-test.e2e-spec.ts',
        // './src/**/specs/spec8-minus-spinner-control-validations-test.e2e-spec.ts',
        // './src/**/specs/spec9-spinner-control-text-input-area-validations-test.e2e-spec.ts',
        // './src/**/specs/spec10-default-wbs-level-names-validations-test.e2e-spec.ts',
        // './src/**/specs/spec11-wbs-level-name-min&max-length-test.e2e-spec.ts',
        // './src/**/specs/spec12-wbs-level-name-allowed-characters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec13-wbs-level-name-duplicate-check-test.e2e-spec.ts',
        // './src/**/specs/spec14-wbs-level-name-duplicate-check-numeric-input-test.e2e-spec.ts'
        // './src/**/specs/spec1-verify-breadcrumb-functionality-test.e2e-spec.ts',
        // './src/**/specs/spec2-cursor-focus-on-clicking-addbutton-test.e2e-spec.ts',
        // './src/**/specs/spec3-blank-cost-category-name-test.e2e-spec.ts',
        // './src/**/specs/spec4-user-should-allow-to-enter-valid-cost-category-name-test.e2e-spec.ts',
        // './src/**/specs/spec5-min-length-for-cost-category-name-field-test.e2e-spec.ts',
        // './src/**/specs/spec6-max-length-for-cost-category-name-field-test.e2e-spec.ts',
        // './src/**/specs/spec7-cost-category-name-allowed-characters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec8-duplicate-cost-category-name-validations-test.e2e-spec.ts',
        // './src/**/specs/spec9-cost-type-dropdown-open-close-validation-test.e2e-spec.ts',
        // './src/**/specs/spec10-cost-type-field-validations-test.e2e-spec.ts',
        // './src/**/specs/spec11-cost-category-row-should-save-on-defining-both-the-fields-test.e2e-spec.ts',
         './src/**/specs/spec12-cost-category-date-modified-validations-test.e2e-spec.ts',
         './src/**/specs/spec13-delete-validations-test.e2e-spec.ts'
    ],

    suites: {
        // CostLibraryCreation: './src/**/specs/*.e2e-spec.ts',
        // WBSTable: './src/**/specs/*.e2e-spec.ts',
    },

    jasmineNodeOpts: {
        defaultTimeoutInterval: 90000
    },
    onPrepare: () => {
        require('ts-node').register({
            project: require('path').join(__dirname, './tsconfig.e2e.json')
        });
        let today = new Date(), timeStamp = today.getMonth() + 1 + '-' + today.getDate() + '-' + today.getFullYear() + '-' + today.getHours() + 'h-' + today.getMinutes() + 'm';
        let globals = require('protractor');
        let browser = globals.browser;
        browser.ignoreSynchronization = true;
        // browser.get("http://localhost:4200/");
        browser.get("https://dev-twine.trimbleplatform.ninja/")
        // browser.get("https://staging.stimating.com/twine/");
        jasmine.getEnv().addReporter(new SpecReporter({
            displayFailuresSummary: true,
            displayFailuredSpec: true,
            displaySuiteNumber: true,
            displaySpecDuration: true
        }));
        jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({
            savePath: './reports/',
            screenshotsFolder: 'images',
            cleanDestination: true,
            showSummary: true,
            showQuickLinks: true,
            showConfiguration: true,
            fileNameSuffix: timeStamp,
            takeScreenshots: true,
            takeScreenshotsOnlyOnFailures: false,
            consolidate: false
        }));
        jasmine.getEnv().addReporter(new HtmlReporter({
            preserveDirectory: false,
            baseDirectory: './testreport',
            screenshotsSubfolder: 'images',
            docTitle: 'Twine - Black Panther',
            docName: 'index.html',
            displayStacktrace: 'all'
        }).getJasmine2Reporter());
    }
};