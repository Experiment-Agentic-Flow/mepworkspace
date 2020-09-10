import { browser, by } from "protractor";

export class AssignSchedulePanePage {
  assignSchedulePane = browser.element(by.id('assign-schedule-pane'));
  allItemsInAssignSchedulePane = browser.element(by.css('[class="cdk-drop-list assign-schedule-list"]')).all(by.css('[class^="cdk-drag items-list-item"]'));
  selectAllScheduleItemsCheckbox = browser.element(by.id('selectAllScheduleItems'));

  async clickSelectAllScheduleItemsCheckbox(): Promise<void> {
    await this.selectAllScheduleItemsCheckbox.click();
  }

  async selectScheduleItem(scheduleItem: string): Promise<void> {
    await this.allItemsInAssignSchedulePane.filter(async (scheduleItemInPane) => {
      const scheduleItemName = await scheduleItemInPane.getText();
      return scheduleItemName === scheduleItem;
    }).first().element(by.tagName('dx-check-box')).element(by.css('span[class="dx-checkbox-icon"]')).click();
  }

  async getAllItemsInAssignSchedulePane(): Promise<string[]> {
    const scheduleItems: string[] = [];

    const noOfItemsInAssignSchedulePane = await this.allItemsInAssignSchedulePane.count();

    for (let i = 0; i <= noOfItemsInAssignSchedulePane - 1; i++) {
      const scheduleItemName = await this.allItemsInAssignSchedulePane.get(i).getText();
      scheduleItems.push(scheduleItemName);
    }

    return scheduleItems;
  }
}