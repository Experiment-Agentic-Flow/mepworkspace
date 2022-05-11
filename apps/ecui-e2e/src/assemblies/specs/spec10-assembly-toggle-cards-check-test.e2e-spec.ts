import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();

const jsonAssemblyData = require('../testData/data.json');

describe('Assembly Toggle Cards Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickCLNameBreadCrumb();
    await assembliesPage.navigateToAnAssembly(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that all the cards are displayed in the same order in which the toggle cards check boxes are displayed irrespective of the order in which the check boxes were selected', async () => {
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual(
      jsonAssemblyData.defaultAssemblyCardHeaderTitle
    );
  });

  it('Test02 - Selecting a checkbox should insert the corresponding card', async () => {
    await createAssemblyPage.clickAssemblyFormulaCheckBox();
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual(jsonAssemblyData.allAssemblyCardHeaderTitle);
  });

  it('Test03 - The user should be able to deselect all the checkboxes', async () => {
    await createAssemblyPage.selectDeselectAllAssemblyCheckBox();
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual([]);
  });

  it('Test04 - Right pane should become empty with the watermark text upon deselecting all the checkboxes', async () => {
    expect(await createAssemblyPage.getWatermarkTextFromRightPaneWhenItIsEmpty()).toBe(
      jsonAssemblyData.watermarkTextEmptyRightPane
    );
  });

  it('Test05 - The user should be able to select all the checkboxes', async () => {
    await createAssemblyPage.selectDeselectAllAssemblyCheckBox();
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual(jsonAssemblyData.allAssemblyCardHeaderTitle);
  });

  it('Test6 - Deselecting a checkbox should remove the corresponding card from the visibility', async () => {
    await createAssemblyPage.clickAssemblyFormulaCheckBox();
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual(
      jsonAssemblyData.defaultAssemblyCardHeaderTitle
    );
  });
});
