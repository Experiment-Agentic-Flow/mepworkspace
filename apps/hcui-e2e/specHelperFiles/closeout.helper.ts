// import { browser } from 'protractor/built';
// import { CloseoutBreakdownFactoringPage } from '../../../common_e2e_files/pages/closeout/closeout-breakdown-factoring.page';
// import { CloseoutDirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-direct-labor.page';
// import { CloseoutIndirectLaborPage } from '../../../common_e2e_files/pages/closeout/closeout-indirect-labor.page';
// import { CloseoutPage } from '../../../common_e2e_files/pages/closeout/closeout.page';
// import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';
// import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
// import { SummaryPage } from '../../../common_e2e_files/pages/summary/summary.page';
// import { TakeoffSideMenuPage } from '../../../common_e2e_files/pages/takeoff/takeoff-side-menu.page';
// import { TicksheetPage } from '../../../common_e2e_files/pages/ticksheet/ticksheet.page';
// import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';
// import { MenuPage } from '../../../common_e2e_files/pages/ui-common/menu.page';
// import { AnnotationHelper } from '../../../common_e2e_files/utils/annotationHelper.util';

// export var _annotationHelper: AnnotationHelper = new AnnotationHelper();
// export var _closeoutBreakdownFactoringPage: CloseoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
// export var _closeoutDirectLaborPage: CloseoutDirectLaborPage = new CloseoutDirectLaborPage();
// export var _closeoutIndirectLaborPage: CloseoutIndirectLaborPage = new CloseoutIndirectLaborPage();
// export var _closeoutPage: CloseoutPage = new CloseoutPage();
// export var _headerPage: HeaderPage = new HeaderPage();
// export var _menuPage: MenuPage = new MenuPage();
// export var _summaryPage: SummaryPage = new SummaryPage();
// export var _systemsPicklistPage = new SystemsPicklistPage();
// export var _takeoffSideMenuPage: TakeoffSideMenuPage = new TakeoffSideMenuPage();
// export var _ticksheetPage: TicksheetPage = new TicksheetPage();
// export var _uploadDrawingsPage: UploadDrawingsPage = new UploadDrawingsPage();

// export class CloseoutHelper {
//   public async closeoutLabor(): Promise<any> {
//     await _menuPage.clickCloseoutLink();
//   }

//   public async closeoutLaborDirectLabor(): Promise<any> {
//     await _closeoutPage.clickDirectLaborStartButton();
//     await _closeoutDirectLaborPage.clickRateTableDropdown();
//     await _closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
//   }

//   public async closeoutLaborDirectLaborBlendedRateSwitchUse(): Promise<any> {
//     await _menuPage.clickTakeoffLink();
//     await _headerPage.clickMenuOnTakeoffScreenButton();
//     await _headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
//     await _closeoutPage.clickDirectLaborStartButton();
//     await _closeoutDirectLaborPage.enterValueInAverageCrewRateCostTextBox(123);
//     await _closeoutDirectLaborPage.clickOutsideGrid();
//   }

//   private async sharedStepsForCloseoutDirectLaborCrewRate(): Promise<any> {
//     await _menuPage.clickSummaryLink();
//     await _summaryPage.clickNextCloseoutButton();
//     await _closeoutPage.clickDirectLaborStartButton();
//   }

//   public async closeoutLaborDirectLaborCrewRateDefaultOption(): Promise<any> {
//     await this.sharedStepsForCloseoutDirectLaborCrewRate();
//     await _closeoutDirectLaborPage.clickRateTableDropdown();
//     await _closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
//     await _closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(123);
//     await _closeoutDirectLaborPage.clickCenterGrid();
//   }

//   public async closeoutLaborDirectLaborCrewRateSwitchUse(): Promise<any> {
//     await this.sharedStepsForCloseoutDirectLaborCrewRate();
//     await _closeoutDirectLaborPage.clickRateTableDropdown();
//     await _closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
//     await _closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(123);
//     await _closeoutDirectLaborPage.clickCenterGrid();
//   }

//   public async closeoutLaborDirectLaborCrewRateSwitchCancel(): Promise<any> {
//     await _menuPage.clickSystemsLink();
//     await _menuPage.clickCloseoutLink();
//     await _closeoutPage.clickDirectLaborStartButton();
//     await _closeoutDirectLaborPage.clickCenterGrid();
//     await _closeoutDirectLaborPage.clickRateTableDropdown();
//     await _closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
//     await _closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(123);
//     await _closeoutDirectLaborPage.clickCenterGrid();
//   }

//   public async helperMethodToCreateTakeoff(): Promise<any> {
//     await _systemsPicklistPage.clickNextBeginTakeoffButton();
//     await _takeoffSideMenuPage.clickSetScaleDropdownEditorIcon();
//     await _takeoffSideMenuPage.clickOneEigthEqualOneFootScaleDropdown();
//     await _takeoffSideMenuPage.clickSetScaleButton();
//     await _takeoffSideMenuPage.clickStartTakeoffButton();
//     await _takeoffSideMenuPage.clickCopperTypeLPressDropdownItem();
//     await _takeoffSideMenuPage.clickUnionPxPM2960DropdownItem();
//     await _takeoffSideMenuPage.clickSizeOfOneAndOneHalfDropdownItem();
//     // ERROR: first click on the canvas does not appear
//     await _annotationHelper.moveMouseToXYCoordLeftClick(480, 200);
//     await _annotationHelper.moveMouseToXYCoordLeftClick(500, 200);
//     await _annotationHelper.moveMouseToXYCoordLeftClick(600, 200);
//     await _annotationHelper.endRun();
//     // had to add extra click on screen to get the spinner of death to stop
//     await _annotationHelper.moveMouseToXYCoordLeftClick(485, 205);
//     await _takeoffSideMenuPage.clickNextSummaryButton();
//   }

//   public async closeoutLaborDirectLaborCrewRateEditValues(): Promise<any> {
//     await this.helperMethodToCreateTakeoff();
//     await _summaryPage.clickNextCloseoutButton();
//     await _closeoutPage.clickDirectLaborStartButton();
//     await _closeoutDirectLaborPage.clickRateTableDropdown();
//     await _closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
//     await _closeoutDirectLaborPage.enterValueInEditForemanTitleTextBox('Foreman New Name');
//   }

//   private async helperMethodToEnterForemanDirectLaborData(
//     foremanQuantity,
//     foremanCost,
//     foremanBurden,
//     foremanFringe
//   ): Promise<any> {
//     await browser.sleep(2000);
//     await _closeoutDirectLaborPage.enterValueInForemanQuantityTextBox(foremanQuantity);
//     await _closeoutDirectLaborPage.enterValueInForemanCostTextBox(foremanCost);
//     await _closeoutDirectLaborPage.enterValueInForemanBurdenTextBox(foremanBurden);
//     await _closeoutDirectLaborPage.enterValueInForemanFringeTextBox(foremanFringe);
//     await browser.sleep(2000);
//   }

//   private async helperMethodToEnterJourneymanDirectLaborData(
//     journeymanQuantity,
//     journeymanCost,
//     journeymanBurden,
//     journeymanFringe
//   ): Promise<any> {
//     await browser.sleep(2000);
//     await _closeoutDirectLaborPage.enterValueInJourneymanQuantityTextBox(journeymanQuantity);
//     await _closeoutDirectLaborPage.enterValueInJourneymanCostTextBox(journeymanCost);
//     await _closeoutDirectLaborPage.enterValueInJourneymanBurdenTextBox(journeymanBurden);
//     await _closeoutDirectLaborPage.enterValueInJourneymanFringeTextBox(journeymanFringe);
//     await browser.sleep(2000);
//   }

//   public async closeoutLaborDirectLaborCalculationsLineTotals(): Promise<any> {
//     await _closeoutPage.clickDirectLaborStartButton();
//     await _closeoutDirectLaborPage.clickRateTableDropdown();
//     await _closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
//     await this.helperMethodToEnterForemanDirectLaborData('1', '1.11', '2.222', '3.33');
//   }

//   public async closeoutLaborDirectLaborCalculationsCrewCostPerHour(): Promise<any> {
//     await _closeoutPage.clickDirectLaborStartButton();
//     await _closeoutDirectLaborPage.clickRateTableDropdown();
//     await _closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
//     await this.helperMethodToEnterForemanDirectLaborData('1', '2.22', '3.333', '4.44');
//     await this.helperMethodToEnterJourneymanDirectLaborData('5', '6.66', '7.777', '8.88');
//   }

//   public async helperMethodToCreateTickSheet(quantityValue, quantityValue2): Promise<any> {
//     await _uploadDrawingsPage.clickContinueWithoutDrawingsLink();
//     await _uploadDrawingsPage.clickNextSelectSystemsButton();
//     await _systemsPicklistPage.clickAddSystemsButton();
//     await _systemsPicklistPage.selectChilledWaterReturnAddSystem();
//     await _systemsPicklistPage.clickCreateNewSystemButton();
//     await _systemsPicklistPage.clickAddThisSystemButton();
//     await _systemsPicklistPage.clickNextBeginTakeoffButton();
//     await _ticksheetPage.clickStartTakeoffButton();
//     await _ticksheetPage.selectCopperTypeL955SolderedPicklistDropdown();
//     await _ticksheetPage.selectCap619AirChamberFittingX6ItemDescriptionDropdown();
//     await _ticksheetPage.enterValueInQuantityTextbox(quantityValue);
//     await _ticksheetPage.clickDoneButton();
//     await _ticksheetPage.selectCap617TubeCapCItemDescriptionDropdown();
//     await _ticksheetPage.enterValueInQuantityTextbox(quantityValue2);
//     await _ticksheetPage.clickDoneButton();
//   }

//   public async closeoutLaborDirectLaborCalculationsHoursTotal(): Promise<any> {
//     await this.helperMethodToCreateTickSheet('123', '1234');
//     await _headerPage.clickMenuOnTakeoffScreenButton();
//     await _headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
//     await _closeoutPage.clickDirectLaborStartButton();
//   }

//   public async closeoutLaborDirectLaborCalculationsLaborCostTotal(): Promise<any> {
//     await this.closeoutLaborDirectLaborCalculationsHoursTotal();
//     await _closeoutDirectLaborPage.clickRateTableDropdown();
//     await _closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
//     await this.helperMethodToEnterForemanDirectLaborData('11', '22.22', '33.333', '44.44');
//     await this.helperMethodToEnterJourneymanDirectLaborData('4', '3.00', '2.000', '1');
//   }

//   public async closeoutLaborDirectLaborFooterNavigationLabor(): Promise<any> {
//     await _menuPage.clickCloseoutLink();
//     await _closeoutPage.clickDirectLaborStartButton();
//     await _closeoutDirectLaborPage.clickLaborButton();
//   }

//   public async closeoutLaborIndirectLabor(): Promise<any> {
//     await _uploadDrawingsPage.clickNextScheduleItemsButton();
//     await _uploadDrawingsPage.clickNextSelectSystemsButton();
//     await _systemsPicklistPage.clickAddSystemsButton();
//     await _systemsPicklistPage.selectChilledWaterReturnAddSystem();
//     await _systemsPicklistPage.clickCreateNewSystemButton();
//     await _systemsPicklistPage.clickAddThisSystemButton();
//     await _systemsPicklistPage.clickNextBeginTakeoffButton();
//     await _headerPage.clickMenuOnTakeoffScreenButton();
//     await _headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
//     await _closeoutPage.clickIndirectLaborStartButton();
//   }

//   public async closeoutLaborBreakdownFactoring(): Promise<any> {
//     await _summaryPage.clickNextCloseoutButton();
//     await _closeoutPage.clickBreakdownFactoringStartButton();
//   }

//   public async closeoutLaborIndirectLaborAddIndirectLabor(): Promise<any> {
//     await _closeoutPage.clickIndirectLaborStartButton();
//     await _closeoutIndirectLaborPage.clickAddIndirectLaborButton();
//     await _closeoutIndirectLaborPage.enterValueInNewAddIndirectLaborDescription('Add Indirect Labor Description');
//     await _closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();
//   }

//   public async closeoutLaborIndirectLaborDeleteIndirectLabor(): Promise<any> {
//     await _closeoutPage.clickIndirectLaborStartButton();
//     await _closeoutIndirectLaborPage.clickDeleteEstimatorTrashCan();
//   }

//   public async closeoutLaborIndirectLaborEditDescription(): Promise<any> {
//     await _closeoutPage.clickIndirectLaborStartButton();
//     await _closeoutIndirectLaborPage.enterValueInEstimatorDescription('NewName');
//     await _closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();
//   }

//   public async closeoutLaborIndirectLaborTotalIndirectLaborHours(): Promise<any> {
//     await _closeoutPage.clickIndirectLaborStartButton();
//     await _closeoutIndirectLaborPage.enterValueInGeneralForemanHours('11.111');
//     await _closeoutIndirectLaborPage.enterValueInProjectManagerHours('22.222');
//     await _closeoutIndirectLaborPage.enterValueInEstimatorHours('33.333');
//     await _closeoutIndirectLaborPage.clickSpaceOffToTheRightOfGrid();
//     await browser.sleep(2000);
//   }

//   public async closeoutLaborBreakdownFactoringAddSystemBreakdown(): Promise<any> {
//     await _closeoutPage.clickBreakdownFactoringStartButton();
//     await _closeoutBreakdownFactoringPage.clickAddABreakdownButton();
//     await _closeoutBreakdownFactoringPage.clickBreakdownDropdown();
//     await _closeoutBreakdownFactoringPage.selectSystemBreakdown();
//   }

//   private async helperToGetToBreakdownFactoringPage(): Promise<any> {
//     await _uploadDrawingsPage.clickContinueWithoutDrawingsLink();
//     await _uploadDrawingsPage.clickNextSelectSystemsButton();
//     await _systemsPicklistPage.clickAddSystemsButton();
//     await _systemsPicklistPage.selectChilledWaterReturnAddSystem();
//     await browser.sleep(2000);
//     await _systemsPicklistPage.clickCreateNewSystemButton();
//     await _systemsPicklistPage.clickAddThisSystemButton();
//     await _systemsPicklistPage.clickNextBeginTakeoffButton();
//     await _headerPage.clickMenuOnTakeoffScreenButton();
//     await _headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
//     await _closeoutPage.clickBreakdownFactoringStartButton();
//     await _closeoutBreakdownFactoringPage.clickAddABreakdownButton();
//     await _closeoutBreakdownFactoringPage.clickBreakdownDropdown();
//     await _closeoutBreakdownFactoringPage.selectDrawingBreakdown();
//   }

//   public async closeoutLaborBreakdownFactoringAddDrawingBreakdown(): Promise<any> {
//     await this.helperToGetToBreakdownFactoringPage();
//   }

//   public async closeoutLaborBreakdownFactoringDeleteSystemBreakdown(): Promise<any> {
//     await this.closeoutLaborBreakdownFactoringAddSystemBreakdown();
//     await _closeoutBreakdownFactoringPage.clickDeleteBreakdownTrashCanButton();
//     await _closeoutBreakdownFactoringPage.clickRemoveBreakdownConfirmationButton();
//   }

//   public async closeoutLaborBreakdownFactoringDeleteDrawingBreakdown(): Promise<any> {
//     await this.helperToGetToBreakdownFactoringPage();
//     await _closeoutBreakdownFactoringPage.clickDeleteBreakdownTrashCanButton();
//     await _closeoutBreakdownFactoringPage.clickRemoveBreakdownConfirmationButton();
//   }

//   public async closeoutLaborBreakdownFactoringTotalGlobalHours(): Promise<any> {
//     await _uploadDrawingsPage.clickNextSelectSystemsButton();
//     await _systemsPicklistPage.clickAddSystemsButton();
//     await _systemsPicklistPage.selectSanitaryWasteUnderGroundAddSystem();
//     await browser.sleep(2000);
//     await _systemsPicklistPage.clickCreateNewSystemButton();
//     await _systemsPicklistPage.clickAddThisSystemButton();
//     await _systemsPicklistPage.clickNextBeginTakeoffButton();
//     await browser.sleep(2000);
//     await _ticksheetPage.clickStartTakeoffButton();
//     await _ticksheetPage.selectCastIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown();
//     await _ticksheetPage.selectSixteenthBendItemDescriptionDropdown();
//     await _ticksheetPage.selectOneAndOneHalfForSixteenthBendSizeDropdown();
//     await _ticksheetPage.enterValueInQuantityTextbox('10');
//     await _ticksheetPage.clickDoneButton();
//     await _headerPage.clickMenuOnTakeoffScreenButton();
//     await _headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();
//     await _closeoutPage.clickBreakdownFactoringStartButton();
//     await _closeoutBreakdownFactoringPage.enterValueInGlobalFactorTextBox('2.000');
//     await _closeoutBreakdownFactoringPage.clickOpenSpaceOnPage();
//     await browser.sleep(2000);
//   }

//   public async closeoutLaborBreakdownFactoringSwitchSystemDrawing(): Promise<any> {
//     await _closeoutPage.clickBreakdownFactoringStartButton();
//     await _closeoutBreakdownFactoringPage.clickAddABreakdownButton();
//     await _closeoutBreakdownFactoringPage.clickBreakdownDropdown();
//     await browser.sleep(1000);
//     await _closeoutBreakdownFactoringPage.selectSystemBreakdown();
//     await _closeoutBreakdownFactoringPage.clickBreakdownDropdown();
//     await _closeoutBreakdownFactoringPage.selectDrawingBreakdown();
//   }
// } // end CloseoutHelper
