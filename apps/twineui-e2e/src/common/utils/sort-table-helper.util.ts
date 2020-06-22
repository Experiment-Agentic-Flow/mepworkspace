import { browser, ElementFinder, element, by, protractor } from 'protractor';
import * as moment from 'moment'
import { SortTableGlobals } from '../../globals/sort-table-global';
import { async } from 'q';


export class SortTableUtil {
    
    // initial value is for english
    private static _comparisonLocale = 'en'; 
    // this is the basic locale collator, so it correctly sorts accented letters and upper and lower case in the ways different languages/countries prefer
    private static _comparisonCollator = new Intl.Collator(SortTableUtil._comparisonLocale, { sensitivity: "variant" }); 
    // this collator also includes smart number sorting (so "hello 2" will sort before "hello 10" )
    private static _comparisonCollatorSmartNumber = new Intl.Collator(SortTableUtil._comparisonLocale, { sensitivity: "variant", numeric: true }); 

    // getter for locale ('en', 'de', etc)
    static get comparisonLocale(): string {
        return SortTableUtil._comparisonLocale;
    }

    // setter for locale ('en', 'de', etc)
    static set comparisonLocale(comparisonLocale: string) {
        SortTableUtil._comparisonCollator = new Intl.Collator(comparisonLocale, { sensitivity: "variant" }); 
        SortTableUtil._comparisonCollatorSmartNumber = new Intl.Collator(comparisonLocale, { sensitivity: "variant", numeric: true }); 
    }

  static compareStrings(string1: string, string2: string, smartNumber = true): number {
    if (smartNumber)
      return SortTableUtil._comparisonCollatorSmartNumber.compare(string1, string2);
    else
      return SortTableUtil._comparisonCollator.compare(string1, string2);
  }

  public async getlistOfItemsInAColumn(listItems): Promise<string[]> {
    SortTableGlobals.listOfItemsInAColumn = await new Array();
    // can we add a type to "item"?  Or is it "any"?"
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
    return SortTableGlobals.listItemsSortedInAscOrder = await SortTableGlobals.listOfItemsInAColumn.sort((string1: string, string2: string) => SortTableUtil.compareStrings(string1, string2));
  };

  public async sortDescending(): Promise<any[]> {
    return SortTableGlobals.listItemsSortedInDesOrder = await SortTableGlobals.listOfItemsInAColumn.sort((string1: string, string2: string) => SortTableUtil.compareStrings(string2, string1));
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