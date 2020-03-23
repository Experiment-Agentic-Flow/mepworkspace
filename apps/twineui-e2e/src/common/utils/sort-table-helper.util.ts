import { browser, ElementFinder, element, by, protractor } from 'protractor';
import * as moment from 'moment'
import { SortTableGlobals } from '../../globals/sort-table-global';
import { async } from 'q';


export class SortTableUtil {

  public async getlistOfItemsInAColumn(listItems): Promise<string[]> {
    SortTableGlobals.listOfItemsInAColumn = await new Array();
    await listItems.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      let text = await item.getText();
      if (moment(text, "MMM DD YYYY h:mm a", true).isValid()) {
        const convertedDate = await moment(text, "MMM DD YYYY h:mm a").format("MM DD YYYY HH:mm");
        await SortTableGlobals.listOfItemsInAColumn.push(convertedDate);
      }
      else {
        await SortTableGlobals.listOfItemsInAColumn.push(text);
      }
    })
    return await SortTableGlobals.listOfItemsInAColumn;
  };

  public async sortAscending(): Promise<any[]> {
    return SortTableGlobals.listItemsSortedInAscOrder = await SortTableGlobals.listOfItemsInAColumn.sort(function(a,b) { return a - b;});
  };

  public async sortDescending(): Promise<any[]> {
    return SortTableGlobals.listItemsSortedInDesOrder = await SortTableGlobals.listOfItemsInAColumn.sort(function(a,b) { return b - a;});
  };

  public async sortTheTable(listItems, sortOrder: string = 'asc') {
    await this.getlistOfItemsInAColumn(listItems);

    if (sortOrder === "asc") {
      await this.sortAscending();
    }

    else if (sortOrder === "des") {
      await this.sortDescending();
    }

    else {
      await this.sortAscending();
    }
  }

}