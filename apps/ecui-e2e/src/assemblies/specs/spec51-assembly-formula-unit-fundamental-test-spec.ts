import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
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

describe('Assembly Formula Unit Fundamental Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createNewAssembliesUtil.createNewAssembly();
    await addVariableUtil.addVariable('cm');
    await createAssemblyPage.clickAssemblyFormulaCheckBox();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - In the Assembly Formula unit drop down, none of the unit should be in the selected state by default', async () => {
    await expect(createAssemblyPage.getAssemblyFormulaUnit()).toBe('');
  });

  it('Test02 - The user should be able to select an unit from the formula unit drop down', async () => {
    await createAssemblyPage.selectAssemblyFormulaUnit('sqft');
    await createAssemblyPage.getAssemblyFormulaUnit();
    await expect(AssemblyGlobals.assemblyHeaderFormulaUnit).toBe('sqft');
  });

  it('Test03 - Incorrect unit error message should be displayed underneath the assembly formula definition only when there is valid assembly formula defined', async () => {
    expect(await createAssemblyPage.isFormulaDefintionErrorHintDisplayed()).toBe(false);
  });

  it('Test04 - Assembly formula definition has to validated every time when the user turn on the Assembly Formula checkbox', async () => {
    await createAssemblyPage.editFormulaDefinition(AssemblyGlobals.variableName, false);
    await createAssemblyPage.clickAssemblyFormulaCheckBox();
    await createAssemblyPage.clickAssemblyFormulaCheckBox();
    expect(await createAssemblyPage.isFormulaDefintionErrorHintDisplayed()).toBe(true);
  });
});
