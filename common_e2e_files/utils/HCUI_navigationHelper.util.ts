
import * as console from 'console';
import { browser, by, element } from 'protractor/built';
import { LogonPage } from '../pages/authenticate/logon.page';
import { LogonHelper } from '../../Apps/hcui-e2e/specHelperFiles/logon.helper';
import { MenuPage } from '../pages/ui-common/menu.page';
import { UploadDrawingsHelper } from '../../apps/hcui-e2e/specHelperFiles/uploadDrawings.helper';
import { EstimateHelper } from '../../Apps/hcui-e2e/specHelperFiles/estimate.helper';
import { SystemsHelper } from '../../Apps/hcui-e2e/specHelperFiles/systems.helper';
import { HeaderPage } from '../pages/ui-common/header.page';
import { AllEstimatesPage } from '../pages/estimates/allEstimates.page';
import { CloseoutHelper } from '../../Apps/hcui-e2e/specHelperFiles/closeout.helper';
import { SystemsPicklistPage } from '../../common_e2e_files/pages/picklists/systems-picklist.page';
import { UploadDrawingsPage } from '../pages/drawings/upload-drawings.page';




export class HCUI_NavigationHelperUtil {

    

    public navigateToLogonPage(): any {
        
        // Create instance of LogonPage page object
        let logonPage = new LogonPage();

        // Navigate to correct Stage URL: https://stg-hcui.trimbleplatform.ninja/login

        //let url = browser.params.HCUI_url;
        //logonPage.getPage(url);

        //let url =  process.env.E2E_BASE_URL;
        let url =  browser.baseUrl;
        logonPage.getPage(url);

    };    

    public navigateToAllEstimatesPage(): any {

        this.navigateToLogonPage();

        // get the data from the json file
        let json = require('../test-data/logonTestData.json');
            
        // read the data from json file
        let usr = json.HCUI_validLogon.HCUI_emailAddress;
        let pwd = json.HCUI_validLogon.HCUI_password;

        // Create instance of LogonPage page object
        let logonHelper = new LogonHelper();
        let allEstimatesPage = new AllEstimatesPage();

        // Logon as a valid user
        logonHelper.logon(usr, pwd);

        browser.ignoreSynchronization = false;

        allEstimatesPage.clickAcceptCookieForTermsOfService();

    };

    
    public navigateToCreateEstimate(): any {

        let estimateHelper = new EstimateHelper();
        
        this.navigateToAllEstimatesPage();

        estimateHelper.createEstimate();

    };

    public navigateToUploadDrawing(): any {

        this.navigateToCreateEstimate();

        let uploadDrawingsHelper = new UploadDrawingsHelper();
                   
        uploadDrawingsHelper.uploadSingleFileDrawingName();

    };

    public navigateToAddSystem(): any {

        let systemsHelper = new SystemsHelper();

        this.navigateToUploadDrawing();

        systemsHelper.addSystem();

    };

    public navigateToLogout(): any {

        let headerPage = new HeaderPage();

        headerPage.clickUserSettings();

        headerPage.clickSignOutButton();

        headerPage.clickSignOutPopupButton();

    };

    public navigateToCloseoutAfterCreatingEstimate(): any {

        let menuPage = new MenuPage();

        this.navigateToCreateEstimate();

        menuPage.clickCloseoutLink();

    };

    public navigateToSummaryAfterCreatingTakeoff(): any {

        let closeoutHelper = new CloseoutHelper();

        this.navigateToAddSystem();

        closeoutHelper.helperMethodToCreateTakeoff();

    };

    public navigateToCloseoutAfterGettingToTakeoffPage(): any {

        let systemsPicklistPage = new SystemsPicklistPage();
        let headerPage = new HeaderPage();

        this.navigateToAddSystem();

        systemsPicklistPage.clickNextBeginTakeoffButton();

        headerPage.clickMenuOnTakeoffScreenButton();

        headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

    };

    public navigatToSystemWithoutDrawing(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();

        this.navigateToCreateEstimate();

        uploadDrawingsPage.clickContinueWithoutDrawingsLink();

    };
    

}; // end HCUI_NavigationHelperUtil