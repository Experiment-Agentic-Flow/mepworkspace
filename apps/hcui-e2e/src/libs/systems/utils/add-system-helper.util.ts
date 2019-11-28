import { SystemsPage } from "../pages/systems.page";

const systemsPage = new SystemsPage();

export async function addChilledWaterSupplySystem(): Promise<void> {
  const systemsPage = new SystemsPage();
  await systemsPage.clickAddSystemButton();
  await systemsPage.selectChilledWaterSupplySystem();
  await systemsPage.saveSelectedSystem();
}

export async function addHotWaterUKSystem(): Promise<void> {
  await systemsPage.clickAddSystemButton();
  await systemsPage.selectSystem(systemsPage.hotWaterUKSystem);
  await systemsPage.saveSystemAfterSelection(systemsPage.savedHotWaterUKSystem);
}