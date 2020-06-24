import { browser } from 'protractor/built';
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

let json = require('../test-data/logonTestData.json');

export var _allEstimatesPage: AllEstimatesPage = new AllEstimatesPage();
export var _closeoutHelper: CloseoutHelper = new CloseoutHelper();
export var _estimateHelper: EstimateHelper = new EstimateHelper();
export var _headerPage: HeaderPage = new HeaderPage();
export var _logonPage: LogonPage = new LogonPage();
export var _logonHelper: LogonHelper = new LogonHelper();
export var _menuPage: MenuPage = new MenuPage();
export var _systemsHelper: SystemsHelper = new SystemsHelper();
export var _systemsPicklistPage: SystemsPicklistPage = new SystemsPicklistPage();
export var _uploadDrawingsHelper: UploadDrawingsHelper = new UploadDrawingsHelper();
export var _uploadDrawingsPage: UploadDrawingsPage = new UploadDrawingsPage();

export class HCUI_NavigationHelperUtil {

    public async navigateToLogonPage(): Promise<any> {        

        await _logonPage.getPage(await browser.baseUrl);

    };    

    public async navigateToAllEstimatesPage(): Promise<any> {

        await this.navigateToLogonPage();

        await _logonHelper.logon(await json.HCUI_validLogon.HCUI_emailAddress, await json.HCUI_validLogon.HCUI_password);

        await _allEstimatesPage.clickAcceptCookieForTermsOfService();
        
    };
    
    public async navigateToCreateEstimate(): Promise<any> {        
        
        await this.navigateToAllEstimatesPage();

        await _estimateHelper.createEstimate();
        
    };

    public async navigateToUploadDrawing(): Promise<any> {        

        await this.navigateToCreateEstimate();
                   
        await _uploadDrawingsHelper.uploadSingleFileDrawingName();

    };

    public async navigateToAddSystem(): Promise<any> {        

        await this.navigateToUploadDrawing();

        await _systemsHelper.addSystem();

    };

    public async navigateToLogout(): Promise<any> {

        await _headerPage.clickUserSettings();

        await _headerPage.clickSignOutButton();

        await _headerPage.clickSignOutPopupButton();

    };

    public async navigateToCloseoutAfterCreatingEstimate(): Promise<any> {

        await this.navigateToCreateEstimate();

        await _menuPage.clickCloseoutLink();

    };

    public async navigateToSummaryAfterCreatingTakeoff(): Promise<any> {

        await this.navigateToAddSystem();

        await _closeoutHelper.helperMethodToCreateTakeoff();

    };

    public async navigateToCloseoutAfterGettingToTakeoffPage(): Promise<any> {
        
        await this.navigateToAddSystem();

        await _systemsPicklistPage.clickNextBeginTakeoffButton();

        await _headerPage.clickMenuOnTakeoffScreenButton();

        await _headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

    };

    public async navigatToSystemWithoutDrawing(): Promise<any> {

        await this.navigateToCreateEstimate();

        await _uploadDrawingsPage.clickContinueWithoutDrawingsLink();

    };    

}; // end HCUI_NavigationHelperUtil