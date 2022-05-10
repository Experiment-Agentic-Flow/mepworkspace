import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { WBSGlobals } from '../../globals/wbs-global';
import { WBSTabHelperUtil } from '../../itemsPage/utils/wbs-tab-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const itemsPage = new ItemsPage();
const wbsTabHelperUtil = new WBSTabHelperUtil();

const jsonCommon = require('../../common/testData/data.json');
const jsonSystemLevelTableData = require('../../systemLevelTable/testData/data.json');

describe('Validate WBS Card', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createNewAssembliesUtil.createNewAssembly();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to associate an assembly to one or more WBSes', async () => {
    await itemsPage.addWBSAttributeToACLItem(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1);
    expect(await itemsPage.getSelectedWBSHierarchyFromTheWBSTab(jsonCommon.sampleCLAndWBSes.wbses[0])).toEqual(
      WBSGlobals.wbsHierarchy
    );
  });

  it('Test02 - The user should be able to unassign a WBS from the assembly', async () => {
    await wbsTabHelperUtil.resetWBSTypeDropdown(jsonCommon.sampleCLAndWBSes.wbses[0], 1);
    expect(await itemsPage.isAWBSTypeDropdownUnassigned(jsonCommon.sampleCLAndWBSes.wbses[0])).toBe(true);
  });
});
