import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();

const jsonAssemblyData = require('../testData/data.json');

describe('Add Variable button fundamental tests', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await createAssemblyPage.clickAddVariableButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  // it('Test01 - Clicking on the Add Variable button should display the option to add dimensional variable', async () => {
  //   expect(await createAssemblyPage.isOptionToAddDimensionalVariableDisplayed()).toBe(true);
  // });

  // it('Test02 - Selecting the Dimensional option should add a new row in the Variables card', async () => {
  //   await createAssemblyPage.selectDimensionalOption();
  //   expect(await createAssemblyPage.isDimensionalRowDisplayed(0)).toBe(true);
  // });

  it('Test01 - Clicking on the Add Variable button should add a new row in the variables card', async () => {
    expect(await createAssemblyPage.isDimensionalRowDisplayed(0)).toBe(true);
  })

  it('Test02 - Newly added variable row should be highlighted with blue background color', async () => {
    expect(await createAssemblyPage.isDimensionalRowHighlighted(0)).toBe(true);
  });

  it('Test03 - Verify the default values in the type, name, unit, init, min and max columns of the newly added variable', async () => {
    expect(await createAssemblyPage.getVariableDetailsFromVariableRowByIndex(0)).toEqual(jsonAssemblyData.newlyAddedDimensionalRowDefaultValues);
  });

  it('Test04 - General Tab in the Edit Formula Variable pane should be in the selected state by default for the newly added variable', async () => {
    expect(await createAssemblyPage.isEditFormulaVariableGeneralTabHighlighted()).toBe(true);
  });

  it('Test05 - Variable field in Edit Item Member Pane should have the default focus as soon as the user selects Dimensional option from the Add Variable drop down', async () => {
    expect(await browser.driver
      .switchTo()
      .activeElement()
      .getAttribute('id')).toBe(jsonAssemblyData.variableNameFieldId);
  });

  it('Test06 - Variable field in Edit Item Member Pane should be populated with a default variable name', async () => {
    expect(await createAssemblyPage.getVariableNameInputFieldText()).toBe(jsonAssemblyData.defaultVariableName);
  });

  it('Test07 - Note field in Edit Item Member Pane should be blank by default', async () => {
    expect(await createAssemblyPage.getNoteInputFieldText()).toBe('');
  });

});
