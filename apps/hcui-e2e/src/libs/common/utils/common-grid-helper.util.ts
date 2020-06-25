import { Grids, CommonGridsPage } from "../pages/commonGridsPage.page";
import { CloseoutRentalEquipmentPage } from "../../closeout/pages/closeout-rental-equipment.page";

const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
const commonGridsPage = new CommonGridsPage();

export async function addNewRow(grid: Grids, gridColumns, values: string[]): Promise<void> {
  const keys = Object.keys(gridColumns);

  await closeoutRentalEquipmentPage.clickAddPrelimsButton();

  for (let i = 0, colIndex = 0; i <= values.length - 1; i++ , colIndex++) {
    await commonGridsPage.enterNewValueInGridCell(grid, gridColumns, 0, gridColumns[keys[colIndex]], values[i]);
    if (i === values.length - 1) {
      await commonGridsPage.acceptNewGridValueUsingEnterKey(grid, gridColumns, 0, gridColumns[keys[colIndex]]);
    } else {
      await closeoutRentalEquipmentPage.tabToNextCell(0, gridColumns[keys[colIndex]]);
    }
    if (grid === Grids.CloseoutRentalEquipmentGrid && gridColumns[keys[colIndex]] === 'rentalRate' || gridColumns[keys[colIndex]] === 'markup') {
      colIndex++;
    }
  }
}

export async function addMultipleRows(grid: Grids, gridColumns, noOfRows: number, values: string[][]): Promise<void> {
  for (let i = 0; i <= noOfRows - 1; i++) {
    await addNewRow(grid, gridColumns, values[i]);
  }
}

export async function deleteRentalEquipments(rowNumbers: number[]): Promise<void> {
  let noOfRowsDeleted = 0;
  for (let i = 0; i <= rowNumbers.length - 1; i++) {
    await closeoutRentalEquipmentPage.clickDeleteEquipmentImage(rowNumbers[i-noOfRowsDeleted]);
    noOfRowsDeleted++;
  }
}