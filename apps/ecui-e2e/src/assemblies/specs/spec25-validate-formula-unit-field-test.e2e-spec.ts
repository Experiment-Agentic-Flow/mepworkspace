import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { EstimateCreationPage } from '../../estimateCreationWizard/pages/estimate-creation.page';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const estimateCreationPage = new EstimateCreationPage();

describe('Validate formula unit field in the edit item member pane', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickEditItemMemberFormulaTab();
    await createAssemblyPage.enterSearchTermIntoFormulaUnitEditItemMemberPane(generateUniqueName(5));
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be allowed to access other components in the page when there is an error in the unit field of Edit Item Member panel', async () => {
    const assemblyNameUpdated = generateUniqueName(8);
    await createAssemblyPage.editAssemblyName(assemblyNameUpdated);
    expect(AssemblyGlobals.assemblyName).toBe(assemblyNameUpdated);
  });

  it('Test02 - Changes made to the member unit in the Edit Item Member panel should get reflected in the unit column of the current row in the Assembly members card', async () => {
    await estimateCreationPage.clearTheUnitsField();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    expect(await createAssemblyPage.getFormulaUnitFromMemberItemRowByIndex(0)).toBe(await estimateCreationPage.getUnitsDropdownValue());
  });
});
