import { LibrariesPage } from '../../libraries/pages/libraries.page';
import { LogInPage } from '../../authenticate/pages/login.page';

const librariesPage = new LibrariesPage();
const logInPage = new LogInPage();

export async function loginIfUserIsNotAlreadyLoggedIn(): Promise<void> {

  try {
    await librariesPage.addCostLibraryButton.isDisplayed();
  } 
  catch {
    await logInPage.logIn().catch((err) => { });
  };

};