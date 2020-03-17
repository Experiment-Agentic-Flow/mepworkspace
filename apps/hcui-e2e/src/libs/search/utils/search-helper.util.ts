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

// This method is to Open Search Window after selecting Picklist
export async function openSearchWindow(): Promise<void> {
  await takeoffPage.hasPageLoaded();
  await ticksheetPage.clickStartTakeoffButton();
  await searchPage.openSearchWindowAfterSelectingPicklist(searchData.searchInputData.picklistitem);
  await searchPage.hasPageLoaded();
}

// This method is to select mentioned System and navigate to Takeoff
export async function addSystemAndNavigateToTakeOff(): Promise<void> {
  await addSystems([searchData.searchInputData.system]);
  await systemsPage.clickBeginTakeoffButton();
  await takeoffPage.hasPageLoaded();
}

export async function addItemsToPicklist(pickListContent: string[],itemsContent: string[],itemSizeContent: string[],itemQuanContent: number[]):Promise<void> {
  for(let i=0;i<pickListContent.length;i++){
    await ticksheetPage.clickStartTakeoffButton();
    await searchPage.openSearchWindowAfterSelectingPicklist(pickListContent[i]);
    await searchPage.addItemToPicklist(itemsContent[i]);
    await ticksheetPage.selectSize(itemSizeContent[i]);
    await ticksheetPage.enterQuantity(itemQuanContent[i]);
  }
}

