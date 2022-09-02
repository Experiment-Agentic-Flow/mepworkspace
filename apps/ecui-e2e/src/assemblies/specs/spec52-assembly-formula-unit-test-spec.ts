import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const addVariableUtil = new AddVariablesUtil();

const jsonCommon = require('../../common/testData/data.json');

let var1Name = '';
let var2Name = '';

describe('Validate Assembly Formula Unit', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createNewAssembliesUtil.createNewAssembly();
    await addVariableUtil.addVariable('lnft');
    var1Name = AssemblyGlobals.variableName;
    await addVariableUtil.addVariable('lnyd');
    var2Name = AssemblyGlobals.variableName;
    await createAssemblyPage.clickAssemblyMemberCheckBox();
    await createAssemblyPage.clickWBSCheckBox();
    await createAssemblyPage.clickAssemblyFormulaCheckBox();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Validate assembly formula unit', async () => {
    expect(await createAssemblyPage.isFormulaUnitConversionWorkingAsExpected(var1Name, var2Name, false)).toBe(true);
  });
});
