import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns } from "../pages/closeout-rental-equipment.page";

export async function addNewRentalEquipment(rowNumber, values: string[]): Promise<void> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const keys = Object.keys(RentalEquipmentGridColumns);

  for(let i=0, colIndex=0; i<= values.length-1; i++, colIndex++){
    await closeoutRentalEquipmentPage.enterNewValueInGridCell(rowNumber, RentalEquipmentGridColumns[keys[colIndex]] , values[i]);
    if(i === values.length-1){
      await closeoutRentalEquipmentPage.acceptNewGridValueUsingEnterKey(rowNumber, RentalEquipmentGridColumns[keys[colIndex]]);
    }else{
      await closeoutRentalEquipmentPage.tabToNextCell(rowNumber, RentalEquipmentGridColumns[keys[colIndex]]);
    }
    if(RentalEquipmentGridColumns[keys[colIndex]] === 'rentalRate' || RentalEquipmentGridColumns[keys[colIndex]] === 'markup'){
      colIndex++;
    }
  }
}

export async function addMultipleItems(rowNumber: number, noOfRows: number, values:string[][]): Promise<void> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  for(let i = 0; i <= noOfRows-1; i++){
    await addNewRentalEquipment(rowNumber, values[i]);
    await closeoutRentalEquipmentPage.clickAddPrelimsButton();
  }
}