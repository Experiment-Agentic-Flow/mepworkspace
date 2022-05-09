import { async } from 'q';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { CLCreationGlobals } from '../../../globals/cost-library-creation-global';
import { UserProfilePage } from '../../../userProfile/pages/user-profile.page';
import { WBSGlobals } from '../../../globals/wbs-global';
import { CostLibraryCardsPage } from '../../../costLibraryCards/pages/cost-library-cards.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { EstimateGridNavigationHelperUtil } from '../../utils/estimate-grid-navigation-helper.util';
import { ItemsPage } from '../../../itemsPage/pages/items-page.page';
import { CostLibraryCreationPage } from '../../../costLibraryCreationWizard/pages/cost-library-creation.page';
import { SystemLevelTablePage } from '../../../systemLevelTable/pages/system-level-table.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const costLibraryCardsPage = new CostLibraryCardsPage();
const estimateGridNavigationHelperUtil = new EstimateGridNavigationHelperUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('Validate active CL choice when persisted CL choice is offline', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 2, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(CLCreationGlobals.costCenterTextInputBar);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(WBSGlobals.wbsName);
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await estimateGridNavigationHelperUtil.navigateToAnEstimateByIndexAndClickAddItemsButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - If the persisted CL choice is offline, show the next possible entry in the list as the active choice', async () => {
    expect(await addEstimateItemDialogPage.getSelectedCLNameAddEstItemDialog()).toBe(
      jsonCommon.sampleCLAndWBSes.costLibrary
    );
  });
});
