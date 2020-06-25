import { SearchAndCreateNewItemPopUpPage } from "../pages/searchAndCreateNewItemPopUp.page";
import { protractor } from "protractor";
import { AddTakeoffPage } from "../pages/add-takeoff.page";
import { browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";

const addTakeoffPage = new AddTakeoffPage();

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
    await addTakeoffPage.clickStartTakeoffButton();
    await addTakeoffPage.clickItemSelectCell();
    await addTakeoffPage.clickSearchAndCreateItemLink();
}