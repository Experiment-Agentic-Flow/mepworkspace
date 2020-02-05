import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns } from "../pages/closeout-rental-equipment.page";
import { browser } from "protractor";

export async function addNewRentalEquipment(rowNumber, values: string[]): Promise<void> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const keys = Object.keys(RentalEquipmentGridColumns);

  await browser.waitForAngularEnabled(false);

  await closeoutRentalEquipmentPage.clickAddPrelimsButton();

  for (let i = 0, colIndex = 0; i <= values.length - 1; i++ , colIndex++) {
    await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns[keys[colIndex]], values[i]);
    if (i === values.length - 1) {
      await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(rowNumber, RentalEquipmentGridColumns[keys[colIndex]]);
    } else {
      await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns[keys[colIndex]]);
    }
    if (RentalEquipmentGridColumns[keys[colIndex]] === 'rentalRate' || RentalEquipmentGridColumns[keys[colIndex]] === 'markup') {
      colIndex++;
    }
  }
  await browser.waitForAngularEnabled(true);
}

export async function addMultipleRentalEquipments(rowNumber: number, noOfRows: number, values: string[][]): Promise<void> {
  for (let i = 0; i <= noOfRows - 1; i++) {
    await addNewRentalEquipment(rowNumber, values[i]);
  }
}

export async function deleteRentalEquipments(rowNumbers: number[]): Promise<void> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  let noOfRowsDeleted = 0;
  for (let i = 0; i <= rowNumbers.length - 1; i++) {
    await closeoutRentalEquipmentPage.clickDeleteEquipmentImage(rowNumbers[i-noOfRowsDeleted]);
    noOfRowsDeleted++;
  }
}