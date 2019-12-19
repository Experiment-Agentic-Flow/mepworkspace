import { EnterMcaaTokenPopUpPage } from "../pages/enter-MCAA-token.page";
import { HoneycombIndexPage } from "../../../../../../apps/hcui-e2e/src/app/pages/honeycomb-index.page";
import { UserSettingsPage } from "../pages/user-settings.page";

export async function mcaaAuthenticateUser(token: string): Promise<void> {
  const indexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();

  await indexPage.userSettings.click();
  await userSettingsPage.clickMcaaTokenButton();
  await enterMcaaTokenPopUpPage.enterMcaaToken(token);
  await enterMcaaTokenPopUpPage.saveMcaaAuthentication();
}