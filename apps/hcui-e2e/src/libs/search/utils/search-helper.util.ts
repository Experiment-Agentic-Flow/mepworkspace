import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { SystemsPage } from '../../systems/pages/systems.page';
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';
import { addSystems } from "../../../../src/libs/systems/utils/add-system-helper.util";
import { SearchPage } from '../pages/search.page';
import { searchData } from "../../../../test-data/search-data/search-data";

const drawingsPage = new DrawingsPage();
const systemsPage = new SystemsPage();
const takeoffPage = new TakeoffPage();
const ticksheetPage = new TicksheetPage();
const searchPage = new SearchPage();

// This method is when we continue without drawing
export async function openSearchWindow(): Promise<void> {
  await takeoffPage.hasPageLoaded();
  await ticksheetPage.clickStartTakeoffButton();
  await searchPage.openSearchWindowAfterSelectingPicklist(searchData.searchInputData.picklistitem);
  await searchPage.hasPageLoaded();
}

// This method is when we continue without drawing
export async function addSystemAndNavigateToTakeOff(): Promise<void> {
  await drawingsPage.clickSelectSystemButton();
  await addSystems([searchData.searchInputData.system]);
  await systemsPage.clickBeginTakeoffButton();
  await takeoffPage.hasPageLoaded();
}
