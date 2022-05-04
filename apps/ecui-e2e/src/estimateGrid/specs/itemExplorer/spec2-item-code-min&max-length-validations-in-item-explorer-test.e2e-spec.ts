import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { ItemExplorerPage } from '../../pages/item-explorer.page';
import { protractor, browser } from 'protractor';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { ItemExplorerGlobals } from '../../../globals/item-explorer-dialog-global';
import { AngularWaitBarrier } from 'blocking-proxy/built/lib/angular_wait_barrier';

const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const itemExplorerPage = new ItemExplorerPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonEstimateGridData = require('../../testData/data.json');

describe('Min & Max length validations for item code field', () => {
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
    await itemExplorerPage.getCode();
    await itemExplorerPage.clickCancelButton();
    await estimateGridPage.doubleClickOnRowHeaderCell(0);
  });

  afterAll(async () => {
    await itemExplorerPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Duplicate item codes should be allowed', async () => {
    await itemExplorerPage.editItemCode(ItemExplorerGlobals.itemCode);
    expect(await itemExplorerPage.isItemCodeFieldBorderBottomRed()).toBe(false);
  });

  it('Test02 - Make sure that item code field has no min length restrictions', async () => {
    await itemExplorerPage.editItemCode(generateUniqueName(1));
    expect(await itemExplorerPage.isItemCodeFieldBorderBottomRed()).toBe(false);
  });

  it('Test03 - Item code field should accept only 30 characters ', async () => {
    await itemExplorerPage.editItemCode(generateUniqueName(30));
    expect(await itemExplorerPage.isItemCodeFieldBorderBottomRed()).toBe(false);
  });

  it('Test04 - Item code field must accept no more than 30 characters long', async () => {
    await itemExplorerPage.editItemCode(generateUniqueName(35));
    expect(await itemExplorerPage.isItemCodeFieldBorderBottomRed()).toBe(true);
  });

  it('Test05 - Verify the max length error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemExplorerPage.getItemCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);
  });

  it('Test06 - When there is an error in the item code field, the user should be allowed to access other components in the dialog', async () => {
    const desc = await generateUniqueName(5);
    await itemExplorerPage.editItemDescription(desc);
    expect(await ItemExplorerGlobals.itemDescription).toBe(desc);
  });

  it('Test07 - When there is an error in the item code field, the apply button should be in the disabled state', async () => {
    expect(await itemExplorerPage.isApplyButtonEnabled()).toBe(false);
  });

  it('Test08 - On clearing the 31st character max length error message has to disappear ', async () => {
    await itemExplorerPage.clickItemCodeField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemExplorerPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test09- Apply button should get enabled as soon as the user rectifies the error in the item code field', async () => {
    expect(await itemExplorerPage.isApplyButtonEnabled()).toBe(true);
  });
});
