import { browser, ElementFinder, element, by, protractor } from 'protractor';
import * as moment from 'moment'
import { SortTableGlobals } from '../../globals/sort-table-global';
import { async } from 'q';


export class SortTableUtil {

  public async getDefaultOrder(listItems): Promise<string[]> {
    SortTableGlobals.defaultOrder = await new Array();
    await listItems.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      let text = await item.getText();
      if (moment(text, "MMM DD YYYY h:mm a", true).isValid()) {
        const convertedDate = await moment(text, "MMM DD YYYY h:mm a").format("MM DD YYYY HH:mm");
        await console.log("I'm in Date" + convertedDate);
        await SortTableGlobals.defaultOrder.push(convertedDate);
      }
      else {
        await SortTableGlobals.defaultOrder.push(text);
      }
    })
    console.log("base: " + SortTableGlobals.defaultOrder);
    return await SortTableGlobals.defaultOrder;
  };

  public async getListOfItemsSortedinAscendingOrder(listItems): Promise<string[]> {
    SortTableGlobals.retrievedOrderAscending = await new Array();
    await listItems.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      let text = await item.getText();
      if (moment(text, "MMM DD YYYY h:mm a", true).isValid()) {
        const convertedDate = await moment(text, "MMM DD YYYY h:mm a").format("MM DD YYYY HH:mm");
        await console.log("I'm in Date" + convertedDate);
        await SortTableGlobals.retrievedOrderAscending.push(convertedDate);
      }
      else {
        await SortTableGlobals.retrievedOrderAscending.push(text);
      }
    })
    console.log("baseAsc: " + SortTableGlobals.retrievedOrderAscending);
    return await SortTableGlobals.retrievedOrderAscending;
  };

  public async getListOfItemsSortedinDescendingOrder(listItems): Promise<string[]> {
    SortTableGlobals.retrievedOrderDescending = await new Array();
    await listItems.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      let text = await item.getText();
      if (moment(text, "MMM DD YYYY h:mm a", true).isValid()) {
        const convertedDate = await moment(text, "MMM DD YYYY h:mm a").format("MM DD YYYY HH:mm");
        await console.log("I'm in Date" + convertedDate);
        await SortTableGlobals.retrievedOrderDescending.push(convertedDate);
      }
      else {
        await SortTableGlobals.retrievedOrderDescending.push(text);
      }
    })
    console.log("baseDsc: " + SortTableGlobals.retrievedOrderDescending);
    return await SortTableGlobals.retrievedOrderDescending;
  };

  public async sortTable(listItems, columnHeader, sortorder?: string) {
    if (sortorder === "asc") {
      await this.getDefaultOrder(listItems);
      await columnHeader.click();
      await this.getListOfItemsSortedinAscendingOrder(listItems);
    }
    else if (sortorder === "des") {
      await this.getDefaultOrder(listItems);
      await columnHeader.click();
      await this.getListOfItemsSortedinDescendingOrder(listItems);
    }
    else {
      await console.log("I'm in")
      await this.getDefaultOrder(listItems);
      await columnHeader.click();
      await this.getListOfItemsSortedinAscendingOrder(listItems);
    }
  };
}