import { SystemsPage } from "../pages/systems.page";

export async function addChilledWaterSupplySystem(): Promise<void> {
  const systemsPage = new SystemsPage();
  await systemsPage.clickAddSystemButton();
  await systemsPage.selectChilledWaterSupplySystem();
  await systemsPage.saveSelectedSystem();
}