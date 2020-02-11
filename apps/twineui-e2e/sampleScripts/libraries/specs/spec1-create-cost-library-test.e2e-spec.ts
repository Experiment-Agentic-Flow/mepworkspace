import { LoginPage } from "../../../oldScripts/pageObjects/loginPage";
import { TwineNavigationHelperUtil } from "../../commonUtils/twine-navigation-helper.util";
import { CostLibraryPage } from "../../costLibrary/pages/cost-library.page";
import { LibrariesPage } from "../pages/libraries.page";
import { CreateNewCostLibraryUtil } from "../../createCostLibrary/utils/create-cost-library-helper.util";
import { RetryHelper } from '../../../../../common_e2e_files/utils/retryHelper.util';

describe('Grouped Priced Items - Select group box Tests', () => {

  const logInpage = new LoginPage();
  const twineNavigationHelperUtil = new TwineNavigationHelperUtil();
  const librariesPage = new LibrariesPage();
  const costLibrarypage = new CostLibraryPage();
  const createNewCostLibraryUtil = new CreateNewCostLibraryUtil();
  const retryHelper = new RetryHelper();

    beforeAll(async () => {

        await twineNavigationHelperUtil.navigateToLogInUrl();

        await logInpage.login('qa.solihull@gmail.com', 'QASolihull123!');

        //await twineNavigationHelperUtil.navigateToURLAndLogon('qa.solihull@gmail.com', 'QASolihull123!');

        await librariesPage.deleteAllCostLibraries();
        
    });

    afterAll(async () => {

    });

    it('Test 1 - ensure that group select box is displayed and enabled by default', async () => {

      const newCostLibraryName = 'TEST1';

      await librariesPage.clickAddCostLibraryButton();

      await createNewCostLibraryUtil.createNewCostLibrary(newCostLibraryName);

      await costLibrarypage.clickCostLibrariesLink();

      expect(librariesPage.getTextFirstCostLibraryCardName()).toBe(newCostLibraryName);

    });

    let myReporter = {          
      specDone: function(result) {
              
          if (result.status === 'failed') {

              let specName = 'spec1-create-cost-library-test.e2e-spec.ts';
              let application = 'twineui-e2e';
              let folder = 'sampleScripts/libraries/specs';

              retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
          };
      },
  };
      
  jasmine.getEnv().addReporter(myReporter);

});