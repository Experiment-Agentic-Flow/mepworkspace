import { protractor } from "protractor";
import { AddTakeoffPage } from "../../pages/add-takeoff.page";
import { SearchAndCreateNewItemPopUpPage } from "../pages/searchAndCreateNewItemPopUp.page";

export async function searchText(text: string, usingEnterKey: boolean = true): Promise<void> {
    const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();

    await searchAndCreateNewItemPopUpPage.enterSearchText(text);
      if(usingEnterKey === false){
        await searchAndCreateNewItemPopUpPage.clickOnSearchButton();
    }
    else{
        await searchAndCreateNewItemPopUpPage.searchInputBox.sendKeys(protractor.Key.ENTER)
    }
}

export async function openSearchAndCreateItemPopUp(): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();

    await addTakeoffPage.clickStartTakeoffButton();
    await addTakeoffPage.clickItemSelectCell();
    await addTakeoffPage.clickSearchAndCreateItemLink();
}

export async function searchAndAddTakeoffItem(searchKey: string, selectRowNumber: number): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();

    await addTakeoffPage.openSearchAndCreateItemPopUp();
    await searchText(searchKey, true);
    await searchAndCreateNewItemPopUpPage.grid.selectRow(selectRowNumber);
    await searchAndCreateNewItemPopUpPage.clickTakeoffItemButton();
}