import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Allowed characters check takeoff items pane', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
  });

  afterEach(async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Leading and trailing spaces should be trimmed from the description field', async () => {
    await addEstimateItemDialogPage.editTakeoffItemDescription(0, jsonCommon.textInput.leadingTrailingSpace);
    expect(await addEstimateItemDialogPage.getTakeoffItemDescription(0)).toBe(
      jsonCommon.expectedText.leadingTrailingSpace
    );
  });

  it('Test02 - Description field should accept alphanumeric characters', async () => {
    await addEstimateItemDialogPage.clearTakeoffItemDescriptionField(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(0, generateUniqueName(20, 'alphanumericCharacters'));
    expect(await addEstimateItemDialogPage.isTakeoffItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test03 - Description field should accept all the special characters', async () => {
    await addEstimateItemDialogPage.clearTakeoffItemDescriptionField(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(0, jsonCommon.textInput.specialCharacters);
    expect(await addEstimateItemDialogPage.isTakeoffItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });
});
