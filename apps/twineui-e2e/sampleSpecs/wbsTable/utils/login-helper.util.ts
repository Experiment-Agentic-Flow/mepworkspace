import { WBSItemsPage } from "../pages/wbs-items.page";
import { LoginPage } from "../../common/utils/login-helper.util";

const loginPage = new LoginPage();
const wbsItemsPage = new WBSItemsPage();

export async function loginIfUserIsNotAlreadyLoggedIn(): Promise<void> {

  try {

    await wbsItemsPage.addLevelButton.isDisplayed();

  } catch {

    await loginPage.login();

  };

};