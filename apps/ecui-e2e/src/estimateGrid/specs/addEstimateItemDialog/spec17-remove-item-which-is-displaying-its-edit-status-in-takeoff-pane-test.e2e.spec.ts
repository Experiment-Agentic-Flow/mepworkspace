import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Remove item which is displaying its edit status in takeoff pane ', () => {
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
    await addEstimateItemDialogPage.editTakeoffItemDescription(0, generateUniqueName(301));
  });

  beforeEach(async () => {});

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to remove an item from the takeoff pane by clicking on the corresponding remove icon', async () => {
    await addEstimateItemDialogPage.removeAllItemsFromTheTakeoffPane();
    expect(await addEstimateItemDialogPage.getListOfItemsInTheTakeoffPane()).toEqual([]);
  });
});
