import { SearchAndCreateNewItemPopUpPage } from "../pages/searchAndCreateNewItemPopUp.page";

export async function searchText(text: string): Promise<void> {
    const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();

    await searchAndCreateNewItemPopUpPage.enterSearchText(text);
    await searchAndCreateNewItemPopUpPage.clickOnSearchButton();
}