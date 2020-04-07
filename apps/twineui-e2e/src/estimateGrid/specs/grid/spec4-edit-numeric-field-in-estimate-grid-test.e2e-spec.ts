import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { protractor, browser } from "protractor";
import { async } from "q";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateGridGlobals } from "../../../.././../../apps/twineui-e2e/src/globals/estimate-grid-globals";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

let newQuantity: number;
let newLaborHours: number;
let newMaterialPrice: number;

newQuantity = Number.parseInt(generateUniqueName(1, 'numeric'));
newLaborHours = Number.parseInt(generateUniqueName(1, 'numeric'));
newMaterialPrice = Number.parseInt(generateUniqueName(1, 'numeric'));

describe("Edit Numeric cell in the estimate grid", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to edit the takeoff quantity by double clicking on the respective cell", async () => {
    await estimateGridPage.editTakeoffQuantityByDoubleClickingOnIt(3, newQuantity);
    expect(await estimateGridPage.getTakeoffQuantityValueOfAnEstItem(3)).toEqual(newQuantity);
  });

  it("Test02 - Labor Total of an estimate item should be the value of quantity multiplied by Labor Hours", async () => {
    expect(await EstimateGridGlobals.laborTotalItemValue).toEqual(newQuantity * EstimateGridGlobals.laborHoursItemValue);
  });

  it("Test03 - Material Total of an estimate item should be the value of quantity multiplied by Material Price", async () => {
    expect(await EstimateGridGlobals.materialTotalItemValue).toEqual(newQuantity * EstimateGridGlobals.materialPriceItemValue);
  });

  it("Test04 - User should be able to over write an existing labor hours value of an estimate item when the respective cell has the tab focus", async () => {
    await estimateGridPage.editLaborHoursOfAnEstimateItemByClickingOnIt(4, newLaborHours);
    expect(await estimateGridPage.getLaborHoursValueOfAnEstItem(4)).toEqual(newLaborHours);
  });

  it("Test05 - Labor Total of an estimate item should be the value of quantity multiplied by new labor hours value entered by the user", async () => {
    expect(await EstimateGridGlobals.laborTotalItemValue).toEqual(EstimateGridGlobals.takeoffQuantityItemValue * newLaborHours);
  });

  it("Test06 - Clicking away from the material price value of an estimate item after editing the value should save the changes to the grid", async () => {
    await estimateGridPage.clickMaterialPriceCell(4);
    await browser.driver.switchTo().activeElement().sendKeys(newMaterialPrice);
    await estimateGridPage.clickItemDescriptionColumnHeader();
    expect(await estimateGridPage.getMaterialPriceValueOfAnEstItem(4)).toEqual(newMaterialPrice);
  });

  it("Test07 - Material Total of an estimate item should be the value of quantity multiplied by mew material price value entered by the user", async () => {
    expect(await estimateGridPage.getMaterialTotalValueOfAnEstItem(4)).toEqual(EstimateGridGlobals.takeoffQuantityItemValue * newMaterialPrice);
  });

  it("Test08 - Previous applicable value has to be retained upon clearing the numeric input and tabbing away from it", async () => {
    await estimateGridPage.doubleClickOnMaterialPriceOfEstItem(4);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_LEFT), protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.getMaterialPriceValueOfAnEstItem(4)).toEqual(newMaterialPrice);
  });

  it("Test09 - Previous applicable value has to be retained upon tabbing away from the numeric cell after enter some unsupported special characters", async () => {
    await estimateGridPage.doubleClickOnMaterialPriceOfEstItem(4);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_LEFT), protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys("-+.eE", protractor.Key.TAB);
    expect(await estimateGridPage.getMaterialPriceValueOfAnEstItem(4)).toEqual(newMaterialPrice);
  });
  
});