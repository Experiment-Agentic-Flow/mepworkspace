import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser, protractor } from 'protractor';
import { CreateCLItems } from '../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util';
import { AddMemberUtil } from '../utils/add-member-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { AddVariablesUtil } from '../utils/add-variable-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createCLItems = new CreateCLItems();
const addMemberUtil = new AddMemberUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const addVariableUtil = new AddVariablesUtil();

const jsonCommon = require('../../common/testData/data.json');

describe('Member Formula Unit Fundamental Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(jsonCommon.sampleCLAndWBSes.wbses[0], 3, 1, 1, 'm');
    await createNewAssembliesUtil.createNewAssembly();
    await addMemberUtil.openAddToAssemblyDialog();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addMemberUtil.selectItemsFromTheRightPaneAndAddToAssembly();
    await addVariableUtil.addVariable('cm');
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Formula unit column in the member row should be populated with the unit of the CL item that was selected from Add to Assembly dialog', async () => {
    expect(await createAssemblyPage.getFormulaUnitFromMemberItemRowByIndex(0)).toBe('m')
  });

  it('Test02 - Unit drop down in the formula tab of edit item member pane should be populated with the unit of the CL item that was selected from Add to Assembly dialog', async () => {
    await createAssemblyPage.selectMemberRowByIndex(0);
    await createAssemblyPage.clickEditItemMemberFormulaTab();
    expect(await createAssemblyPage.getMemberFormulaUnitFromEditItemMemberPane()).toBe('m');
  });

  it('Test03 - The user should be able to select an unit from the formula unit drop down', async () => {
    await createAssemblyPage.selectMemberFormulaUnit('sqft');
    await expect(AssemblyGlobals.memberFormulaUnit).toBe('sqft');
  });

  it('Test04 - Changes made to the member unit in the Edit Item Member panel should get reflected in the unit column of the current row in the Assembly members card', async () => {
    await expect(createAssemblyPage.getMemberFormulaUnitFromMemberRow(0)).toBe('sqft');
  });

  it('Test05 - Incorrect unit error message should be displayed underneath the member formula definition only when there is valid member formula defined', async () => {
    expect(await createAssemblyPage.isFormulaDefintionErrorHintDisplayed()).toBe(false);
  });

  it('Test06 - The user should be allowed to access other components in the page when there is an error in the unit field of Edit Item Member panel', async () => {
    await createAssemblyPage.editFormulaDefinition(AssemblyGlobals.variableName, true);
    expect(await createAssemblyPage.isAddMemberButtonEnabled()).toBe(true);
  });
});
