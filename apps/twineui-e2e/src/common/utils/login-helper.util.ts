import { LogInPage } from '../../authenticate/pages/login.page';
import { CostLibraryCardsPage } from '../../costLibraryCards/pages/cost-library-cards.page';
import { browser } from 'protractor';

const costLibraryCardsPage = new CostLibraryCardsPage();
const logInPage = new LogInPage();

export async function loginIfUserIsNotAlreadyLoggedIn(): Promise<void> {

  try {
    await costLibraryCardsPage.addCostLibraryButton.isDisplayed();
    await browser.sleep(3000);
  } 
  catch {
    await logInPage.logIn().catch((err) => { });
  };

};