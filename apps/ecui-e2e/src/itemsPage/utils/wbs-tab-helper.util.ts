import { element, by, browser, protractor } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { ItemsPageGlobals } from '../../globals/items-page-global';

export class WBSTabHelperUtil {
  static timeout = 30000;

  public async clickWBSTypeDropdown(wbsName: string, indexNumber: number) {
    const wbs = await wbsName;
    const wbsTypeDropdown = element.all(
      by.xpath(
        "//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'" +
          wbs +
          "')]//ancestor::div[contains(@id,'hierwbsType')]//child::div[@class='wbs-cell']"
      )
    );
    await wbsTypeDropdown.get(indexNumber).click();
  }

  public async resetWBSTypeDropdown(wbsName: string, wbsTypeDropdownIndex: number) {
    await this.clickWBSTypeDropdown(wbsName, wbsTypeDropdownIndex);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_UP, protractor.Key.ENTER);
  }

  public async getWBSTypeDropDownSuggestions(wbsName: string, wbsTypeDropdownIndex: number): Promise<string[]> {
    await this.clickWBSTypeDropdown(wbsName, wbsTypeDropdownIndex);
    await ItemsPageGlobals.wbsCombobox.get(wbsTypeDropdownIndex).click();
    return await browser.executeScript(`var elements = document.querySelectorAll("ul[class='wbs-droplist-container'][id*='droplist'] li[class='wbs-droplist-item'][id*='droplistitem']");
    var arr = [];
    for (var i = 0; i < elements.length; i++) {
      arr.push(elements[i].innerText);
    }
    return arr;
    `)
  }
}
