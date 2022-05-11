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

describe('Allowed characters check for description in item explorer', () => {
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
    await estimateGridPage.doubleClickOnRowHeaderCell(0);
  });

  afterAll(async () => {
    await itemExplorerPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Description field should accept alphanumeric characters ', async () => {
    await itemExplorerPage.editItemDescription(generateUniqueName(30, 'alphanumericCharacters'));
    expect(await itemExplorerPage.isItemDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it('Test02 - Description field should accept all the special characters ', async () => {
    await itemExplorerPage.editItemDescription(jsonCommon.textInput.specialCharacters);
    expect(await itemExplorerPage.isItemDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it('Test03 - Leading and trailing spaces entered into the description field should get trimmed ', async () => {
    await itemExplorerPage.editItemDescription(jsonCommon.textInput.leadingTrailingSpace);
    expect(await ItemExplorerGlobals.itemDescription).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });
});
