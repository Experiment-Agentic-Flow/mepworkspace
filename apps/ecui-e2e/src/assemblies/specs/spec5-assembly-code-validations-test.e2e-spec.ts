import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();

describe('Assembly code validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.enterAssemblyCode(generateUniqueName(31));
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be allowed to access other components in the page when there is an error in the assembly code field', async () => {
    const updatedAssemblyName = generateUniqueName(8);
    await createAssemblyPage.editAssemblyName(updatedAssemblyName);
    expect(AssemblyGlobals.assemblyName).toBe(updatedAssemblyName);
  });
});
