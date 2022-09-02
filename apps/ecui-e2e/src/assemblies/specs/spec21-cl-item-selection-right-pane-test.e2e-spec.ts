import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const createNewWBSUtil = new CreateNewWBSUtil();

const createCLItems = new CreateCLItems();

const jsonCommon = require('../../common/testData/data.json');

describe('Validate CL item selection in the right pane', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(2, 1, 1);
    await createNewLibraryUtil.createNewCLWithCLItems(WBSGlobals.wbsName, 2, 1, 2);
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(WBSGlobals.wbsName);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to select a CL item in the right pane by clicking on it', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.clickAnItemFromTheMiddlePane(0);
    expect(await addEstimateItemDialogPage.isItemSelectedInTheMiddlePane(0)).toBe(true);
  });

  it('Test02 - Other than the selected item the rest should be in the deselected state', async () => {
    expect(await addEstimateItemDialogPage.isItemSelectedInTheMiddlePane(1)).toBe(false);
  });

  it('Test03 - Add button should be enabled as soon as the user selects a CL item from the right pane', async () => {
    expect(await addEstimateItemDialogPage.isAddButtonEnabled()).toBe(true);
  });
});
