import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../pages/schedule-items.page";

export async function addNewItem(rowNumber, values: string[]): Promise<void> {
  const scheduleItemsPage = new ScheduleItemsPage();

  await scheduleItemsPage.enterNewValueInGridCell(rowNumber, ScheduleItemsGridColumns.Symbol, values[0]);
  await scheduleItemsPage.tabToNextCell(rowNumber, ScheduleItemsGridColumns.Symbol);
  await scheduleItemsPage.enterNewValueInGridCell(rowNumber, ScheduleItemsGridColumns.Description, values[1]);
  await scheduleItemsPage.tabToNextCell(rowNumber, ScheduleItemsGridColumns.Description);
  await scheduleItemsPage.enterNewValueInGridCell(rowNumber, ScheduleItemsGridColumns.ItemType, values[2]);
  await scheduleItemsPage.tabToNextCell(rowNumber, ScheduleItemsGridColumns.ItemType);
  await scheduleItemsPage.enterNewValueInGridCell(rowNumber, ScheduleItemsGridColumns.Labor, values[3]);
  await scheduleItemsPage.tabToNextCell(rowNumber, ScheduleItemsGridColumns.Labor);
  await scheduleItemsPage.enterNewValueInGridCell(rowNumber, ScheduleItemsGridColumns.Price, values[4]);
  await scheduleItemsPage.tabToNextCell(rowNumber, ScheduleItemsGridColumns.Price);
  await scheduleItemsPage.enterNewValueInGridCell(rowNumber, ScheduleItemsGridColumns.QuantityIs, values[5]);
  await scheduleItemsPage.acceptNewGridValueUsingEnterKey(rowNumber, ScheduleItemsGridColumns.QuantityIs);
}

export async function addMultipleItems(rowNumber: number, noOfRows: number, values:string[][]): Promise<void> {
  const scheduleItemsPage = new ScheduleItemsPage();

  for(let i = 0; i <= noOfRows-1; i++){
    await addNewItem(rowNumber, values[i]);
    await scheduleItemsPage.clickGridCell(rowNumber+1, ScheduleItemsGridColumns.Symbol);
    rowNumber++;
  }
}