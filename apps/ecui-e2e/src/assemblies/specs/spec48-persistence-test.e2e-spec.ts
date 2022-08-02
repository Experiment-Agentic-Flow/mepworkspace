import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { CLCreationGlobals } from '../../globals/cost-library-creation-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createCLItems = new CreateCLItems();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();

const jsonCommon = require('../../common/testData/data.json');
describe('Validate WBS Card', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 1, 'm');
    await assembliesPage.clickAssembliesRadioButton();
    await createNewAssembliesUtil.createNewAssemblyAndAddDetailsToIt();
    await createAssemblyPage.clickCLNameBreadCrumb();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - All the assembly information entered during the creation of an assembly should be retained upon navigating back into the same assembly from the all assemblies page', async () => {
    expect(await createAssemblyPage.getAssemblyDetailsFromService(CLCreationGlobals.costLibraryName, AssemblyGlobals.assemblyName)).toEqual(AssemblyGlobals.assemblyDetails)
  });
});
