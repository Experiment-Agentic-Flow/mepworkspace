import { browser, protractor } from "protractor";
import { browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { FullscreenTakeoff } from "../pages/fullscreen-takeoff.page";

export async function searchText(text: string, usingEnterKey: boolean = true): Promise<void> {
    const fullscrenTakeoff = new FullscreenTakeoff();

    await fullscrenTakeoff.enterSearchText(text);
    if (usingEnterKey === false) {
        await fullscrenTakeoff.clickOnSearchButton();
    }
    else {
        await fullscrenTakeoff.searchInputBox.sendKeys(protractor.Key.ENTER)
    }
    await browserWaitUntilInvisibilityOf(fullscrenTakeoff.busyIndicator, 50000);
}

export async function searchItem(searchKey: string): Promise<void> {
    const fullscrenTakeoff = new FullscreenTakeoff();
    await fullscrenTakeoff.clickSearchIcon();
    await browser.sleep(2000);
    await searchText(searchKey, true);
}

export async function selectRowAndDeleteIt(selectRowNumber: number): Promise<void> {
    const fullscrenTakeoff = new FullscreenTakeoff();
    await fullscrenTakeoff.selectRow(selectRowNumber);
    await fullscrenTakeoff.clickDeleteButton();
}