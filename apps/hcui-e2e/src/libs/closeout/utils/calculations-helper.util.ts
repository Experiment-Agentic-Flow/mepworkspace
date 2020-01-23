import { formatNumber } from "@angular/common";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns } from "../pages/closeout-rental-equipment.page";

export async function calculateSubTotal(rowNumber: number): Promise<string> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  
  const quantity = await closeoutRentalEquipmentPage.getValueInGridCell(rowNumber, RentalEquipmentGridColumns.Quantity);
  const rentalLength = await closeoutRentalEquipmentPage.getValueInGridCell(rowNumber, RentalEquipmentGridColumns.RentalLength);
  const rentalRate = await closeoutRentalEquipmentPage.getValueInGridCell(rowNumber, RentalEquipmentGridColumns.RentalRate);

  const subTotal = parseFloat(quantity.replace(',','')) * parseFloat(rentalLength.replace(',','')) * parseFloat(rentalRate.replace(',',''));
  return formatNumber(subTotal, 'en-US', '1.2-2')
}

export async function calculateTotalEquipmentCost(): Promise<string> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  let totalEquipmentCost = 0;
  const noOfRows = await closeoutRentalEquipmentPage.getNumberOfDataRows();
  for(let rowNumber = 0; rowNumber<=noOfRows-1 ; rowNumber++){
    const rowTotal = await closeoutRentalEquipmentPage.getValueInGridCell(rowNumber, RentalEquipmentGridColumns.Total);
    totalEquipmentCost = parseFloat(rowTotal.replace(',','')) + totalEquipmentCost;
  }
  return formatNumber(totalEquipmentCost, 'en-US', '1.2-2');
}

export async function calculateTotal(rowNumber: number): Promise<string> {
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

  const subTotal = await calculateSubTotal(rowNumber);

  const tax = await closeoutRentalEquipmentPage.getValueInGridCell(rowNumber, RentalEquipmentGridColumns.Tax);
  const appliedTax = (parseFloat(subTotal.replace(',','')) * parseFloat(tax.replace(',','')))/100;

  let newTotal = parseFloat(subTotal.replace(',','')) + appliedTax;

  const overhead = await closeoutRentalEquipmentPage.getValueInGridCell(rowNumber, RentalEquipmentGridColumns.Overhead);
  const appliedOverhead = newTotal * parseFloat(overhead.replace(',',''))/100;

  newTotal = newTotal + appliedOverhead;

  const markup = await closeoutRentalEquipmentPage.getValueInGridCell(rowNumber, RentalEquipmentGridColumns.Markup);
  const appliedMarkup = newTotal * parseFloat(markup.replace(',',''))/100;
 
  newTotal = newTotal + appliedMarkup;
  const roundedNewTotal = formatNumber(newTotal, 'en-US', '1.2-2');

  return roundedNewTotal;
}