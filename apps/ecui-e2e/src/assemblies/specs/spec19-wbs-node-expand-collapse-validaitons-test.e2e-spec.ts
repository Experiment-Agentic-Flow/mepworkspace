import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonCommon = require('../../common/testData/data.json');

describe('WBS node expand collapse validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryAndAssociateAllTheOnlineWBSesToIt();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking the expand/collapse icon in the WBS tree should expand the respective node', async () => {
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(2);
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(2)).toBe(true);
  });

  it('Test02 - The user can have any number of WBS hierarchies in the expanded state in the left pane', async () => {
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(4);
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(4)).toBe(true);
  });

  it('Test03 - Make sure that the initially expanded node remains to be in the expanded state', async () => {
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(2)).toBe(true);
  });

  it('Test04 - The user should be able to collapse the WBS node by clicking the corresponding expand/collapse icon', async () => {
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(2);
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(2)).toBe(false);
  });

  it('Test05 - Each WBS node should expand in the order in which it was collapsed', async () => {
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(2);
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(4)).toBe(true);
  });
});
