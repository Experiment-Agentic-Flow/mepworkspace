import { SearchAndCreateNewItemPopUpPage } from "../pages/searchAndCreateNewItemPopUp.page";
import { protractor } from "protractor";

export async function searchText(text: string, usingEnterKey: boolean = true): Promise<void> {
    const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();

      if(usingEnterKey === false){
        await searchAndCreateNewItemPopUpPage.enterSearchText(text);
        await searchAndCreateNewItemPopUpPage.clickOnSearchButton();
    }
    else{
        await searchAndCreateNewItemPopUpPage.enterSearchText(text);
        await searchAndCreateNewItemPopUpPage.searchInputBox.sendKeys(protractor.Key.ENTER)
    }
  
    
}