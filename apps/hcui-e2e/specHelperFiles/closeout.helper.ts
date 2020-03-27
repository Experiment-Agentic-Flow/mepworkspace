import { browser, by, element, $, $$ } from 'protractor/built'; 
import { MenuPage } from '../../../common_e2e_files/pages/ui-common/menu.page';
import { CloseoutPage } from '../../../common_e2e_files/pages/closeout/closeout.page';
import { CloseoutDirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-direct-labor.page';
import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';
import { SummaryPage } from '../../../common_e2e_files/pages/summary/summary.page';
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
import { TakeoffSideMenuPage } from '../../../common_e2e_files/pages/takeoff/takeoff-side-menu.page';
import { AnnotationHelper } from '../../../common_e2e_files/utils/annotationHelper.util';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';
import { TicksheetPage } from '../../../common_e2e_files/pages/ticksheet/ticksheet.page';
import { CloseoutIndirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-indirect-labor.page';
import { CloseoutBreakdownFactoringPage } from '../../../common_e2e_files/pages/closeout/closeout-breakdown-factoring.page';




 
export class CloseoutHelper {

    public async closeoutLabor(): Promise<any> {

        const menuPage = new MenuPage();

        await menuPage.clickCloseoutLink();

    };
    
    public async verifyCloseoutLabor(): Promise<any> {

        const closeoutPage = new CloseoutPage();

        let result = [];

        result[0] = await closeoutPage.returnLaborTabName();

        result[1] = await closeoutPage.returnRentalEquipmentTabName();

        result[2] = await closeoutPage.returnGeneralExpensesTabName();

        result[3] = await closeoutPage.returnSubContractorsTabName();

        result[4] = await closeoutPage.returnFinalPricingTabName();

        result[5] = await closeoutPage.returnDirectLaborTitleName();

        result[6] = await closeoutPage.returnBreakdownFactoringTitleName();

        result[7] = await closeoutPage.returnIndirectLaborTitleName();

        return result;

    };

    public async closeoutLaborDirectLabor(): Promise<any> {
        
        const closeoutPage = new CloseoutPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickRateTableDropdown();

        await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();

    };

    public async verifyCloseoutLaborDirectLabor(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        
        let result = [];

        result[0] = await closeoutDirectLaborPage.returnDescriptionTitleName();

        result[1] = await closeoutDirectLaborPage.returnForemanTitleTextBoxName();

        result[2] = await closeoutDirectLaborPage.returnJourneymanTitleName();

        result[3] = await closeoutDirectLaborPage.returnApprenticeTitleName();

        return result;

    };

    public async closeoutLaborDirectLaborBlendedRateSwitchUse(): Promise<any> {

        const menuPage = new MenuPage();
        const headerPage = new HeaderPage();
        const closeoutPage = new CloseoutPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await menuPage.clickTakeoffLink();

        await headerPage.clickMenuOnTakeoffScreenButton();

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        await closeoutPage.clickDirectLaborStartButton();
        
        let value = 123;
        await closeoutDirectLaborPage.enterValueInAverageCrewRateCostTextBox(value);

        await closeoutDirectLaborPage.clickOutsideGrid();

    };

    public async verifyCloseoutLaborDirectLaborBlendedRateSwitchUse(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnValueInAverageCrewRateCostTextBox();

        return result;

    };

    private async sharedStepsForCloseoutDirectLaborCrewRate(): Promise<any> {

        const menuPage = new MenuPage();
        const summaryPage = new SummaryPage();       
        const closeoutPage = new CloseoutPage();        

        await menuPage.clickSummaryLink();

        await summaryPage.clickNextCloseoutButton();

        await closeoutPage.clickDirectLaborStartButton();

    };

    public async closeoutLaborDirectLaborCrewRateDefaultOption(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await this.sharedStepsForCloseoutDirectLaborCrewRate();

        await closeoutDirectLaborPage.clickRateTableDropdown();

        await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();

        let value = '123';
        await closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        await closeoutDirectLaborPage.clickCenterGrid();

    };

    public async verifyCloseoutLaborDirectLaborCrewRateDefaultOption(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnValueInForemanQuantityTextBox();

        return result;

    };

    public async closeoutLaborDirectLaborCrewRateSwitchUse(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await this.sharedStepsForCloseoutDirectLaborCrewRate();

        await closeoutDirectLaborPage.clickRateTableDropdown();

        await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();

        let value = '123';
        await closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        await closeoutDirectLaborPage.clickCenterGrid();

    };

    public async verifyCloseoutLaborDirectLaborCrewRateSwitchUse(): Promise<any> {        

        let result = await this.verifyCloseoutLaborDirectLaborCrewRateDefaultOption();

        return result;

    };

    public async closeoutLaborDirectLaborCrewRateSwitchCancel(): Promise<any> {

        const menuPage = new MenuPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        const closeoutPage = new CloseoutPage();

        await menuPage.clickSystemsLink();

        await menuPage.clickCloseoutLink();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickCenterGrid();

        await closeoutDirectLaborPage.clickRateTableDropdown();

        await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();

        let value = '123';

        await closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        await closeoutDirectLaborPage.clickCenterGrid();

    };

    public async verifyCloseoutLaborDirectLaborCrewRateSwitchCancel(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnValueInForemanQuantityTextBox();

        return result;

    };

    public async helperMethodToCreateTakeoff(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();
        const takeoffSideMenuPage = new TakeoffSideMenuPage();        
        const annotationHelper = new AnnotationHelper();

        await systemsPicklistPage.clickNextBeginTakeoffButton();

        await takeoffSideMenuPage.clickSetScaleDropdownEditorIcon();

        await takeoffSideMenuPage.clickOneEigthEqualOneFootScaleDropdown();

        await takeoffSideMenuPage.clickSetScaleButton();

        await takeoffSideMenuPage.clickStartTakeoffButton();

        await takeoffSideMenuPage.clickPicklistLink();
        
        await takeoffSideMenuPage.clickCopperTypeLPressDropdownItem();
        
        await takeoffSideMenuPage.clickItemDescriptionDropdown();
        
        await takeoffSideMenuPage.clickUnionPxPM2960DropdownItem();
        
        await takeoffSideMenuPage.clickSizeDropdownEditorIcon();
        
        await takeoffSideMenuPage.clickSizeOfOneAndOneHalfDropdownItem()

        // ERROR: first click on the canvas does not appear
        await annotationHelper.moveMouseToXYCoordLeftClick(480, 200);
        
        await annotationHelper.moveMouseToXYCoordLeftClick(500, 200);
        
        await annotationHelper.moveMouseToXYCoordLeftClick(600, 200);
        
        await annotationHelper.endRun();

        // had to add extra click on screen to get the spinner of death to stop
        await annotationHelper.moveMouseToXYCoordLeftClick(485, 205);
        
        await takeoffSideMenuPage.clickNextSummaryButton();

    };

    public async closeoutLaborDirectLaborCrewRateEditValues(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        const closeoutPage = new CloseoutPage();
        const summaryPage = new SummaryPage();

        await this.helperMethodToCreateTakeoff();

        await summaryPage.clickNextCloseoutButton();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickRateTableDropdown();

        await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();

        let value = 'Foreman New Name';
        await closeoutDirectLaborPage.enterValueInEditForemanTitleTextBox(value);

    };

    public async verifyCloseoutLaborDirectLaborCrewRateEditValues(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnForemanTitleTextBoxName();

        return result;

    };

    private async helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        
        await closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(foremanQuantity);   
        
        await closeoutDirectLaborPage.enterValueInForemanCostTextBox(foremanCost);
        
        await closeoutDirectLaborPage.enterValueInForemanBurdenTextBox(foremanBurden);      
        
        await closeoutDirectLaborPage.enterValueInForemanFringeTextBox(foremanFringe);
        
        await closeoutDirectLaborPage.clickOutsideGrid();        
        
    };

    private async helperMethodToEnterJourneymanDirectLaborData(journeymanQuantity, journeymanCost, journeymanBurden, journeymanFringe): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await closeoutDirectLaborPage.enterValueInJourneymanQuantityTextBox(journeymanQuantity);      
        
        await closeoutDirectLaborPage.enterValueInJourneymanCostTextBox(journeymanCost);
        
        await closeoutDirectLaborPage.enterValueInJourneymanBurdenTextBox(journeymanBurden);
        
        await closeoutDirectLaborPage.enterValueInJourneymanFringeTextBox(journeymanFringe);
        
        await closeoutDirectLaborPage.clickOutsideGrid();
        
    };

    public async closeoutLaborDirectLaborCalculationsLineTotals(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickRateTableDropdown();

        await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();

        let foremanQuantity = '1';  
        let foremanCost = '1.11';
        let foremanBurden = '2.222';
        let foremanFringe = '3.33';
        
        await this.helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe);

    };

    public async verifyCloseoutLaborDirectLaborCalculationsLineTotals(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnForemanTotal();

        return result;

    };

    public async closeoutLaborDirectLaborCalculationsCrewCostPerHour(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickRateTableDropdown();

        await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();

        let foremanQuantity = '1';  
        let foremanCost = '2.22';
        let foremanBurden = '3.333';
        let foremanFringe = '4.44';
        
        await this.helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe);

        let journeymanQuantity = '5';
        let journeymanCost = '6.66';
        let journeymanBurden = '7.777';
        let journeymanFringe = '8.88';

        await this.helperMethodToEnterJourneymanDirectLaborData(journeymanQuantity, journeymanCost, journeymanBurden, journeymanFringe);

    };

    public async verifyCloseoutLaborDirectLaborCalculationsCrewCostPerHour(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnAverageRatePerManHour();

        return result;

    };

    public async helperMethodToCreateTickSheet(quantityValue, quantityValue2): Promise<any> {

        const uploadDrawingsPage = new UploadDrawingsPage();
        const systemsPicklistPage = new SystemsPicklistPage();
        const ticksheetPage = new TicksheetPage();
                
        await uploadDrawingsPage.clickContinueWithoutDrawingsLink();

        await systemsPicklistPage.clickAddSystemsButton();

        await systemsPicklistPage.selectChilledWaterReturnAddSystem();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickSaveSystemButton();

        await systemsPicklistPage.clickNextBeginTakeoffButton();

        await ticksheetPage.clickStartTakeoffButton();

        await ticksheetPage.clickPicklistDropdown();

        await ticksheetPage.selectCopperTypeL955SolderedPicklistDropdown();

        await ticksheetPage.clickItemDescriptionsDropdown();
        
        await ticksheetPage.selectCap619AirChamberFittingX6ItemDescriptionDropdown();

        await ticksheetPage.enterValueInQuantityTextbox(quantityValue);
        
        await ticksheetPage.clickCheckbox();
        
        await ticksheetPage.clickStartTakeoffButton();
        
        await ticksheetPage.clickItemDescriptionsDropdown();
        
        await ticksheetPage.selectCap617TubeCapCItemDescriptionDropdown();      
        
        await ticksheetPage.enterValueInQuantityTextbox(quantityValue2);

        await ticksheetPage.clickCheckbox();  
        
    };

    public async closeoutLaborDirectLaborCalculationsHoursTotal(): Promise<any> {

        const headerPage = new HeaderPage();
        const closeoutPage = new CloseoutPage();

        let quantityValue = '123';
        let quantityValue2 = '1234';
       
        await this.helperMethodToCreateTickSheet(quantityValue, quantityValue2);

        await headerPage.clickMenuOnTakeoffScreenButton();

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        await closeoutPage.clickDirectLaborStartButton();

    };

    public async verifyCloseoutLaborDirectLaborCalculationsHoursTotal(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnTotalHours();

        return result;
    };

    public async closeoutLaborDirectLaborCalculationsLaborCostTotal(): Promise<any> {

        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await this.closeoutLaborDirectLaborCalculationsHoursTotal();

        await closeoutDirectLaborPage.clickRateTableDropdown();

        await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();

        let foremanQuantity = '11';        
        let foremanCost = '22.22';        
        let foremanBurden = '33.333';        
        let foremanFringe = '44.44';
        
        await this.helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe);

        let journeymanQuantity = '4';
        let journeymanCost = '3.00';
        let journeymanBurden = '2.000';
        let journeymanFringe = '1';

        await this.helperMethodToEnterJourneymanDirectLaborData(journeymanQuantity, journeymanCost, journeymanBurden, journeymanFringe);

    };

    public async verifyCloseoutLaborDirectLaborCalculationsLaborCostTotal(): Promise<any> {
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnTotalLaborCost();

        return result;

    };

    public async closeoutLaborDirectLaborFooterNavigationLabor(): Promise<any> {

        const menuPage = new MenuPage();
        const closeoutPage = new CloseoutPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();


        await menuPage.clickCloseoutLink();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickLaborButton();

    };

    public async verifyCloseoutLaborDirectLaborFooterNavigationLabor(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        
        let result = await closeoutPage.returnDirectLaborTitleName();

        return result;
    };

    public async closeoutLaborIndirectLabor(): Promise<any> {

        const uploadDrawingsPage = new UploadDrawingsPage();
        const systemsPicklistPage = new SystemsPicklistPage();
        const headerPage = new HeaderPage();
        const closeoutPage = new CloseoutPage();

        await uploadDrawingsPage.clickNextSelectSystemsButton();

        await systemsPicklistPage.clickNextBeginTakeoffButton();

        await headerPage.clickMenuOnTakeoffScreenButton();

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        await closeoutPage.clickIndirectLaborStartButton();

    };

    public async verifyCloseoutLaborIndirectLabor(): Promise<any> {

        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        let result = [];

        result[0] = await closeoutIndirectLaborPage.returnGeneralFormenDescription();

        result[1] = await closeoutIndirectLaborPage.returnProjectManagerDescription();

        result[2] = await closeoutIndirectLaborPage.returnEstimatorDescription();

        return result;

    };

    public async closeoutLaborBreakdownFactoring(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const summaryPage = new SummaryPage();

        await summaryPage.clickNextCloseoutButton();

        await closeoutPage.clickBreakdownFactoringStartButton();

    };

    public async verifyCloseoutLaborBreakdownFactoring(): Promise<any> {

        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnDefiningBreakdownsText();

        return result;

    };

    public async closeoutLaborIndirectLaborAddIndirectLabor(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        await closeoutPage.clickIndirectLaborStartButton();

        await closeoutIndirectLaborPage.clickAddIndirectLaborButton();

        await closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public async verifyCloseoutLaborIndirectLaborAddIndirectLabor(): Promise<any> {

        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        let result = await closeoutIndirectLaborPage.returnNewAddIndirectLaborDescription();

        return result;

    };

    public async closeoutLaborIndirectLaborDeleteIndirectLabor(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        await closeoutPage.clickIndirectLaborStartButton();

        await closeoutIndirectLaborPage.clickDeleteEstimatorTrashCan();

    };

    public async verifyCloseoutLaborIndirectLaborDeleteIndirectLabor(): Promise<any> {

        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = await closeoutIndirectLaborPage.returnIsEstimatorDescriptionPresent();

        return result;

    };

    public async closeoutLaborIndirectLaborEditDescription(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        await closeoutPage.clickIndirectLaborStartButton();

        let value = 'NewName'
        await closeoutIndirectLaborPage.enterValueInEstimatorDescription(value);

        await closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public async verifyCloseoutLaborIndirectLaborEditDescription(): Promise<any> {

        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = await closeoutIndirectLaborPage.returnEstimatorDescription();

        return result;

    };

    public async closeoutLaborIndirectLaborTotalIndirectLaborHours(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        await closeoutPage.clickIndirectLaborStartButton();

        let generalForemanHours = '11.111';
        await closeoutIndirectLaborPage.enterValueInGeneralForemanHours(generalForemanHours);

        let projectManagerHours = '22.222';
        await closeoutIndirectLaborPage.enterValueInProjectManagerHours(projectManagerHours);

        let estimatorHours = '33.333';
        await closeoutIndirectLaborPage.enterValueInEstimatorHours(estimatorHours);

        await closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public async verifyCloseoutLaborIndirectLaborTotalIndirectLaborHours(): Promise<any> {

        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = await closeoutIndirectLaborPage.returnTotalIndirectLaborHours();

        return result;
        
    };

    public async closeoutLaborBreakdownFactoringAddSystemBreakdown(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        await closeoutPage.clickBreakdownFactoringStartButton();

        await closeoutBreakdownFactoringPage.clickAddABreakdownButton();

        await closeoutBreakdownFactoringPage.clickBreakdownDropdown();

        await closeoutBreakdownFactoringPage.selectSystemBreakdown();

    };

    public async verifyCloseoutLaborBreakdownFactoringAddSystemBreakdown(): Promise<any> {

        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnSystemBreakdownText();

        return result;

    };

    private async helperToGetToBreakdownFactoringPage(): Promise<any> {

        const uploadDrawingsPage = await new UploadDrawingsPage();
        const systemsPicklistPage = new SystemsPicklistPage();
        const headerPage = new HeaderPage();
        const closeoutPage = new CloseoutPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        await uploadDrawingsPage.clickContinueWithoutDrawingsLink();
        
        await systemsPicklistPage.clickAddSystemsButton();
        
        await systemsPicklistPage.selectChilledWaterReturnAddSystem();
        
        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');
        
        await systemsPicklistPage.clickSaveSystemButton();
        
        await systemsPicklistPage.clickNextBeginTakeoffButton();        

        await headerPage.clickMenuOnTakeoffScreenButton();        

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
        
        await closeoutPage.clickBreakdownFactoringStartButton();
        
        await closeoutBreakdownFactoringPage.clickAddABreakdownButton();
        
        await closeoutBreakdownFactoringPage.clickBreakdownDropdown();
        
        await closeoutBreakdownFactoringPage.selectDrawingBreakdown();
        
    };

    public async closeoutLaborBreakdownFactoringAddDrawingBreakdown(): Promise<any> {
      
        await this.helperToGetToBreakdownFactoringPage();

    };

    public async verifyCloseoutLaborBreakdownFactoringAddDrawingBreakdown(): Promise<any> {

        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnDrawingBreakdownText();

        return result;

    };

    public async closeoutLaborBreakdownFactoringDeleteSystemBreakdown(): Promise<any> {

        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        await this.closeoutLaborBreakdownFactoringAddSystemBreakdown();

        await closeoutBreakdownFactoringPage.clickDeleteBreakdownTrashCanButton();

        await closeoutBreakdownFactoringPage.clickRemoveBreakdownConfirmationButton();

    };

    public async verifyCloseoutLaborBreakdownFactoringDeleteSystemBreakdown(): Promise<any> {

        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnIsSystemBreakdownTextPresent();

        return result;

    };

    public async closeoutLaborBreakdownFactoringDeleteDrawingBreakdown(): Promise<any> {

        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        await this.helperToGetToBreakdownFactoringPage();
        
        await closeoutBreakdownFactoringPage.clickDeleteBreakdownTrashCanButton();
        
        await closeoutBreakdownFactoringPage.clickRemoveBreakdownConfirmationButton();
        
    };

    public async verifyCloseoutLaborBreakdownFactoringDeleteDrawingBreakdown(): Promise<any> {
        
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnIsDrawingBreakdownTextPresent();
        
        return result;
        
    };

    public async closeoutLaborBreakdownFactoringTotalGlobalHours(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();
        const ticksheetPage = new TicksheetPage();
        const headerPage = new HeaderPage();
        const closeoutPage = new CloseoutPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        await systemsPicklistPage.clickAddSystemsButton();

        await systemsPicklistPage.selectSanitaryWasteUnderGroundAddSystem();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickSaveSystemButton();

        await systemsPicklistPage.clickNextBeginTakeoffButton();

        await ticksheetPage.clickStartTakeoffButton();

        await ticksheetPage.clickPicklistDropdown();

        await ticksheetPage.selectCastIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown();

        await ticksheetPage.clickItemDescriptionsDropdown();

        await ticksheetPage.selectSixteenthBendItemDescriptionDropdown();

        await ticksheetPage.clickSizeDropdown();

        await ticksheetPage.selectOneAndOneHalfForSixteenthBendSizeDropdown();

        let value = '10';
        await ticksheetPage.enterValueInQuantityTextbox(value);

        await ticksheetPage.clickCheckbox();

        await headerPage.clickMenuOnTakeoffScreenButton();

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        await closeoutPage.clickBreakdownFactoringStartButton();

        let globalFactorValue = '2.000';
        await closeoutBreakdownFactoringPage.enterValueInGlobalFactorTextBox(globalFactorValue);

        await closeoutBreakdownFactoringPage.clickOpenSpaceOnPage();

    };

    public async verifyCloseoutLaborBreakdownFactoringTotalGlobalHours(): Promise<any> {

        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnTotalGlobalHours();

        return result;
        
    };

    public async closeoutLaborBreakdownFactoringSwitchSystemDrawing(): Promise<any> {

        const closeoutPage = new CloseoutPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        await closeoutPage.clickBreakdownFactoringStartButton();
        
        await closeoutBreakdownFactoringPage.clickAddABreakdownButton();

        await closeoutBreakdownFactoringPage.clickBreakdownDropdown();

        await closeoutBreakdownFactoringPage.selectSystemBreakdown();

        await closeoutBreakdownFactoringPage.clickBreakdownDropdown();

        await closeoutBreakdownFactoringPage.selectDrawingBreakdown();

        await closeoutBreakdownFactoringPage.clickSwitchBreakdownButton();

    };

    public async verifyCloseoutLaborBreakdownFactoringSwitchSystemDrawing(): Promise<any> {

        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnDrawingBreakdownText();

        return result;
    };

}; // end CloseoutHelper