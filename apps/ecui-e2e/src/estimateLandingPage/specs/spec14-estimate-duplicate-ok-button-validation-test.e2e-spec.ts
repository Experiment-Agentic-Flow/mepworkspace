import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { DeleteEstimatesUtil } from '../utils/delete-estimate-helper.util';
import { EstimateLandingPage } from '../pages/estimate-landing-page.page';
import { browser, protractor } from 'protractor';
import { EstimateCreationGlobals } from '../../globals/estimate-creation-global';
import { EstimateGridPage } from '../../estimateGrid/pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { NavigateToAnEstimateUtil } from '../utils/navigation-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateLandingPage = new EstimateLandingPage();
const estimateGridPage = new EstimateGridPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonCommon = require('../../common/testData/data.json');

let estimateGridDetails: {}[] = [{}];

describe('Estimate duplicate modal ok button validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(1);
    await addEstimateItemDialogPage.clickAddButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    estimateGridDetails = await estimateGridPage.getEstimateDetailsFromService(EstimateCreationGlobals.estimateName);
    await estimateLandingPage.clickEstimateMoreDuplicateOption(0, 0);
  });

  it('Test01 - Duplicate estimate gets created upon clicking on the Ok button in the Duplicate Estimate modal', async () => {
    await estimateLandingPage.clickEstimateDeleteConfModalDeleteButton();
    expect(await estimateLandingPage.getEstimatesCount()).toBe(2);
  });

  it('Test02 - The duplicated estimate should be the exact replica of the original estimate from which the duplication was made', async () => {
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    expect(await estimateGridPage.getEstimateDetailsFromService(EstimateCreationGlobals.estimateName + '_1')).toEqual(estimateGridDetails);
  });
});
