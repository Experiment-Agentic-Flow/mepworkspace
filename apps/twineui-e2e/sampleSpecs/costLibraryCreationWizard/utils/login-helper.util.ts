import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { LoginPage } from "../../common/utils/login-helper.util";

const loginPage = new LoginPage();
const costLibraryCreationPage = new CostLibraryCreationPage();

export async function loginIfUserIsNotAlreadyLoggedIn(): Promise<void> {

  try {

    await costLibraryCreationPage.createButton.isDisplayed();

  } catch {

    await loginPage.login();

  };

};