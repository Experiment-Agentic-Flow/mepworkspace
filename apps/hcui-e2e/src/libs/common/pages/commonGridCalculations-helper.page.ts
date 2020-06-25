import { formatNumber } from "@angular/common";
import { CommonGridsPage, Grids } from "./commonGridsPage.page";

const commonGridsPage = new CommonGridsPage();

export async function calculateSubTotalNew(grid: Grids, columns: any[], rowNumber: number, locale): Promise<string> {
    let subTotal = 1;
    const columnValue = [];

    for (let coloNumber = 0; coloNumber <= columns.length - 1; coloNumber++) {
        columnValue[coloNumber] = await commonGridsPage.getValueInGridCell(grid, rowNumber, columns[coloNumber]);
        subTotal = parseFloat(columnValue[coloNumber].replace(',', '')) * subTotal;
    }
    return formatNumber(subTotal, '' + locale, '1.2-2');
}

export async function calculateTotalCostNew(grid: Grids, gridColumns, locale): Promise<string> {
  let totalCost = 0;
  const noOfRows = await commonGridsPage.getNumberOfAllDataRows(grid);
  for(let rowNumber = 0; rowNumber<=noOfRows-1 ; rowNumber++){
    const rowTotal = await commonGridsPage.getValueInGridCell(grid, rowNumber, gridColumns.Total);
    totalCost = parseFloat(rowTotal.replace(',','')) + totalCost;
  }
  return formatNumber(totalCost, ''+locale, '1.2-2');
}

export async function calculateTotalNew(grid: Grids, gridColumns, columns: any[], rowNumber: number, locale): Promise<string> {
    const subTotal = await commonGridsPage.getValueInGridCell(grid, rowNumber, gridColumns.SubTotal);
    const columnValue = [];

    columnValue[0] = await commonGridsPage.getValueInGridCell(grid, rowNumber, columns[0]);
    let appliedValue = (parseFloat(subTotal.replace(',', '')) * parseFloat(columnValue[0].replace(',', ''))) / 100;
    let newTotal = parseFloat(subTotal.replace(',', '')) + appliedValue;

    for (let coloNumber = 1; coloNumber <= columns.length-1; coloNumber++) {
        columnValue[coloNumber] = await commonGridsPage.getValueInGridCell(grid, rowNumber, columns[coloNumber]);
        appliedValue = newTotal * parseFloat(columnValue[coloNumber].replace(',', '')) / 100;
        newTotal = newTotal + appliedValue;
    }

    const roundedNewTotal = formatNumber(newTotal, ''+locale, '1.2-2');

    return roundedNewTotal;
}