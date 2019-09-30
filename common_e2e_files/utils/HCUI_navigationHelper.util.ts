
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
        //let logonPage = await new LogonPage();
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
        //let logonHelper = await new LogonHelper();
        const logonHelper = new LogonHelper();
        //let allEstimatesPage = await new AllEstimatesPage();
        const allEstimatesPage = new AllEstimatesPage();

        // Logon as a valid user
        await logonHelper.logon(usr, pwd);        

        await allEstimatesPage.clickAcceptCookieForTermsOfService();
        //await browser.sleep(1000);
        //await browser.manage().addCookie({name: 'MEPEula', value: 'yes'});

        //browser.ignoreSynchronization = false;
        //browser.waitForAngularEnabled(true);

    };

    
    public async navigateToCreateEstimate(): Promise<any> {

        //let estimateHelper = await new EstimateHelper();
        const estimateHelper = new EstimateHelper();
        
        await this.navigateToAllEstimatesPage();

        await estimateHelper.createEstimate();
        
    };

    public async navigateToUploadDrawing(): Promise<any> {

        //let uploadDrawingsHelper = await new UploadDrawingsHelper();
        const uploadDrawingsHelper = new UploadDrawingsHelper();

        await this.navigateToCreateEstimate();        
                   
        await uploadDrawingsHelper.uploadSingleFileDrawingName();

    };

    public async navigateToAddSystem(): Promise<any> {

        //let systemsHelper = await new SystemsHelper();
        const systemsHelper = new SystemsHelper();

        await this.navigateToUploadDrawing();

        await systemsHelper.addSystem();

    };

    public async navigateToLogout(): Promise<any> {

        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();

        await headerPage.clickUserSettings();

        await headerPage.clickSignOutButton();

        await headerPage.clickSignOutPopupButton();

    };

    public async navigateToCloseoutAfterCreatingEstimate(): Promise<any> {

        //let menuPage = await new MenuPage();
        const menuPage = new MenuPage();

        await this.navigateToCreateEstimate();
        await browser.sleep(5000);
        await menuPage.clickCloseoutLink();

        await browser.sleep(8000);

    };

    public async navigateToSummaryAfterCreatingTakeoff(): Promise<any> {

        //let closeoutHelper = await new CloseoutHelper();
        const closeoutHelper = new CloseoutHelper();

        await this.navigateToAddSystem();

        await closeoutHelper.helperMethodToCreateTakeoff();

    };

    public async navigateToCloseoutAfterGettingToTakeoffPage(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();
        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();

        await this.navigateToAddSystem();

        await systemsPicklistPage.clickNextBeginTakeoffButton();

        await headerPage.clickMenuOnTakeoffScreenButton();

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

    };

    public async navigatToSystemWithoutDrawing(): Promise<any> {

        //let uploadDrawingsPage = await new UploadDrawingsPage();
        const uploadDrawingsPage = new UploadDrawingsPage();

        await this.navigateToCreateEstimate();

        await uploadDrawingsPage.clickContinueWithoutDrawingsLink();

    };
    

}; // end HCUI_NavigationHelperUtil