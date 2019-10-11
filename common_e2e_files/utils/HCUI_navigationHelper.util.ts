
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

    

    public async navigateToLogonPage(): Promise<any> {
        
        // Create instance of LogonPage page object
        const logonPage = new LogonPage();

        let url =  await browser.baseUrl;
        await logonPage.getPage(url);

    };    

    public async navigateToAllEstimatesPage(): Promise<any> {

        await this.navigateToLogonPage();

        // get the data from the json file
        let json = await require('../test-data/logonTestData.json');
            
        // read the data from json file
        let usr = await json.HCUI_validLogon.HCUI_emailAddress;
        let pwd = await json.HCUI_validLogon.HCUI_password;

        // Create instance of LogonPage page object
        const logonHelper = new LogonHelper();
        const allEstimatesPage = new AllEstimatesPage();

        // Logon as a valid user
        await logonHelper.logon(usr, pwd);
        await browser.sleep(5000);

        await allEstimatesPage.clickAcceptCookieForTermsOfService();
        await browser.sleep(5000);
        
    };

    
    public async navigateToCreateEstimate(): Promise<any> {

        const estimateHelper = new EstimateHelper();
        
        await this.navigateToAllEstimatesPage();
        await browser.sleep(5000);

        await estimateHelper.createEstimate();
        await browser.sleep(10000);
        
    };

    public async navigateToUploadDrawing(): Promise<any> {

        const uploadDrawingsHelper = new UploadDrawingsHelper();

        await this.navigateToCreateEstimate();
        await browser.sleep(5000);
                   
        await uploadDrawingsHelper.uploadSingleFileDrawingName();
        await browser.sleep(5000);

    };

    public async navigateToAddSystem(): Promise<any> {

        const systemsHelper = new SystemsHelper();

        await this.navigateToUploadDrawing();
        await browser.sleep(5000);

        await systemsHelper.addSystem();
        await browser.sleep(5000);

    };

    public async navigateToLogout(): Promise<any> {

        const headerPage = new HeaderPage();

        await headerPage.clickUserSettings();
        await browser.sleep(5000);

        await headerPage.clickSignOutButton();
        await browser.sleep(5000);

        await headerPage.clickSignOutPopupButton();
        await browser.sleep(5000);

    };

    public async navigateToCloseoutAfterCreatingEstimate(): Promise<any> {

        const menuPage = new MenuPage();

        await this.navigateToCreateEstimate();
        await browser.sleep(10000);

        await menuPage.clickCloseoutLink();
        await browser.sleep(10000);

    };

    public async navigateToSummaryAfterCreatingTakeoff(): Promise<any> {

        const closeoutHelper = new CloseoutHelper();

        await this.navigateToAddSystem();
        await browser.sleep(5000);

        await closeoutHelper.helperMethodToCreateTakeoff();
        await browser.sleep(5000);

    };

    public async navigateToCloseoutAfterGettingToTakeoffPage(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();
        const headerPage = new HeaderPage();

        await this.navigateToAddSystem();
        await browser.sleep(5000);

        await systemsPicklistPage.clickNextBeginTakeoffButton();
        await browser.sleep(5000);

        await headerPage.clickMenuOnTakeoffScreenButton();
        await browser.sleep(5000);

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
        await browser.sleep(5000);

    };

    public async navigatToSystemWithoutDrawing(): Promise<any> {

        const uploadDrawingsPage = new UploadDrawingsPage();

        await this.navigateToCreateEstimate();
        await browser.sleep(5000);

        await uploadDrawingsPage.clickContinueWithoutDrawingsLink();
        await browser.sleep(5000);

    };
    

}; // end HCUI_NavigationHelperUtil