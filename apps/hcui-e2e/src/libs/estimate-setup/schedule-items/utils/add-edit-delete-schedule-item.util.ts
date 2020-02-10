import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../pages/schedule-items.page";

export async function addNewScheduleItem(rowNumber, values: string[]): Promise<void> {
  const scheduleItemsPage = new ScheduleItemsPage();
  const keys = Object.keys(ScheduleItemsGridColumns);

  for (let i = 0; i <= values.length - 1; i++) {
    if (i !== values.length - 1){
      await scheduleItemsPage.enterNewValueInGridCell(rowNumber, ScheduleItemsGridColumns[keys[i]], values[i]);
      await scheduleItemsPage.tabToNextCell(rowNumber, ScheduleItemsGridColumns[keys[i]]);
    }else if (i === values.length - 1) {
      await scheduleItemsPage.acceptNewGridValueUsingEnterKey(rowNumber, ScheduleItemsGridColumns[keys[i]]);
    } 
  }
}

export async function addMultipleItems(rowNumber: number, noOfRows: number, values: string[][]): Promise<void> {
  for (let i = 0; i <= noOfRows - 1; i++) {
    await addNewScheduleItem(rowNumber, values[i]);
    rowNumber++;
  }
}