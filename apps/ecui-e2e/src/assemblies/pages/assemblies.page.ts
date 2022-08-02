import { element, by, browser, protractor } from 'protractor';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';

const itemsPage = new ItemsPage();

const jsonCommon = require('../../common/testData/data.json');

export class AssembliesPage {
  static timeout = 60000;

  itemsRadioButton = element.all(by.css("input[type='radio']")).first();
  assembliesRadioButton = element.all(by.css("input[type='radio']")).last();
  assemblyPageColumnHeaders = element.all(by.className('col-auto centerVertical useEllipses'));
  assemblyList = element.all(by.id('assembly-row'));

  public async clickItemsRadioButton() {
    await browserWaitUntilElementIsClickable(this.itemsRadioButton, AssembliesPage.timeout);
    await this.itemsRadioButton.click();
  }

  public async clickAssembliesRadioButton() {
    await browserWaitUntilElementIsClickable(this.assembliesRadioButton, AssembliesPage.timeout);
    await this.assembliesRadioButton.click();
  }

  public async clickAddButton() {
    await itemsPage.addButton.click();
    await browserWaitUntilElementIsClickable(itemsPage.bcrumbCLName, AssembliesPage.timeout);
  }

  public async getAssembliesTableColumnHeaders(): Promise<string[]> {
    const arr = [];
    await this.assemblyPageColumnHeaders.each(async header => {
      const text = await header.getText();
      arr.push(text);
    });
    return arr;
  }

  public async isAddWBSButtonDisplayed(): Promise<boolean> {
    return await itemsPage.addWBSButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  
  public async navigateToAnAssembly(indexNumber: number) {
    await this.assemblyList.get(indexNumber).click();
  }

  public async navigateToNewlyCreatedAssembly() {
    const newlyCreatedAssembly = element(by.css("div[id='assembly-description'][title='" + AssemblyGlobals.assemblyName + "']"));
    await newlyCreatedAssembly.click();
  }
}
