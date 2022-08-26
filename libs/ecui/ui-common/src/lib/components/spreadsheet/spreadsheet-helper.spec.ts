import { SpreadsheetHelper } from "./spreadsheet-helper";

describe('SpreadsheetHelper', () => {

  it('call main functions minimally', () => {
      let spreadsheetHelper = new SpreadsheetHelper(undefined);

      spreadsheetHelper.print("hello");
      spreadsheetHelper.export("goodbye");
  });
});

