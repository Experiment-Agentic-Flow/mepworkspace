import { browser, by, element, protractor, ElementArrayFinder } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler"
import { BrowserWaitHelper } from "../../../common/helpers/common/browser-wait.helper";
import { forEachLeadingCommentRange } from "typescript";

export class ManageWbsPage {
    constructor() {
        this.eventHandler = new EventHandler();
    }
    eventHandler: EventHandler;

    manageWorkBreakdown = element(by.css('.ng-tag-label'));
    allNodes = element.all(by.css('tr[class^="dx-row dx-column-lines"]')).all(by.tagName('td'));
    addIcon = element(by.id('addButton'));
    deleteIcon = element(by.id('deleteButton'));
    saveButton = element(by.id('btnSaveManageWbs'));
    cancelButton = element(by.id('btnCancelManageWbs'));
    getAllCellsInManageWbsDialog(): ElementArrayFinder { return element.all(by.css('div[data-test-field="nodeName"]')) };
    getAllCellsInWbsDropdown(): ElementArrayFinder { return element.all(by.css('div[class^="ng-option"]')) };
    nodeInputTextBoxCell = element(by.css('.dx-row.dx-data-row.dx-column-lines.dx-edit-row.dx-row-inserted'));
    nodeInputTextBox = this.nodeInputTextBoxCell.element(by.css('.dx-texteditor-input'));

    async clickManageWorkBreakdown(): Promise<void> {
        await this.eventHandler.Click(this.manageWorkBreakdown);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.saveButton, 10000);
    }

    async getAllWbsNodesInManageWbs() {
        const allNodeValues: string[] = [];
        const allCells = await this.getAllCellsInManageWbsDialog();
        for (let columnIndex = 0; columnIndex <= allCells.length - 1; columnIndex++) {
            const columnValue = await allCells[columnIndex].getText();
            allNodeValues.push(columnValue);
        }
        return allNodeValues;
    }

    async getAllWbsNodesInWbsDropdown() {
        const allNodeValues: string[] = [];
        const allCells = await this.getAllCellsInWbsDropdown();
        for (let columnIndex = 0; columnIndex <= allCells.length - 1; columnIndex++) {
            const columnValue = await allCells[columnIndex].getText();
            allNodeValues.push(columnValue);
        }
        return allNodeValues;
    }

    public async selectNode(node) {
        const nodeValues = this.getAllCellsInManageWbsDialog();
        await nodeValues.filter(async nodeValue => {
            const nodeNameInTheList = await nodeValue.getText();
            return nodeNameInTheList === node;
        }).first().click();
    }

    async clickAddIcon(): Promise<void> {
        await this.eventHandler.Click(this.addIcon);
    }

    async clickDeleteIcon(): Promise<void> {
        await this.eventHandler.Click(this.deleteIcon);
    }

    async clickSaveButton(): Promise<void> {
        await this.eventHandler.Click(this.saveButton);
        await new BrowserWaitHelper().BrowserWaitUntilInvisibilityOf(this.saveButton, 10000);
    }

    async clickCancelButton(): Promise<void> {
        await this.eventHandler.Click(this.cancelButton);
    }

    async enterNodeValue(nodeName: string): Promise<void> {
        await this.eventHandler.SendKeys(nodeName+protractor.Key.ENTER, this.nodeInputTextBox);
    }

    public async deleteAndSaveSelectedNode(nodeName : string):Promise<void>{
        await this.selectNode(nodeName);
        await this.clickDeleteIcon();
        await browser.sleep(2000);
        await this.clickSaveButton();
    }

    public async deleteAndCancelSelectedNode(nodeName: string): Promise<void> {
        await this.selectNode(nodeName);
        await this.clickDeleteIcon();
        await this.clickCancelButton();
    }

    public async addAndSaveNode(nodeName : string):Promise<void>{
        await this.clickAddIcon();
        await this.enterNodeValue(nodeName);
        await browser.sleep(2000);
        await this.clickSaveButton();
    }

    public async deleteSelectedNodes(nodeNames:string[]): Promise<void> {
        for (let node = 0; node < nodeNames.length; node++) {
            await this.selectNode(nodeNames[node]);
            await this.clickDeleteIcon();
            await browser.sleep(2000);
        }
        await this.clickSaveButton();
    }

}
