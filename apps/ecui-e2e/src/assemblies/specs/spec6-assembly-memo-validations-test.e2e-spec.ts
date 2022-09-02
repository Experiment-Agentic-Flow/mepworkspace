import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';

const jsonCommon = require('../../common/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();

describe('Assembly memo validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Memo should be a free text field in which the user can type anything that he wants to', async () => {
    await createAssemblyPage.enterAssemblyMemo(jsonCommon.textInput.freeText);
    expect(createAssemblyPage.getAssemblyMemo()).toBe(jsonCommon.textInput.freeText);
  });
});
