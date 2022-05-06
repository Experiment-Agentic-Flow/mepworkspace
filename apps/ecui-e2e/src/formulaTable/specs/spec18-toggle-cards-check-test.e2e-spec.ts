import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const createFormulaPage = new CreateFormulaPage();
const createAssemblyPage = new CreateAssemblyPage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCreateSystemFormulaData = require('../testData/data.json');
const jsonAssemblyData = require('../../assemblies/testData/data.json');

describe('Toggle Cards Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await formulasPage.clickAddButton();
    await createFormulaPage.editFormulaName(generateUniqueName(4));
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that all the cards are displayed in the same order in which the toggle cards check boxes are displayed irrespective of the order in which the check boxes were selected', async () => {
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual(
        jsonCreateSystemFormulaData.editFormulaToggleCardHeaderNames
    );
  });

  it('Test02 - The user should be able to deselect all the checkboxes', async () => {
    await createFormulaPage.selectDeselectAllFormulaCheckBoxes();
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual([]);
  });

  it('Test03 - Right pane should become empty with the watermark text upon deselecting all the checkboxes', async () => {
    expect(await createFormulaPage.getWatermarkTextFromRightPaneWhenItIsEmpty()).toBe(
      jsonAssemblyData.watermarkTextEmptyRightPane
    );
  });

  it('Test04 - The user should be able to select all the checkboxes', async () => {
    await createFormulaPage.selectDeselectAllFormulaCheckBoxes();
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual(jsonCreateSystemFormulaData.editFormulaToggleCardHeaderNames);
  });

  it('Test05 - Deselecting a checkbox should remove the corresponding card from the visibility', async () => {
    await createFormulaPage.clickFormulaCheckBox();
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).not.toContain(jsonCreateSystemFormulaData.editFormulaToggleCardHeaderNames[1]);
  });

  it('Test06 - Selecting a checkbox should insert the corresponding card', async () => {
    await createFormulaPage.clickFormulaCheckBox();
    expect(await createAssemblyPage.getAssemblyCardHeaderTitle()).toEqual(jsonCreateSystemFormulaData.editFormulaToggleCardHeaderNames);
  });
});
