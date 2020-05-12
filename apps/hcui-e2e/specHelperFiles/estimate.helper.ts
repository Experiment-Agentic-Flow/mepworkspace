import { AllEstimatesPage } from '../../../common_e2e_files/pages/estimates/allEstimates.page';
import { CreateEstimatePage } from '../../../common_e2e_files/pages/estimates/createEstimate.page';
import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';
import { MenuPage } from '../../../common_e2e_files/pages/ui-common/menu.page';
 
export var _allEstimatesPage: AllEstimatesPage = new AllEstimatesPage();
export var _createEstimatePage: CreateEstimatePage = new CreateEstimatePage();
export var _headerPage: HeaderPage = new HeaderPage();
export var _menuPage: MenuPage = new MenuPage();

export class EstimateHelper {
    
    constructor (todaysDateTime?: string) {
        EstimateHelper.todaysDateTime = todaysDateTime;
        EstimateHelper.todaysDateTime = new Date().toLocaleString();        
        EstimateHelper.estimateName = EstimateHelper.jobNameUsedForTests + ': ' + EstimateHelper.todaysDateTime;
    };
    
    static estimateName: string;    
    static jobNameUsedForTests = 'Automation Estimate';
    static todaysDateTime: string;
    
    public async createFirstEstimate(): Promise<any> {
        let estimateName = await 'Automation First Estimate : ' + await await new Date().toLocaleString();
        await _createEstimatePage.clickCreateYourFirstEstimatePageButton();        
        await this.helperForCreatingEstimate(estimateName);
    };

    private async helperForCreatingEstimate(estimateName): Promise<any> {        
        await _createEstimatePage.enterNameInEstimateNameTextbox(estimateName);
        await _createEstimatePage.clickUsCustomaryUnitsRadioButton();
        await _createEstimatePage.clickCreateEstimateButtonOnPopup();
    };

    public async createEstimate(): Promise<any> {
        await _createEstimatePage.clickCreateEstimateButton();
        await this.helperForCreatingEstimate(EstimateHelper.estimateName);
    };

    private async sharedStepsForDuplicateDeleteEditEstimate(): Promise<any> {
        await this.createEstimate();
        await _menuPage.clickBackToEstimatesLink();
        await _allEstimatesPage.enterTextInfilterEstimatesTextbox(EstimateHelper.estimateName);        
        await _allEstimatesPage.clickElipsisIcon();
    };

    public async deleteEstimate(): Promise<any> {
        await this.sharedStepsForDuplicateDeleteEditEstimate();
        await _allEstimatesPage.clickDeleteButton();
        await _allEstimatesPage.clickAreYouSureDeleteButton();
    };

    private async filterEstimateAndReturnCount(estimateName): Promise<any> {
        await _allEstimatesPage.enterTextInfilterEstimatesTextbox(estimateName);
        return await _allEstimatesPage.returnCountOfAllDrawingNames();
    };

    public async editEstimate(): Promise<any> {
        await this.sharedStepsForDuplicateDeleteEditEstimate();
        await _allEstimatesPage.clickEditButton();          
        await _createEstimatePage.enterNameInEstimateNameTextbox(EstimateHelper.estimateName + ' Edited Name');
        await _createEstimatePage.clickCreateEstimateButtonOnPopup();
    };

    public async deleteAllAuotmationEstimates(): Promise<any> {
        await _allEstimatesPage.enterTextInfilterEstimatesTextbox('Automation Estimate');
        const allEstimatesNamesFound = await _allEstimatesPage.returnAllDrawingNames();        
        for (let i = 0; i < allEstimatesNamesFound.length; i++) {
            await _allEstimatesPage.clickElipsisIcon();
            await _allEstimatesPage.clickDeleteButton();
            await _allEstimatesPage.clickAreYouSureDeleteButton();
        };
    };

    public async findUserName(): Promise<any> {
        await _headerPage.clickUserSettings();
    };

    public async findCompanyName(): Promise<any> {
        await _headerPage.clickUserSettings();
    };
 
}; // end EstimateHelper