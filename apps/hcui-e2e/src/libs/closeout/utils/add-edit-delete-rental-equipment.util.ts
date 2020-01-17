import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns } from "../pages/closeout-rental-equipment.page";

export async function addNewRentalEquipment(rowNumber, values: string[]): Promise<void> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  
  await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns.Description, values[0]);
  await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns.Description);
  await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns.Quantity, values[1]);
  await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns.Quantity);
  await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns.RentalLength, values[2]);
  await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns.RentalLength);
  await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns.RateType, values[3]);
  await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns.RateType);
  await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns.RentalRate, values[4]);
  await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns.RentalRate);
  await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns.Tax, values[5]);
  await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns.Tax);
  await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns.Overhead, values[6]);
  await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns.Overhead);
  await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns.Markup, values[7]);
  await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(rowNumber, RentalEquipmentGridColumns.Markup);
}

export async function addMultipleItems(rowNumber: number, noOfRows: number, values:string[][]): Promise<void> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  for(let i = 0; i <= noOfRows-1; i++){
    await addNewRentalEquipment(rowNumber, values[i]);
    await closeoutRentalEquipmentPage.clickAddPrelimsButton();
  }
}