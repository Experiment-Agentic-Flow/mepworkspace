import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { async } from 'q';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('Selecting an attribute from Add Attribute listbox', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to add new WBS attribute by clicking the desired WBS from the Add Attribute listbox', async () => {
    await addEstimateItemDialogPage.clickAddAttributesButton();
    await addEstimateItemDialogPage.selectAnAttributeFromAttributesList(jsonCommon.sampleCLAndWBSes.wbses[1]);
    expect(
      await addEstimateItemDialogPage.isSelectedAttributeAddedToTheAddAttributesSection(
        jsonCommon.sampleCLAndWBSes.wbses[1]
      )
    ).toBe(true);
  });

  it('Test02 - The newly added WBS attribute should be in the expanded state', async () => {
    expect(await addEstimateItemDialogPage.isNewlyAddedWBSAttributeRowExpanded()).toBe(true);
  });

  it('Test03 - Primary WBS level dropdown list should be visible to the user as soon as the user adds an attribute', async () => {
    expect(await addEstimateItemDialogPage.isWBSTypeDropdownListDisplayed()).toBe(true);
  });

  it('Test04 - In the expanded state, WBS attribute should have a trash icon adjacent to the WBS header name', async () => {
    expect(await addEstimateItemDialogPage.isDeleteIconDisplayedForNewlyAddedAttribute()).toBe(true);
  });

  it('Test05 - Every time the user adds a new WBS attribute the attributes count should be incremented by one', async () => {
    expect(await addEstimateItemDialogPage.getAttributesCountFromHeader()).toEqual(1);
  });

  it('Test06 - Selected attribute should have a checkmark to the right of it in the add attribute listbox', async () => {
    await addEstimateItemDialogPage.clickAddAttributesButton();
    expect(
      await addEstimateItemDialogPage.isCheckMarkDisplayedForSelectedAttribute(jsonCommon.sampleCLAndWBSes.wbses[1])
    ).toBe(true);
  });
});
