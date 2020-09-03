import { protractor, browser } from "protractor";
import { AddTakeoffPage } from "../../pages/add-takeoff.page";
import { ContentSearchPage } from "../pages/content-search.page";
import { browserWaitUntilInvisibilityOf } from "../../../common/utils/browser-wait-helper.util";

export async function searchText(text: string, usingEnterKey: boolean = true): Promise<void> {
    const contentSearchPage = new ContentSearchPage();

    await contentSearchPage.enterSearchText(text);
    if (usingEnterKey === false) {
        await contentSearchPage.clickOnSearchButton();
    }
    else {
        await contentSearchPage.searchInputBox.sendKeys(protractor.Key.ENTER);
    }
    await browserWaitUntilInvisibilityOf(contentSearchPage.busyIndicator, 50000);
}

export async function openContentSearchPopUp(): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();

    const startTakeoffButtonDisplayed = await addTakeoffPage.isStartTakeoffButtonDisplayed();

    if (startTakeoffButtonDisplayed === true) {
        await addTakeoffPage.clickStartTakeoffButton();
    }

    await addTakeoffPage.clickItemSelectCell();
    await addTakeoffPage.clickSearchAndCreateItemLink();
}

export async function searchAndAddTakeoffItem(searchKey: string, selectRowNumber: number): Promise<void> {
    const addTakeoffPage = new AddTakeoffPage();
    const contentSearchPage = new ContentSearchPage();

    await addTakeoffPage.openSearchAndCreateItemPopUp();
    await searchText(searchKey, true);
    await contentSearchPage.grid.selectRow(selectRowNumber);
    await contentSearchPage.clickTakeoffItemButton();
}

