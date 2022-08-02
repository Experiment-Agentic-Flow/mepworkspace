import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';
import { CreateFormulaPage } from '../pages/createFormula.page';
import { FormulasPage } from '../pages/formulas.page';
import { AddNewSystemFormulaUtil } from '../utils/add-new-system-formula-helper.util';
import { SystemFormulaGlobals } from '../../globals/formula-global';
import { DeleteSystemFormulaUtil } from '../utils/delete-system-formula-helper.util';

const deleteFormulaUtil = new DeleteSystemFormulaUtil();
const createFormulaPage = new CreateFormulaPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const formulasPage = new FormulasPage();
const leftNavigationPage = new LeftNavigationPage();
const addNewSystemFormulaUtil = new AddNewSystemFormulaUtil();

describe('Validate Formula', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToFormulasTable();
    await deleteFormulaUtil.deleteAllExistingSystemFormulas();
    await addNewSystemFormulaUtil.createNewFormulaAndAddDetailsToIt();
    await createFormulaPage.clickFormulaBreadCrumb();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - All the formula information entered during the creation of an formula should be retained upon navigating back into the same formula from the all formula page', async () => {
    expect(await createFormulaPage.getSystemFormulaDetailsFromService(SystemFormulaGlobals.formulaName)).toEqual(SystemFormulaGlobals.formulaDetails)
  });
});
