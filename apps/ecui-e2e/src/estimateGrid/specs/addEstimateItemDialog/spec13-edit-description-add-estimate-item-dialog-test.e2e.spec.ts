import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { async } from 'q';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');

describe("Edit CL item's description in the takeoff pane", () => {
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
    await addEstimateItemDialogPage.getItemRowsCountFromTheMiddlePane();
    await addEstimateItemDialogPage.selectContiguousItemsFromTheMiddlePane(
      1,
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
    );
    await addEstimateItemDialogPage.dragAndDropSelectedItemsIntoTakeoffPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - User should be able to edit the description field', async () => {
    const desc: string = await generateUniqueName(4);
    await addEstimateItemDialogPage.editTakeoffItemDescription(0, desc);
    expect(await AddEstimateItemDialogGlobals.takeoffItemDescription).toBe(desc);
  });

  it('Test02 - The user should not be able to edit the takeoff item description by single clicking on it', async () => {
    await addEstimateItemDialogPage.singleClickTakeoffItemDescriptionField(1);
    expect(await addEstimateItemDialogPage.isTakeoffItemDescriptionFieldBorderBottomBlue(1)).toBe(false);
  });
});
