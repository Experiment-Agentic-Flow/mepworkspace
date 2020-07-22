import { browser } from "protractor";
import { CreateNewItemPopUpPage } from "../pages/create-new-item-pop-up.page";
import { ContentSearchPage } from "../pages/content-search.page";

export async function createNewCustomItem(dataArray): Promise<void> {
  const createNewItemPopUpPage = new CreateNewItemPopUpPage();
  const contentSearchPage = new ContentSearchPage();

  await contentSearchPage.clickCreateNewItemButton();
  
  await createNewItemPopUpPage.enterItemName(dataArray.itemName);

  await createNewItemPopUpPage.selectSizeOne(dataArray.sizeOne);
  await browser.sleep(1000);
  await createNewItemPopUpPage.selectSizeTwo(dataArray.sizeTwo);
  await browser.sleep(1000);
  await createNewItemPopUpPage.selectSizeThree(dataArray.sizeThree);

  await createNewItemPopUpPage.enterPrice(dataArray.price);
  await createNewItemPopUpPage.enterLabour(dataArray.labour);
  if (dataArray.lengthBased === true) {
    await createNewItemPopUpPage.tickItemIsLengthBasedCheckbox();
  }
  await createNewItemPopUpPage.clickCreateNewButton();
}