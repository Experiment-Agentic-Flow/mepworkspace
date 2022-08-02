import { element, by, browser, protractor } from 'protractor';
import { CreateAssemblyPage } from '../../assemblies/pages/createAssembly.page';
import { AddVariablesUtil } from '../../assemblies/utils/add-variable-helper.util';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AssemblyGlobals } from '../../globals/assembly-global';
import { SystemFormulaGlobals } from '../../globals/formula-global';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { FormulaServiceUtil } from '../../serviceHelper/formula-service-helper.util';
import { CreateFormulaPage } from './createFormula.page';

const itemsPage = new ItemsPage();
const createFormulaPage = new CreateFormulaPage();
export class FormulasPage {
  static timeout = 60000;

  formulasPageTitle = element(by.css("div[id='title-header-text'] span"));
  formulasPageColumnHeaders = element.all(by.className('column-header-row pl-5 col centerVertical'));
  systemFormulaRowsInFormulasTable = element.all(by.className('row align-items-center w-100 formula-rows m-0'));
  systemFormulaNames = element.all(by.css("div[id*='name_']"))
  formulaMoreButton = element.all(by.css("button[title='More Options']"));
  formulaMoreDelete = element.all(by.id('bsdropdown-noroute-item-Delete'));

  public async getFormulasPageTitle(): Promise<string> {
    return await this.formulasPageTitle.getText();
  }

  public async clickAddButton() {
    await itemsPage.addButton.click();
    await browserWaitUntilElementIsClickable(createFormulaPage.formulasTableBreadcrumb, FormulasPage.timeout);
  }

  public async clickFormulaMoreButton(indexNumber: number) {
    await this.formulaMoreButton.get(indexNumber).click();
  }

  public async clickFormulaMoreDelete(indexNumber: number) {
    await this.formulaMoreDelete.get(indexNumber).click();
  }

  public async getFormulasTableColumnHeaders(): Promise<string[]> {
    const arr = [];
    await this.formulasPageColumnHeaders.each(async header => {
      const text = await header.getText();
      arr.push(text);
    });
    return arr;
  }

  public async navigateToASystemFormulaByIndex(indexNumber: number) {
    await this.systemFormulaRowsInFormulasTable.get(indexNumber).click();
  }

}
