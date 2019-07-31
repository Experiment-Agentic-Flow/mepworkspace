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

    public closeoutLabor(): any {

        let menuPage = new MenuPage();

        menuPage.clickCloseoutLink();

    };
    
    public verifyCloseoutLabor(): any {

        let closeoutPage = new CloseoutPage();

        let result = [];

        result[0] = closeoutPage.returnLaborTabName();

        result[1] = closeoutPage.returnRentalEquipmentTabName();

        result[2] = closeoutPage.returnGeneralExpensesTabName();

        result[3] = closeoutPage.returnSubContractorsTabName();

        result[4] = closeoutPage.returnFinalPricingTabName();

        result[5] = closeoutPage.returnDirectLaborTitleName();

        result[6] = closeoutPage.returnBreakdownFactoringTitleName();

        result[7] = closeoutPage.returnIndirectLaborTitleName();

        return result;

    };

    public closeoutLaborDirectLabor(): any {
        
        let closeoutPage = new CloseoutPage();

        closeoutPage.clickDirectLaborStartButton();

    };

    public verifyCloseoutLaborDirectLabor(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = [];

        result[0] = closeoutDirectLaborPage.returnDescriptionTitleName();

        result[1] = closeoutDirectLaborPage.returnForemanTitleTextBoxName();

        result[2] = closeoutDirectLaborPage.returnJourneymanTitleName();

        result[3] = closeoutDirectLaborPage.returnApprenticeTitleName();

        return result;

    };

    public closeoutLaborDirectLaborBlendedRateSwitchUse(): any {

        let menuPage = new MenuPage();
        let headerPage = new HeaderPage();
        let closeoutPage = new CloseoutPage();
        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        menuPage.clickTakeoffLink();

        headerPage.clickMenuOnTakeoffScreenButton();

        headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        closeoutPage.clickDirectLaborStartButton();

        closeoutDirectLaborPage.clickBlendedRateLink();

        closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        let value = 123;
        closeoutDirectLaborPage.enterValueInBlendedRateCostTextBox(value);

    };

    public verifyCloseoutLaborDirectLaborBlendedRateSwitchUse(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnValueInBlendedRateCostTextBox();

        return result;

    };

    private sharedStepsForCloseoutDirectLaborCrewRate(): any {

        let menuPage = new MenuPage();
        let summaryPage = new SummaryPage();
        let closeoutPage = new CloseoutPage();        

        menuPage.clickSummaryLink();

        summaryPage.clickNextCloseoutButton();

        closeoutPage.clickDirectLaborStartButton();

    };

    public closeoutLaborDirectLaborCrewRateDefaultOption(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        this.sharedStepsForCloseoutDirectLaborCrewRate();        

        let value = '123';
        closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        closeoutDirectLaborPage.clickForemanCostTextBox();

    };

    public verifyCloseoutLaborDirectLaborCrewRateDefaultOption(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnValueInForemanQuantityTextBox();

        return result;
    };

    public closeoutLaborDirectLaborCrewRateSwitchUse(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        this.sharedStepsForCloseoutDirectLaborCrewRate();

        closeoutDirectLaborPage.clickBlendedRateLink();

        closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        closeoutDirectLaborPage.clickCenterGrid();

        closeoutDirectLaborPage.clickUseLineItemCrewRateOnPopupButton();

        let value = '123';
        closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(value);

        closeoutDirectLaborPage.clickForemanCostTextBox();

    };

    public verifyCloseoutLaborDirectLaborCrewRateSwitchUse(): any {        

        let result = this.verifyCloseoutLaborDirectLaborCrewRateDefaultOption();

        return result;

    };

    public closeoutLaborDirectLaborCrewRateSwitchCancel(): any {

        let menuPage = new MenuPage();
        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        let closeoutPage = new CloseoutPage();

        menuPage.clickSystemsLink();

        menuPage.clickCloseoutLink();

        closeoutPage.clickDirectLaborStartButton();

        closeoutDirectLaborPage.clickBlendedRateLink();

        closeoutDirectLaborPage.clickUseBlendedRateOnPopupButton();

        let value = '123';
        closeoutDirectLaborPage.enterValueInBlendedRateCostTextBox(value);

        closeoutDirectLaborPage.clickCenterGrid();

        closeoutDirectLaborPage.clickUseLineItemCrewRateCancelOnPopupButton();

    };

    public verifyCloseoutLaborDirectLaborCrewRateSwitchCancel(): any {        

        let result = this.verifyCloseoutLaborDirectLaborBlendedRateSwitchUse();

        return result;

    };

    public helperMethodToCreateTakeoff(): any {

        let systemsPicklistPage = new SystemsPicklistPage();
        let takeoffSideMenuPage = new TakeoffSideMenuPage();
        let annotationHelper = new AnnotationHelper();        

        systemsPicklistPage.clickNextBeginTakeoffButton();

        takeoffSideMenuPage.clickSetScaleDropdownEditorIcon();

        takeoffSideMenuPage.clickOneEigthEqualOneFootScaleDropdown();

        takeoffSideMenuPage.clickSetScaleButton();

        takeoffSideMenuPage.clickStartTakeoffButton();

        takeoffSideMenuPage.clickPicklistLink();

        takeoffSideMenuPage.clickCopperTypeLPressDropdownItem();

        takeoffSideMenuPage.clickItemDescriptionDropdown();

        takeoffSideMenuPage.clickUnionPxPM2960ZLDropdownItem();

        takeoffSideMenuPage.clickSizeDropdownEditorIcon();

        takeoffSideMenuPage.clickSizeOfOneAndOneHalfDropdownItem();

        annotationHelper.moveMouseToXYCoordLeftClick(500, 200);
        annotationHelper.moveMouseToXYCoordLeftClick(600, 200);
        annotationHelper.endRun();

        takeoffSideMenuPage.clickNextSummaryButton();

    };

    public closeoutLaborDirectLaborCrewRateEditValues(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        let closeoutPage = new CloseoutPage();
        let summaryPage = new SummaryPage();

        this.helperMethodToCreateTakeoff();

        summaryPage.clickNextCloseoutButton();

        closeoutPage.clickDirectLaborStartButton();

        let value = 'Foreman New Name';
        closeoutDirectLaborPage.enterValueInEditForemanTitleTextBox(value);

    };

    public verifyCloseoutLaborDirectLaborCrewRateEditValues(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnForemanTitleTextBoxName();

        return result;

    };

    private helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();
        
        closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(foremanQuantity);

        closeoutDirectLaborPage.clickOutsideGrid();
        
        closeoutDirectLaborPage.enterValueInForemanCostTextBox(foremanCost);

        closeoutDirectLaborPage.clickOutsideGrid();
       
        closeoutDirectLaborPage.enterValueInForemanBurdenTextBox(foremanBurden);

        closeoutDirectLaborPage.clickOutsideGrid();
        
        closeoutDirectLaborPage.enterValueInForemanFringeTextBox(foremanFringe);

        closeoutDirectLaborPage.clickOutsideGrid();

    };

    private helperMethodToEnterJourneymanDirectLaborData(journeymanQuantity, journeymanCost, journeymanBurden, journeymanFringe): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        closeoutDirectLaborPage.enterValueInJourneymanQuantityTextBox(journeymanQuantity);

        closeoutDirectLaborPage.clickOutsideGrid();

        closeoutDirectLaborPage.enterValueInJourneymanCostTextBox(journeymanCost);

        closeoutDirectLaborPage.clickOutsideGrid();

        closeoutDirectLaborPage.enterValueInJourneymanBurdenTextBox(journeymanBurden);

        closeoutDirectLaborPage.clickOutsideGrid();

        closeoutDirectLaborPage.enterValueInJourneymanFringeTextBox(journeymanFringe);

        closeoutDirectLaborPage.clickOutsideGrid();

    };

    public closeoutLaborDirectLaborCalculationsLineTotals(): any {

        let closeoutPage = new CloseoutPage();

        closeoutPage.clickDirectLaborStartButton();

        let foremanQuantity = '1';  
        let foremanCost = '1.11';
        let foremanBurden = '2.222';
        let foremanFringe = '3.33';
        
        this.helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe);

    };

    public verifyCloseoutLaborDirectLaborCalculationsLineTotals(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnForemanTotal();

        return result;

    };

    public closeoutLaborDirectLaborCalculationsCrewCostPerHour(): any {

        let closeoutPage = new CloseoutPage();

        closeoutPage.clickDirectLaborStartButton();

        let foremanQuantity = '1';  
        let foremanCost = '2.22';
        let foremanBurden = '3.333';
        let foremanFringe = '4.44';
        
        this.helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe);

        let journeymanQuantity = '5';
        let journeymanCost = '6.66';
        let journeymanBurden = '7.777';
        let journeymanFringe = '8.88';

        this.helperMethodToEnterJourneymanDirectLaborData(journeymanQuantity, journeymanCost, journeymanBurden, journeymanFringe);

    };

    public verifyCloseoutLaborDirectLaborCalculationsCrewCostPerHour(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnCrewCostPerHour();

        return result;

    };

    public helperMethodToCreateTickSheet(quantityValue, quantityValue2): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let systemsPicklistPage = new SystemsPicklistPage();
        let ticksheetPage = new TicksheetPage();
                
        uploadDrawingsPage.clickContinueWithoutDrawingsLink();

        systemsPicklistPage.clickAddSystemsButton();

        systemsPicklistPage.selectChilledWaterReturnAddSystem();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveSystemButton();

        systemsPicklistPage.clickNextBeginTakeoffButton();

        ticksheetPage.clickStartTakeoffButton();

        ticksheetPage.clickPicklistDropdown();

        ticksheetPage.selectCopperTypeL955SolderedPicklistDropdown();

        ticksheetPage.clickItemDescriptionsDropdown();
        
        ticksheetPage.selectCap619AirChamberFittingX6ItemDescriptionDropdown();
                
        ticksheetPage.clickSizeDropdown();

        ticksheetPage.selectOneHalfFor619AirChamberFittingX6SizeDropdown();

        ticksheetPage.enterValueInQuantityTextbox(quantityValue);

        ticksheetPage.clickCheckbox();

        ticksheetPage.clickEndTakeoffButton();

        ticksheetPage.clickStartTakeoffButton();

        ticksheetPage.clickItemDescriptionsDropdown();

        ticksheetPage.selectCap617TubeCapCItemDescriptionDropdown();

        ticksheetPage.enterValueInQuantityTextbox(quantityValue2);

        ticksheetPage.clickCheckbox();

        ticksheetPage.clickEndTakeoffButton();   
        
    };

    public closeoutLaborDirectLaborCalculationsHoursTotal(): any {

        let headerPage = new HeaderPage();
        let closeoutPage = new CloseoutPage();

        let quantityValue = '123';
        let quantityValue2 = '01234';
       
        this.helperMethodToCreateTickSheet(quantityValue, quantityValue2);

        headerPage.clickMenuOnTakeoffScreenButton();

        headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
        
        closeoutPage.clickDirectLaborStartButton();

    };

    public verifyCloseoutLaborDirectLaborCalculationsHoursTotal(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnTotalHours();

        return result;
    };

    public closeoutLaborDirectLaborCalculationsLaborCostTotal(): any {

        this.closeoutLaborDirectLaborCalculationsHoursTotal();

        let foremanQuantity = '11';        
        let foremanCost = '22.22';        
        let foremanBurden = '33.333';        
        let foremanFringe = '44.44';
        
        this.helperMethodToEnterForemanDirectLaborData(foremanQuantity, foremanCost, foremanBurden, foremanFringe);

        let journeymanQuantity = '4';
        let journeymanCost = '3.00';
        let journeymanBurden = '2.000';
        let journeymanFringe = '1';

        this.helperMethodToEnterJourneymanDirectLaborData(journeymanQuantity, journeymanCost, journeymanBurden, journeymanFringe);

    };

    public verifyCloseoutLaborDirectLaborCalculationsLaborCostTotal(): any {

        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();

        let result = closeoutDirectLaborPage.returnTotalLaborCost();

        return result;

    };

    public closeoutLaborDirectLaborFooterNavigationLabor(): any {

        let menuPage = new MenuPage();
        let closeoutPage = new CloseoutPage();
        let closeoutDirectLaborPage = new CloseoutDirectLaborPage();


        menuPage.clickCloseoutLink();

        closeoutPage.clickDirectLaborStartButton();

        closeoutDirectLaborPage.clickLaborButton();

    };

    public verifyCloseoutLaborDirectLaborFooterNavigationLabor(): any {

        let closeoutPage = new CloseoutPage();
        
        let result = closeoutPage.returnDirectLaborTitleName();

        return result;
    };

    public closeoutLaborIndirectLabor(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let systemsPicklistPage = new SystemsPicklistPage();        
        let headerPage = new HeaderPage();        
        let closeoutPage = new CloseoutPage();

        uploadDrawingsPage.clickNextSelectSystemsButton();

        systemsPicklistPage.clickNextBeginTakeoffButton();

        headerPage.clickMenuOnTakeoffScreenButton();

        headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        closeoutPage.clickIndirectLaborStartButton();

    };

    public verifyCloseoutLaborIndirectLabor(): any {

        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        let result = [];

        result[0] = closeoutIndirectLaborPage.returnGeneralFormenDescription();

        result[1] = closeoutIndirectLaborPage.returnProjectManagerDescription();

        result[2] = closeoutIndirectLaborPage.returnEstimatorDescription();

        return result;

    };

    public closeoutLaborBreakdownFactoring(): any {

        let closeoutPage = new CloseoutPage();

        let summaryPage = new SummaryPage();

        summaryPage.clickNextCloseoutButton();

        closeoutPage.clickBreakdownFactoringStartButton();

    };

    public verifyCloseoutLaborBreakdownFactoring(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = closeoutBreakdownFactoringPage.returnDefiningBreakdownsText();

        return result;

    };

    public closeoutLaborIndirectLaborAddIndirectLabor(): any {

        let closeoutPage = new CloseoutPage();
        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        closeoutPage.clickIndirectLaborStartButton();

        closeoutIndirectLaborPage.clickAddIndirectLaborButton();

        closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public verifyCloseoutLaborIndirectLaborAddIndirectLabor(): any {

        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        let result = closeoutIndirectLaborPage.returnNewAddIndirectLaborDescription();

        return result;

    };

    public closeoutLaborIndirectLaborDeleteIndirectLabor(): any {

        let closeoutPage = new CloseoutPage();
        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        closeoutPage.clickIndirectLaborStartButton();

        closeoutIndirectLaborPage.clickDeleteEstimatorTrashCan();

    };

    public verifyCloseoutLaborIndirectLaborDeleteIndirectLabor(): any {

        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = closeoutIndirectLaborPage.returnIsEstimatorDescriptionPresent();

        return result;

    };

    public closeoutLaborIndirectLaborEditDescription(): any {

        let closeoutPage = new CloseoutPage();
        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        closeoutPage.clickIndirectLaborStartButton();

        let value = 'NewName'
        closeoutIndirectLaborPage.enterValueInEstimatorDescription(value);

        closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public verifyCloseoutLaborIndirectLaborEditDescription(): any {

        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = closeoutIndirectLaborPage.returnEstimatorDescription();

        return result;

    };

    public closeoutLaborIndirectLaborTotalIndirectLaborHours(): any {

        let closeoutPage = new CloseoutPage();
        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();

        closeoutPage.clickIndirectLaborStartButton();

        let generalForemanHours = '11.111';
        closeoutIndirectLaborPage.enterValueInGeneralForemanHours(generalForemanHours);

        closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

        let projectManagerHours = '22.222';
        closeoutIndirectLaborPage.enterValueInProjectManagerHours(projectManagerHours);

        closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

        let estimatorHours = '33.333';
        closeoutIndirectLaborPage.enterValueInEstimatorHours(estimatorHours);

        closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();

    };

    public verifyCloseoutLaborIndirectLaborTotalIndirectLaborHours(): any {

        let closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
        
        let result = closeoutIndirectLaborPage.returnTotalIndirectLaborHours();

        return result;
        
    };

    public closeoutLaborBreakdownFactoringAddSystemBreakdown(): any {

        let closeoutPage = new CloseoutPage();
        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        closeoutPage.clickBreakdownFactoringStartButton();

        closeoutBreakdownFactoringPage.clickAddABreakdownButton();

        closeoutBreakdownFactoringPage.clickBreakdownDropdown();

        closeoutBreakdownFactoringPage.selectSystemBreakdown();

    };

    public verifyCloseoutLaborBreakdownFactoringAddSystemBreakdown(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = closeoutBreakdownFactoringPage.returnSystemBreakdownText();

        return result;

    };

    private helperToGetToBreakdownFactoringPage(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let systemsPicklistPage = new SystemsPicklistPage();
        let headerPage = new HeaderPage();
        let closeoutPage = new CloseoutPage();
        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        uploadDrawingsPage.clickContinueWithoutDrawingsLink();

        systemsPicklistPage.clickAddSystemsButton();

        systemsPicklistPage.selectChilledWaterReturnAddSystem();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveSystemButton();

        systemsPicklistPage.clickNextBeginTakeoffButton();

        headerPage.clickMenuOnTakeoffScreenButton();

        headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        closeoutPage.clickBreakdownFactoringStartButton();

        closeoutBreakdownFactoringPage.clickAddABreakdownButton()

        closeoutBreakdownFactoringPage.clickBreakdownDropdown();

        closeoutBreakdownFactoringPage.selectDrawingBreakdown();

    };

    public closeoutLaborBreakdownFactoringAddDrawingBreakdown(): any {
      
        this.helperToGetToBreakdownFactoringPage();        

    };

    public verifyCloseoutLaborBreakdownFactoringAddDrawingBreakdown(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = closeoutBreakdownFactoringPage.returnDrawingBreakdownText();

        return result;

    };

    public closeoutLaborBreakdownFactoringDeleteSystemBreakdown(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        this.closeoutLaborBreakdownFactoringAddSystemBreakdown();

        closeoutBreakdownFactoringPage.clickDeleteBreakdownTrashCanButton();

        closeoutBreakdownFactoringPage.clickRemoveBreakdownConfirmationButton();

    };

    public verifyCloseoutLaborBreakdownFactoringDeleteSystemBreakdown(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = closeoutBreakdownFactoringPage.returnIsSystemBreakdownTextPresent();

        return result;

    };

    public closeoutLaborBreakdownFactoringDeleteDrawingBreakdown(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        this.helperToGetToBreakdownFactoringPage();

        closeoutBreakdownFactoringPage.clickDeleteBreakdownTrashCanButton();

        closeoutBreakdownFactoringPage.clickRemoveBreakdownConfirmationButton();
        
    };

    public verifyCloseoutLaborBreakdownFactoringDeleteDrawingBreakdown(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = closeoutBreakdownFactoringPage.returnIsDrawingBreakdownTextPresent();

        return result;
    };

    public closeoutLaborBreakdownFactoringTotalGlobalHours(): any {

        let systemsPicklistPage = new SystemsPicklistPage();
        let ticksheetPage = new TicksheetPage();
        let headerPage = new HeaderPage();
        let closeoutPage = new CloseoutPage();
        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        systemsPicklistPage.clickAddSystemsButton();

        systemsPicklistPage.selectSanitaryWasteUnderGroundAddSystem();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveSystemButton();

        systemsPicklistPage.clickNextBeginTakeoffButton();

        ticksheetPage.clickStartTakeoffButton();

        ticksheetPage.clickPicklistDropdown();

        ticksheetPage.selectCastIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown();

        ticksheetPage.clickItemDescriptionsDropdown();

        ticksheetPage.selectSixteenthBendItemDescriptionDropdown();

        ticksheetPage.clickSizeDropdown();

        ticksheetPage.selectOneAndOneHalfForSixteenthBendSizeDropdown();

        let value = '10';
        ticksheetPage.enterValueInQuantityTextbox(value);

        ticksheetPage.clickCheckbox();        

        headerPage.clickMenuOnTakeoffScreenButton();

        headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

        closeoutPage.clickBreakdownFactoringStartButton();

        let globalFactorValue = '2.000';
        closeoutBreakdownFactoringPage.enterValueInGlobalFactorTextBox(globalFactorValue);

        closeoutBreakdownFactoringPage.clickOpenSpaceOnPage();

    };

    public verifyCloseoutLaborBreakdownFactoringTotalGlobalHours(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = closeoutBreakdownFactoringPage.returnTotalGlobalHours();

        return result;
        
    };

    public closeoutLaborBreakdownFactoringSwitchSystemDrawing(): any {

        let closeoutPage = new CloseoutPage();
        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

        closeoutPage.clickBreakdownFactoringStartButton();
        
        closeoutBreakdownFactoringPage.clickAddABreakdownButton();

        closeoutBreakdownFactoringPage.clickBreakdownDropdown();

        closeoutBreakdownFactoringPage.selectSystemBreakdown();

        closeoutBreakdownFactoringPage.clickBreakdownDropdown();

        closeoutBreakdownFactoringPage.selectDrawingBreakdown();

        closeoutBreakdownFactoringPage.clickSwitchBreakdownButton();

    };

    public verifyCloseoutLaborBreakdownFactoringSwitchSystemDrawing(): any {

        let closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
        
        let result = closeoutBreakdownFactoringPage.returnDrawingBreakdownText();

        return result;
    };

}; // end CloseoutHelper