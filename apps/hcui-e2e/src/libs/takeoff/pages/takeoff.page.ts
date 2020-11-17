import { browser, by, promise, protractor, element, ElementFinder,ElementArrayFinder } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilElementIsClickable, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';
import { AddTakeoffPage } from '../../takeoff-ticksheet/pages/add-takeoff.page';
import { openContentSearchPopUp } from '../../takeoff-ticksheet/content-search/utils/content-search.util';

export class TakeoffPage {
    static pageUrl = browser.baseUrl + '/takeoff';
    menuButton = browser.element(by.id('verticalMenuOpen'));
    drawingsDropDownLink = browser.element(by.css('[data-test="drawings-link"]'));
    systemsDropDownLink = browser.element(by.css('[data-test="systems-link"]'));
    takeoffDropDownLink = browser.element(by.css('[data-test="takeoff-link"]'));
    ticksheetDropDownLink = browser.element(by.css('[data-test="ticksheet-link"]'));
    closeoutDropDownLink = browser.element(by.css('[data-test="closeout-link"]'));
    summaryDropDownLink = browser.element(by.css('[data-test="summary-link"]'));
    backToEstimateLink = browser.element(by.className('vertical-menu-popover')).element(by.css('a[href="/"]'))
    navigateSummaryButton = browser.element(by.id('btnNavigateSummary'));
    setScaleDropdownEditorIcon = browser.element(by.id('drawingScalePanel')).element(by.css('[class="dx-dropdowneditor-icon"]'));
    setScaleButton = browser.element(by.id('btnSetScale2'));
    firstScaleInSetScaleDropDownList = browser.element.all(by.css('[class="dx-item dx-list-item"]')).first();
    fullScreenLink = browser.element(by.id('pnlTicksheet')).element(by.css('div[class="row ticksheetfooter"]')).all(by.tagName('div')).get(2).element(by.tagName('span')).element(by.css('a[href="/ticksheet"]'))
    startTakeoffButton = browser.element(by.id('btnAddNewTakeoff'));
    selectDrawingComboBox = browser.element(by.id('drawingSelect')).element(by.css('div[class="ng-value-container"]')).element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
    takeoffMaterial = browser.element.all(by.css('.total-value')).last();
    takeoffLabour = browser.element.all(by.css('.total-title')).first();
    takeoffLabourHrs = browser.element.all(by.css('.total-value')).first();
    estimateSetupLink = browser.element(by.css('[data-test="estimate-setup-link"]'));

    takeoffHeaderRow = browser.element(by.css('.row.add-takeoff-header'));
    allColumnsInTakeoffHeader = this.takeoffHeaderRow.all(by.css('.grid-takeoff'));
    detailedViewLink = browser.element(by.id('fullscreen-ticksheet-link'));

    itemsTable = browser.element(by.id('ticksheetGridView')).element(by.css('[class^="dx-datagrid-rowsview dx-datagrid-nowrap "]')).element(by.tagName('table')).element(by.tagName('tbody'));
    allRowsInTakeoffGrid = this.itemsTable.all(by.css('tr[class^="dx-row dx-data-row"]'));

    getRowInTakeoffGrid(rowNumber: number): ElementFinder {
        return this.allRowsInTakeoffGrid.get(rowNumber);
    }

    getAllColumnsInADataRow(rowNumber: number): ElementArrayFinder {
        return this.getRowInTakeoffGrid(rowNumber).all(by.tagName("td"));
    }

    async clickSearchAndCreateItemLink(): Promise<void> {
        const addTakeoffPage = new AddTakeoffPage();
        await addTakeoffPage.clickSearchAndCreateItemLink();
    }

    async clickItemSelectCell(): Promise<void> {
        const addTakeoffPage = new AddTakeoffPage();
        await addTakeoffPage.clickItemSelectCell();
    }

    async clickStartTakeoffButton(): Promise<void> {
        const addTakeoffPage = new AddTakeoffPage();
        await addTakeoffPage.clickStartTakeoffButton();
    }

    async clickCancelEditTakeoffButton(): Promise<void> {
        const addTakeoffPage = new AddTakeoffPage();
        await addTakeoffPage.clickCancelEditTakeoffButton();
    }

    async clickEndTakeoffButton(): Promise<void> {
        const addTakeoffPage = new AddTakeoffPage();
        await addTakeoffPage.clickEndTakeoffButton();
    }

    async enterDrawingName(drawingName: string): Promise<void> {
        await browserWaitUntilElementIsClickable(this.selectDrawingComboBox, 120000);
        await this.selectDrawingComboBox.click();
        await this.selectDrawingComboBox.sendKeys(drawingName + protractor.Key.ENTER);
    }

    async clickSetScaleEditorIcon(): Promise<void> {
        await this.setScaleDropdownEditorIcon.click();
        await browserWaitUntilElementIsClickable(this.firstScaleInSetScaleDropDownList, 120000);
    }

    async selectLastScaleInSetScaleDropDownList(): Promise<void> {
        await this.firstScaleInSetScaleDropDownList.click();
        await browserWaitUntilInvisibilityOf(this.firstScaleInSetScaleDropDownList, 120000);
    }

    async clickSetScaleButton(): Promise<void> {
        await this.setScaleButton.click();
        await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
    }

    async hasPageLoaded() {
        const ec = browser.ExpectedConditions;
        await <any>browser.wait(ec.or(ec.urlIs(TakeoffPage.pageUrl), ec.urlContains('ticksheet')), 120000);
    }

    isMenuButtonDisplayed(): any {
        this.menuButton.isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    async clickMenuButton(): Promise<void> {
        await this.menuButton.click();
    }

    async clickEstimateSetupLink(): Promise<void> {
        await this.estimateSetupLink.click();
    }

    async clickDrawingsLink(waitForLoad = true) {
        await browser.actions().mouseMove(this.drawingsDropDownLink).perform();
        await this.drawingsDropDownLink.click();

        if (waitForLoad) await browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 120000);
    }

    async clickSummaryLink() {
        await this.summaryDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/summary', 20000);
    }

    async clickBackToEstimateLink(estimateName): Promise<void> {
        await this.backToEstimateLink.click();
        //await browserWaitUntilUrlIs(browser.baseUrl+'/estimates',120000); //bug
        const estimatesPage = new EstimatesPage();
        await browserWaitUntilElementIsClickable(estimatesPage.getEstimateCardElement(estimateName), 120000);
    }

    async clickCloseoutLink(waitForLoad = true) {
        await browser.actions().mouseMove(this.closeoutDropDownLink).perform();
        await this.closeoutDropDownLink.click();

        if (waitForLoad) await browserWaitUntilUrlIs(browser.baseUrl + '/closeout', 120000);
    }

    async clickSystmesLink() {
        await this.systemsDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 12000);
    }

    async navigateToSummaryPage(): Promise<void> {
        await this.clickMenuButton();
        await this.clickSummaryLink();
    }

    async navigateToDrawingsPage(): Promise<void> {
        await this.clickMenuButton();
        await this.clickDrawingsLink();
    }

    async navigateToCloseoutPage(): Promise<void> {
        await this.clickMenuButton();
        await this.clickCloseoutLink();
    }

    async getTakeoffMaterial(): Promise<string> {
        return await this.takeoffMaterial.getText();
    }

    async getCloseoutDropdownLinkText(): Promise<string> {
        return await this.closeoutDropDownLink.getText();
    }

    async getTakeoffLabour(): Promise<string> {
        return await this.takeoffLabour.getText();
    }

    async getTakeoffLabourHrs(): Promise<string> {
        return await this.takeoffLabourHrs.getText();
    }

    async validateTotalPriceLabourInTakeoff(totalPrice, totalLabour) {
        expect(await this.getTakeoffMaterial()).toContain(totalPrice);
        expect(await this.getTakeoffLabourHrs()).toContain(totalLabour);
    }

    async openContentSearchPopUp(): Promise<void> {
        await openContentSearchPopUp();
    }

    async getAllTakeoffColumnHeaderValues(): Promise<string[]> {
        const allColumnHeaderValues: string[] = [];
        const allColumnsCount = await this.allColumnsInTakeoffHeader.count();
        for (let columnIndex = 0; columnIndex < allColumnsCount; columnIndex++) {
            const columnValue = await this.allColumnsInTakeoffHeader.get(columnIndex).getText();
            allColumnHeaderValues.push(columnValue);
        }
        return allColumnHeaderValues;
    }

    async clickDetailedViewLink() : Promise<string[]>{
        let windowHandles: string[] = [];
        await this.detailedViewLink.click();
        windowHandles = await browser.getAllWindowHandles();
        await browser.switchTo().window(windowHandles[1]);
        await browserWaitUntilUrlIs(browser.baseUrl + '/ticksheet', 20000);
        return windowHandles;
    }

    async getAllValuesForATakeoffItem(rowNumber: number = 0): Promise<string[]> {
        const allColumnValues: string[] = [];
        const allColumns = await this.getAllColumnsInADataRow(rowNumber);
        for (let columnIndex = 0; columnIndex < allColumns.length ; columnIndex++) {
          const columnValue = await allColumns[columnIndex].getText();
          allColumnValues.push(columnValue);
        }
        return allColumnValues;
    }
}

