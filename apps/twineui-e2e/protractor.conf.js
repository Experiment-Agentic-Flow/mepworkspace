"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
//let SpecReporter = require('jasmine-spec-reporter').SpecReporter;
//let Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
let HtmlReporter = require('protractor-beautiful-reporter');
let path = require('path');
exports.config = {
    seleniumAddress: 'http://localhost:4444/wd/hub',
    edgeDriver: "C:/Users/Prajan/Desktop/Edge/mepworkspace/node_modules/protractor/node_modules/webdriver-manager/selenium/MicrosoftWebDriver.exe",
    getPageTimeout: 90000,
    //baseUrl: 'https://dev-twine.trimbleplatform.ninja/',
    directConnect: true,
    params: {
        username: 'poovinraj_rajan@trimble.com',
        password: 'Welcome@123',
        // baseUrl:  'http://localhost:4200/'
        baseUrl: 'https://dev-twine.trimbleplatform.ninja/'
        // baseUrl: 'https://stg-twine.trimbleplatform.ninja/'
    },
    capabilities: {
        'browserName': 'chrome',
        'shardTestFiles': true,
        'maxInstances': 1,
        'goog:chromeOptions': {
          w3c: false,
          //w3c: true,
          args: [
            "--disable-gpu",
            '--start-maximized'
            //'--headless'
          ]
        },
    },    
    framework: 'jasmine',
    specs: [

/**************** Mono Repo Converted Modules ************************/
        
        // './src/**/CostTypesTableSpec.ts',
        //  './src/**/SystemLevelTableSpec.ts'
        //'./src/**/CostLibraryCreationWizardSpec.ts',        
        // './src/**/CostLibrarySectionSpec.ts',
        // './src/**/WBSCreationWizardSpec.ts',        
        //'./src/**/WBSLandingPageSpec.ts',
        // './sampleScripts/**/spec1-create-cost-library-test.e2e-spec.ts',
        // './sampleScripts/libraries/specs/spec1-create-cost-library-test.e2e-spec.ts',
        './sampleSpecs/wbsTable/specs/spec1-verify-wbs-items-ux-test.e2e-spec.ts'


/*****************Yet To Be Converted To Mono Repo*******************/

        // './src/**/DashboardSpec.ts',
        // './src/**/ProjectInventorySpec.ts'
        // './src/**/EstimateLayoutSpec.ts'
        // './src/**/CreateNewEstimateSpec.ts'
        // './src/**/LeftNavigationPanelSpec.ts'
        // './src/**/CreateNewProjectSpec.ts'
        // './src/**/AdminDashboardSpec.ts',
        // './src/**/UsersSpec.ts',
    ],

    suites: {
        testSuiteTwineUI: './sampleScripts/**/spec1-create-cost-library-test.e2e-spec.ts',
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
        browser.manage().window().maximize();
        browser.manage().timeouts().implicitlyWait(20000);
        /*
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
        */
        jasmine.getEnv().addReporter(new HtmlReporter( {
            baseDirectory: './apps/twineui-e2e/reports',
            displayStacktrace: 'all'      
        }).getJasmine2Reporter());
    }
};
