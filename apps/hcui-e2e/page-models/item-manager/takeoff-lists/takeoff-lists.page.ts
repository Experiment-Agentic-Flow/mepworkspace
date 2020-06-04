import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';

export class TakeoffListsPage {
  ActiveTakeoffList = element(by.css('.grid-item-card active'));

  public async GetActiveTakeoffListName() {
    return await new EventHandler().GetElementText(this.ActiveTakeoffList);
  }
}
