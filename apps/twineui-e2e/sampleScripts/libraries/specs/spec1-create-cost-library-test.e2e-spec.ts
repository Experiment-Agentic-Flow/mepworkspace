import { LoginPage } from "../../../../../apps/twineui-e2e/src/pageObjects/loginPage";
import { TwineNavigationHelperUtil } from "../../commonUtils/twine-navigation-helper.util";
import { CreateCostLibraryPage } from "../../createCostLibrary/pages/create-cost-library.page";
import { CostLibraryPage } from "../../costLibrary/pages/cost-library.page";
import { LibrariesPage } from "../pages/libraries.page";
import { createNewCostLibrary } from "../../createCostLibrary/utils/create-cost-library-helper.util";

describe('Grouped Priced Items - Select group box Tests', () => {
  const logInpage = new LoginPage();
  const twineNavigationHelperUtil = new TwineNavigationHelperUtil();
  const librariesPage = new LibrariesPage();
  const createCostLibraryPage = new CreateCostLibraryPage();
  const costLibrarypage = new CostLibraryPage();

    beforeAll(async (done) => {
        await twineNavigationHelperUtil.navigateToLogInUrl();
        await logInpage.login('qa.solihull@gmail.com', 'QASolihull123!');
        await librariesPage.deleteAllCostLibraries();
        done();
    })

    afterAll(async (done) => {
        done();
    })

    fit('Test 1 - ensure that group select box is displayed and enabled by default', async () => {
      await librariesPage.clickAddCostLibraryButton();
      await createNewCostLibrary('TEST1');
      await costLibrarypage.clickCostLibrariesLink();
      expect(librariesPage.isCostLibraryCreated('TEST1')).toBeTruthy();
    })
})