import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { ItemExplorerPage } from '../../pages/item-explorer.page';
import { protractor, browser } from 'protractor';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { ItemExplorerGlobals } from '../../../globals/item-explorer-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const itemExplorerPage = new ItemExplorerPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonEstimateGridData = require('../../testData/data.json');

describe('Min & Max length validations for description field', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.doubleClickOnRowHeaderCell(1);
    await itemExplorerPage.getDescription();
    await itemExplorerPage.clickCancelButton();
    await estimateGridPage.doubleClickOnRowHeaderCell(0);
  });

  afterAll(async () => {
    await itemExplorerPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Duplicate item description should be allowed', async () => {
    await itemExplorerPage.editItemDescription(ItemExplorerGlobals.itemDescription);
    expect(await itemExplorerPage.isItemDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it('Test02 - Make sure that description field has no min length restrictions', async () => {
    await itemExplorerPage.editItemDescription(generateUniqueName(1));
    expect(await itemExplorerPage.isItemDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it('Test03 - Description field should accept only 300 characters ', async () => {
    await itemExplorerPage.editItemDescription(generateUniqueName(300));
    expect(await itemExplorerPage.isItemDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it('Test04 - Description field must accept no more than 300 characters long', async () => {
    await itemExplorerPage.editItemDescription(generateUniqueName(301));
    expect(await itemExplorerPage.isItemDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it('Test05 - Verify the max length error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemExplorerPage.getItemDescriptionErrorString()).toBe(jsonCommon.errorString.maxLength300char);
  });

  it('Test06 - When there is an error in the item description field, the user should be allowed to access other components in the dialog', async () => {
    const code = await generateUniqueName(5);
    await itemExplorerPage.editItemCode(code);
    expect(await ItemExplorerGlobals.itemCode).toBe(code);
  });

  it('Test07 - When there is an error in the item description field, the apply button should be in the disabled state', async () => {
    expect(await itemExplorerPage.isApplyButtonEnabled()).toBe(false);
  });

  it('Test08 - On clearing the 301st character max length error message has to disappear ', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_RIGHT, protractor.Key.BACK_SPACE);
    expect(await itemExplorerPage.isItemDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it('Test09- Apply button should get enabled as soon as the user rectifies the error in the item description field', async () => {
    expect(await itemExplorerPage.isApplyButtonEnabled()).toBe(true);
  });
});
