import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { NavigateToCLUtil } from '../../costLibraryCards/utils/navigation-helper.util';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const assembliesPage = new AssembliesPage();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const navigateToCLUtil = new NavigateToCLUtil();
const createNewWBSUtil = new CreateNewWBSUtil();

const jsonCommon = require('../../common/testData/data.json');

describe('User navigates again to the same assembly validation', () => {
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
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await assembliesPage.clickAssembliesRadioButton();
    await assembliesPage.navigateToNewlyCreatedAssembly();
    await createAssemblyPage.selectMemberRowByIndex(0);
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The left pane should be initialized when the user navigates again to the same assembly after leaving away from the assembly', async () => {
    expect(await addEstimateItemDialogPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });

  it('Test02 - The right pane should be blank when the user navigates again to the same assembly after leaving away from the assembly', async () => {
    expect(await addEstimateItemDialogPage.getItemRowsCountFromTheMiddlePane()).toEqual(0);
  });
});
