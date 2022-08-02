import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { FormulasPage } from '../pages/formulas.page';

const formulasPage = new FormulasPage();

export class DeleteSystemFormulaUtil {
  static timeout = 30000;

  public async deleteAllExistingSystemFormulas() {
    await formulasPage.systemFormulaRowsInFormulasTable.count().then(async formulasCount => {
      if (formulasCount > 0) {
        for (let i = formulasCount; i > 0; i--) {
          await formulasPage.clickFormulaMoreButton(0);
          await formulasPage.clickFormulaMoreDelete(0);
          await browser.sleep(1000);
        }
      }
    });
  }
}
