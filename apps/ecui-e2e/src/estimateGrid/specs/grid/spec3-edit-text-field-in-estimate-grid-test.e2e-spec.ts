import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { protractor, browser } from "protractor";
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { async } from "q";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Edit text field in the estimate grid", async () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to edit the description by double clicking on an item description cell", async () => {
    await estimateGridPage.doubleClickOnAItemDescriptionEstGrid(0);
    const desc = await generateUniqueName(8);
    await browser.driver.switchTo().activeElement().sendKeys(desc, protractor.Key.TAB);
    expect(await estimateGridPage.getAnItemDescriptionOfAnEstItem(0)).toBe(desc);
  });

  it("Test02 - User should be able to over write an existing item description value when the respective cell has the tab focus", async () => {
    await estimateGridPage.clickItemDescriptionCell(1);
    const desc = await generateUniqueName(8);
    await browser.driver.switchTo().activeElement().sendKeys(desc, protractor.Key.ENTER);
    expect(await estimateGridPage.getAnItemDescriptionOfAnEstItem(1)).toBe(desc);
  });

  it("Test03 - Clicking away from the item description cell after editing the description should save the changes", async () => {
    // await estimateGridPage.clickItemDescriptionCell(2);
    const desc = await generateUniqueName(8);
    await browser.driver.switchTo().activeElement().sendKeys(desc);
    await estimateGridPage.clickItemDescriptionColumnHeader();
    expect(await estimateGridPage.getAnItemDescriptionOfAnEstItem(2)).toBe(desc);
  });

  it("Test04 - User should be able to clear an existing item description value by pressing delete key when the respective cell has the tab focus", async () => {
    await estimateGridPage.clickItemDescriptionCell(3);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    expect(await estimateGridPage.getAnItemDescriptionOfAnEstItem(3)).toBe('');
  });

  it("Test05 - User should be able to clear an existing item description value by pressing backspace key when the respective cell has the tab focus", async () => {
    await estimateGridPage.clickItemDescriptionCell(4);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateGridPage.getAnItemDescriptionOfAnEstItem(4)).toBe('');
  });

  it("Test06 - Item description cell must be no more than 300 characters long upon editing", async () => {
    await estimateGridPage.clickItemDescriptionCell(3);
    const desc = await generateUniqueName(350);
    await browser.driver.switchTo().activeElement().sendKeys(desc, protractor.Key.ENTER);
    expect(await estimateGridPage.iskeystrokeStopsUponReaching300CharactersInItemDescriptionCell(1)).toBe(true);
  });

  it("Test07 - Item description cell should accept a blank value upon editing", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.getAnItemDescriptionOfAnEstItem(4)).toBe(" ");
  });

  it("Test08 - Item description cell should accept alphanumeric values upon editing", async () => {
    await estimateGridPage.clickItemDescriptionCell(4);
    const desc = await generateUniqueName(15, "alphanumericCharacters");
    await browser.driver.switchTo().activeElement().sendKeys(desc, protractor.Key.TAB);
    expect(await estimateGridPage.getAnItemDescriptionOfAnEstItem(4)).toBe(desc);
  });

  it("Test09 - Item description cell should accept all the special characters upon editing", async () => {
    await estimateGridPage.clickItemDescriptionCell(4);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters, protractor.Key.TAB);
    expect(await estimateGridPage.getAnItemDescriptionOfAnEstItem(4)).toBe(jsonCommon.textInput.specialCharacters);
  });

  it("Test10 - Make sure that the changes are saved to the estimate grid", async () => {
    const descriptionChanges = await estimateGridPage.getListOfItemDescriptionFromEstGrid();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(descriptionChanges);
  });
});