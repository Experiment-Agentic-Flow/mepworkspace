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

        //let menuPage = await new MenuPage();
        const menuPage = new MenuPage();

        await menuPage.clickCloseoutLink();

    };
    
    public async verifyCloseoutLabor(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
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

        return await result;

    };

    public async closeoutLaborDirectLabor(): Promise<any> {
        
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();

        await closeoutPage.clickDirectLaborStartButton();

    };

    public async verifyCloseoutLaborDirectLabor(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        
        let result = [];

        result[0] = await closeoutDirectLaborPage.returnDescriptionTitleName();

        result[1] = await closeoutDirectLaborPage.returnForemanTitleTextBoxName();

        result[2] = await closeoutDirectLaborPage.returnJourneymanTitleName();

        result[3] = await closeoutDirectLaborPage.returnApprenticeTitleName();

        return await result;

    };

    public async closeoutLaborDirectLaborBlendedRateSwitchUse(): Promise<any> {

        //let menuPage = await new MenuPage();
        const menuPage = new MenuPage();
        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await menuPage.clickTakeoffLink();

        await headerPage.clickMenuOnTakeoffScreenButton();

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickBlendedRateLink();

        await closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        let value = 123;
        await closeoutDirectLaborPage.enterValueInBlendedRateCostTextBox(value);

    };

    public async verifyCloseoutLaborDirectLaborBlendedRateSwitchUse(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnValueInBlendedRateCostTextBox();

        return await result;

    };

    private async sharedStepsForCloseoutDirectLaborCrewRate(): Promise<any> {

        //let menuPage = await new MenuPage();
        const menuPage = new MenuPage();
        //let summaryPage = await new SummaryPage();
        const summaryPage = new SummaryPage();
        //let closeoutPage = await new CloseoutPage();        
        const closeoutPage = new CloseoutPage();        

        await menuPage.clickSummaryLink();

        await summaryPage.clickNextCloseoutButton();

        await closeoutPage.clickDirectLaborStartButton();

    };

    public async closeoutLaborDirectLaborCrewRateDefaultOption(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await this.sharedStepsForCloseoutDirectLaborCrewRate();        

        let value = '123';
        await closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        await closeoutDirectLaborPage.clickForemanCostTextBox();

    };

    public async verifyCloseoutLaborDirectLaborCrewRateDefaultOption(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnValueInForemanQuantityTextBox();

        return await result;

    };

    public async closeoutLaborDirectLaborCrewRateSwitchUse(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await this.sharedStepsForCloseoutDirectLaborCrewRate();

        await closeoutDirectLaborPage.clickBlendedRateLink();

        await closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        await closeoutDirectLaborPage.clickCenterGrid();

        await closeoutDirectLaborPage.clickUseLineItemCrewRateOnPopupButton();

        let value = '123';
        await closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        await closeoutDirectLaborPage.clickForemanCostTextBox();

    };

    public async verifyCloseoutLaborDirectLaborCrewRateSwitchUse(): Promise<any> {        

        let result = await this.verifyCloseoutLaborDirectLaborCrewRateDefaultOption();

        return await result;

    };

    public async closeoutLaborDirectLaborCrewRateSwitchCancel(): Promise<any> {

        //let menuPage = await new MenuPage();
        const menuPage = new MenuPage();
        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();

        await menuPage.clickSystemsLink();

        await menuPage.clickCloseoutLink();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickBlendedRateLink();

        await closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        let value = '123';
        await closeoutDirectLaborPage.enterValueInBlendedRateCostTextBox(value);

        await closeoutDirectLaborPage.clickCenterGrid();

        await closeoutDirectLaborPage.clickUseLineItemCrewRateCancelOnPopupButton();

    };

    public async verifyCloseoutLaborDirectLaborCrewRateSwitchCancel(): Promise<any> {        

        let result = await this.verifyCloseoutLaborDirectLaborBlendedRateSwitchUse();

        return await result;

    };

    public async helperMethodToCreateTakeoff(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();
        //let takeoffSideMenuPage = await new TakeoffSideMenuPage();
        const takeoffSideMenuPage = new TakeoffSideMenuPage();
        //let annotationHelper = await new AnnotationHelper();        
        const annotationHelper = new AnnotationHelper();        

        await systemsPicklistPage.clickNextBeginTakeoffButton();

        await takeoffSideMenuPage.clickSetScaleDropdownEditorIcon();

        await takeoffSideMenuPage.clickOneEigthEqualOneFootScaleDropdown();

        await takeoffSideMenuPage.clickSetScaleButton();

        await takeoffSideMenuPage.clickStartTakeoffButton();

        await takeoffSideMenuPage.clickPicklistLink();

        await takeoffSideMenuPage.clickCopperTypeLPressDropdownItem();

        await takeoffSideMenuPage.clickItemDescriptionDropdown();

        await takeoffSideMenuPage.clickUnionPxPM2960ZLDropdownItem();

        await takeoffSideMenuPage.clickSizeDropdownEditorIcon();

        await takeoffSideMenuPage.clickSizeOfOneAndOneHalfDropdownItem();

        await annotationHelper.moveMouseToXYCoordLeftClick(500, 200);
        await annotationHelper.moveMouseToXYCoordLeftClick(600, 200);
        await annotationHelper.endRun();

        await takeoffSideMenuPage.clickNextSummaryButton();

    };

    public async closeoutLaborDirectLaborCrewRateEditValues(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let summaryPage = await new SummaryPage();
        const summaryPage = new SummaryPage();

        await this.helperMethodToCreateTakeoff();

        await summaryPage.clickNextCloseoutButton();

        await closeoutPage.clickDirectLaborStartButton();

        let value = 'Foreman New Name';
        await closeoutDirectLaborPage.enterValueInEditForemanTitleTextBox(value);

    };

    public async verifyCloseoutLaborDirectLaborCrewRateEditValues(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnForemanTitleTextBoxName();

        return await result;

    };

    private async helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        
        await closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(foremanQuantity);

        await closeoutDirectLaborPage.clickOutsideGrid();
        
        await closeoutDirectLaborPage.enterValueInForemanCostTextBox(foremanCost);

        await closeoutDirectLaborPage.clickOutsideGrid();
       
        await closeoutDirectLaborPage.enterValueInForemanBurdenTextBox(foremanBurden);

        await closeoutDirectLaborPage.clickOutsideGrid();
        
        await closeoutDirectLaborPage.enterValueInForemanFringeTextBox(foremanFringe);

        await closeoutDirectLaborPage.clickOutsideGrid();

    };

    private async helperMethodToEnterJourneymanDirectLaborData(journeymanQuantity, journeymanCost, journeymanBurden, journeymanFringe): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        await closeoutDirectLaborPage.enterValueInJourneymanQuantityTextBox(journeymanQuantity);

        await closeoutDirectLaborPage.clickOutsideGrid();

        await closeoutDirectLaborPage.enterValueInJourneymanCostTextBox(journeymanCost);

        await closeoutDirectLaborPage.clickOutsideGrid();

        await closeoutDirectLaborPage.enterValueInJourneymanBurdenTextBox(journeymanBurden);

        await closeoutDirectLaborPage.clickOutsideGrid();

        await closeoutDirectLaborPage.enterValueInJourneymanFringeTextBox(journeymanFringe);

        await closeoutDirectLaborPage.clickOutsideGrid();

    };

    public async closeoutLaborDirectLaborCalculationsLineTotals(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();

        await closeoutPage.clickDirectLaborStartButton();

        let foremanQuantity = '1';  
        let foremanCost = '1.11';
        let foremanBurden = '2.222';
        let foremanFringe = '3.33';
        
        await this.helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe);

    };

    public async verifyCloseoutLaborDirectLaborCalculationsLineTotals(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnForemanTotal();

        return await result;

    };

    public async closeoutLaborDirectLaborCalculationsCrewCostPerHour(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();

        await closeoutPage.clickDirectLaborStartButton();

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

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnCrewCostPerHour();

        return await result;

    };

    public async helperMethodToCreateTickSheet(quantityValue, quantityValue2): Promise<any> {

        //let uploadDrawingsPage = await new UploadDrawingsPage();
        const uploadDrawingsPage = new UploadDrawingsPage();
        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();
        //let ticksheetPage = await new TicksheetPage();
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
                
        await ticksheetPage.clickSizeDropdown();

        await ticksheetPage.selectOneHalfFor619AirChamberFittingX6SizeDropdown();

        await ticksheetPage.enterValueInQuantityTextbox(quantityValue);

        await ticksheetPage.clickCheckbox();

        await ticksheetPage.clickEndTakeoffButton();

        await ticksheetPage.clickStartTakeoffButton();

        await ticksheetPage.clickItemDescriptionsDropdown();

        await ticksheetPage.selectCap617TubeCapCItemDescriptionDropdown();

        await ticksheetPage.enterValueInQuantityTextbox(quantityValue2);

        await ticksheetPage.clickCheckbox();

        await ticksheetPage.clickEndTakeoffButton();   
        
    };

    public async closeoutLaborDirectLaborCalculationsHoursTotal(): Promise<any> {

        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();

        let quantityValue = '123';
        let quantityValue2 = '01234';
       
        await this.helperMethodToCreateTickSheet(quantityValue, quantityValue2);

        await headerPage.clickMenuOnTakeoffScreenButton();

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
        
        await closeoutPage.clickDirectLaborStartButton();

    };

    public async verifyCloseoutLaborDirectLaborCalculationsHoursTotal(): Promise<any> {

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnTotalHours();

        return await result;
    };

    public async closeoutLaborDirectLaborCalculationsLaborCostTotal(): Promise<any> {

        await this.closeoutLaborDirectLaborCalculationsHoursTotal();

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

        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = await closeoutDirectLaborPage.returnTotalLaborCost();

        return await result;

    };

    public async closeoutLaborDirectLaborFooterNavigationLabor(): Promise<any> {

        //let menuPage = await new MenuPage();
        const menuPage = new MenuPage();
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutDirectLaborPage = await new CloseoutDirectLaborPage();
        const closeoutDirectLaborPage = new CloseoutDirectLaborPage();


        await menuPage.clickCloseoutLink();

        await closeoutPage.clickDirectLaborStartButton();

        await closeoutDirectLaborPage.clickLaborButton();

    };

    public async verifyCloseoutLaborDirectLaborFooterNavigationLabor(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        
        let result = await closeoutPage.returnDirectLaborTitleName();

        return await result;
    };

    public async closeoutLaborIndirectLabor(): Promise<any> {

        //let uploadDrawingsPage = await new UploadDrawingsPage();
        const uploadDrawingsPage = new UploadDrawingsPage();
        //let systemsPicklistPage = await new SystemsPicklistPage();        
        const systemsPicklistPage = new SystemsPicklistPage();        
        let headerPage = await new HeaderPage();        
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();

        await uploadDrawingsPage.clickNextSelectSystemsButton();

        await systemsPicklistPage.clickNextBeginTakeoffButton();

        await headerPage.clickMenuOnTakeoffScreenButton();

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        await closeoutPage.clickIndirectLaborStartButton();

    };

    public async verifyCloseoutLaborIndirectLabor(): Promise<any> {

        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        let result = [];

        result[0] = await closeoutIndirectLaborPage.returnGeneralFormenDescription();

        result[1] = await closeoutIndirectLaborPage.returnProjectManagerDescription();

        result[2] = await closeoutIndirectLaborPage.returnEstimatorDescription();

        return await result;

    };

    public async closeoutLaborBreakdownFactoring(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let summaryPage = await new SummaryPage();
        const summaryPage = new SummaryPage();

        await summaryPage.clickNextCloseoutButton();

        await closeoutPage.clickBreakdownFactoringStartButton();

    };

    public async verifyCloseoutLaborBreakdownFactoring(): Promise<any> {

        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnDefiningBreakdownsText();

        return await result;

    };

    public async closeoutLaborIndirectLaborAddIndirectLabor(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        await closeoutPage.clickIndirectLaborStartButton();

        await closeoutIndirectLaborPage.clickAddIndirectLaborButton();

        await closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public async verifyCloseoutLaborIndirectLaborAddIndirectLabor(): Promise<any> {

        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        let result = await closeoutIndirectLaborPage.returnNewAddIndirectLaborDescription();

        return await result;

    };

    public async closeoutLaborIndirectLaborDeleteIndirectLabor(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        await closeoutPage.clickIndirectLaborStartButton();

        await closeoutIndirectLaborPage.clickDeleteEstimatorTrashCan();

    };

    public async verifyCloseoutLaborIndirectLaborDeleteIndirectLabor(): Promise<any> {

        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = await closeoutIndirectLaborPage.returnIsEstimatorDescriptionPresent();

        return await result;

    };

    public async closeoutLaborIndirectLaborEditDescription(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        await closeoutPage.clickIndirectLaborStartButton();

        let value = 'NewName'
        await closeoutIndirectLaborPage.enterValueInEstimatorDescription(value);

        await closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public async verifyCloseoutLaborIndirectLaborEditDescription(): Promise<any> {

        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = await closeoutIndirectLaborPage.returnEstimatorDescription();

        return await result;

    };

    public async closeoutLaborIndirectLaborTotalIndirectLaborHours(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        await closeoutPage.clickIndirectLaborStartButton();

        let generalForemanHours = '11.111';
        await closeoutIndirectLaborPage.enterValueInGeneralForemanHours(generalForemanHours);

        await closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

        let projectManagerHours = '22.222';
        await closeoutIndirectLaborPage.enterValueInProjectManagerHours(projectManagerHours);

        await closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

        let estimatorHours = '33.333';
        await closeoutIndirectLaborPage.enterValueInEstimatorHours(estimatorHours);

        await closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public async verifyCloseoutLaborIndirectLaborTotalIndirectLaborHours(): Promise<any> {

        //let closeoutIndirectLaborPage = await new CloseoutIndirectLaborPage();
        const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = await closeoutIndirectLaborPage.returnTotalIndirectLaborHours();

        return await result;
        
    };

    public async closeoutLaborBreakdownFactoringAddSystemBreakdown(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        await closeoutPage.clickBreakdownFactoringStartButton();

        await closeoutBreakdownFactoringPage.clickAddABreakdownButton();

        await closeoutBreakdownFactoringPage.clickBreakdownDropdown();

        await closeoutBreakdownFactoringPage.selectSystemBreakdown();

    };

    public async verifyCloseoutLaborBreakdownFactoringAddSystemBreakdown(): Promise<any> {

        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnSystemBreakdownText();

        return await result;

    };

    private async helperToGetToBreakdownFactoringPage(): Promise<any> {

        //let uploadDrawingsPage = await new UploadDrawingsPage();
        const uploadDrawingsPage = await new UploadDrawingsPage();
        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();
        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        await uploadDrawingsPage.clickContinueWithoutDrawingsLink();
        
        await systemsPicklistPage.clickAddSystemsButton();
        
        await systemsPicklistPage.selectChilledWaterReturnAddSystem();
        
        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');
        
        await systemsPicklistPage.clickSaveSystemButton();
        await browser.sleep(5000);
        
        await systemsPicklistPage.clickNextBeginTakeoffButton();        
        await browser.sleep(5000);

        await headerPage.clickMenuOnTakeoffScreenButton();        
        await browser.sleep(6000);

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
        await browser.sleep(5000);
        
        await closeoutPage.clickBreakdownFactoringStartButton();
        
        await closeoutBreakdownFactoringPage.clickAddABreakdownButton()
        
        await closeoutBreakdownFactoringPage.clickBreakdownDropdown();
        
        await closeoutBreakdownFactoringPage.selectDrawingBreakdown();
        
    };

    public async closeoutLaborBreakdownFactoringAddDrawingBreakdown(): Promise<any> {
      
        await this.helperToGetToBreakdownFactoringPage();        

    };

    public async verifyCloseoutLaborBreakdownFactoringAddDrawingBreakdown(): Promise<any> {

        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnDrawingBreakdownText();

        return await result;

    };

    public async closeoutLaborBreakdownFactoringDeleteSystemBreakdown(): Promise<any> {

        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        await this.closeoutLaborBreakdownFactoringAddSystemBreakdown();

        await closeoutBreakdownFactoringPage.clickDeleteBreakdownTrashCanButton();

        await closeoutBreakdownFactoringPage.clickRemoveBreakdownConfirmationButton();

    };

    public async verifyCloseoutLaborBreakdownFactoringDeleteSystemBreakdown(): Promise<any> {

        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnIsSystemBreakdownTextPresent();

        return await result;

    };

    public async closeoutLaborBreakdownFactoringDeleteDrawingBreakdown(): Promise<any> {

        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        await this.helperToGetToBreakdownFactoringPage();
        
        await closeoutBreakdownFactoringPage.clickDeleteBreakdownTrashCanButton();
        
        await closeoutBreakdownFactoringPage.clickRemoveBreakdownConfirmationButton();
        await browser.sleep(5000);
        
    };

    public async verifyCloseoutLaborBreakdownFactoringDeleteDrawingBreakdown(): Promise<any> {
        
        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnIsDrawingBreakdownTextPresent();
        
        return await result;
        
    };

    public async closeoutLaborBreakdownFactoringTotalGlobalHours(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();
        //let ticksheetPage = await new TicksheetPage();
        const ticksheetPage = new TicksheetPage();
        //let headerPage = await new HeaderPage();
        const headerPage = new HeaderPage();
        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        await systemsPicklistPage.clickAddSystemsButton();

        await systemsPicklistPage.selectSanitaryWasteUnderGroundAddSystem();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickSaveSystemButton();
        await browser.sleep(5000);

        await systemsPicklistPage.clickNextBeginTakeoffButton();
        await browser.sleep(5000);

        await ticksheetPage.clickStartTakeoffButton();
        await browser.sleep(5000);

        await ticksheetPage.clickPicklistDropdown();
        await browser.sleep(5000);

        await ticksheetPage.selectCastIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown();
        await browser.sleep(5000);

        await ticksheetPage.clickItemDescriptionsDropdown();
        await browser.sleep(5000);

        await ticksheetPage.selectSixteenthBendItemDescriptionDropdown();
        await browser.sleep(5000);

        await ticksheetPage.clickSizeDropdown();
        await browser.sleep(5000);

        await ticksheetPage.selectOneAndOneHalfForSixteenthBendSizeDropdown();
        await browser.sleep(5000);
        console.log('Here1!!!!!!');

        let value = '10';
        await ticksheetPage.enterValueInQuantityTextbox(value);
        await browser.sleep(15000);
        console.log('Here2!!!!!!');
/*
        await ticksheetPage.clickCheckbox();
        await browser.sleep(5000);
        console.log('Here3!!!!!!');

        await headerPage.clickMenuOnTakeoffScreenButton();
        await browser.sleep(5000);
        console.log('Here4!!!!!!');

        await headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
        await browser.sleep(5000);
        console.log('Here5!!!!!!');

        await closeoutPage.clickBreakdownFactoringStartButton();
        await browser.sleep(5000);
        console.log('Here6!!!!!!');

        let globalFactorValue = '2.000';
        await closeoutBreakdownFactoringPage.enterValueInGlobalFactorTextBox(globalFactorValue);
        await browser.sleep(5000);
        console.log('Here7!!!!!!');

        await closeoutBreakdownFactoringPage.clickOpenSpaceOnPage();
        await browser.sleep(5000);
 */
        //await browser.sleep(5000);
        //console.log('Here8!!!!!!');

    };

    public async verifyCloseoutLaborBreakdownFactoringTotalGlobalHours(): Promise<any> {

        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnTotalGlobalHours();

        return await result;
        
    };

    public async closeoutLaborBreakdownFactoringSwitchSystemDrawing(): Promise<any> {

        //let closeoutPage = await new CloseoutPage();
        const closeoutPage = new CloseoutPage();
        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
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

        //let closeoutBreakdownFactoringPage = await new CloseoutBreakdownFactoringPage();
        const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = await closeoutBreakdownFactoringPage.returnDrawingBreakdownText();

        return await result;
    };

}; // end CloseoutHelper