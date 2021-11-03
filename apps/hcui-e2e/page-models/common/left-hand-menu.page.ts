import { by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class LeftHandMenuPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  BackToLaborLink = element(by.id('btnBackToLabor'));
  CloseoutLink = element(by.id('menuCloseout'));
  LaborLink = element(by.id('menuLabor'));
  MyContentLink = element(by.id('menuMycontent'));
  SummaryLink = element(by.id('menuSummary'));
  TakeoffGraphicalLink = element(by.id('menuGraphicalTakeoff'));
  TakeoffFullScreenLink = element(by.id('menuEstimateTakeoff'));
  
  public async ClickBackToLaborLink() {
    await this.EventHandler.Click(this.BackToLaborLink);
  }

  public async ClickCloseoutLink() {
    await this.EventHandler.Click(this.CloseoutLink);
  }

  public async ClickLaborLink() {
    await this.EventHandler.Click(this.LaborLink);
  }

  public async ClickMyContentLink() {
    await this.EventHandler.Click(this.MyContentLink);
  }

  public async ClickSummaryLink() {
    await this.EventHandler.Click(this.SummaryLink);
  }

  public async ClickTakeoffLink(fullScreen?) {
    fullScreen ? await this.EventHandler.Click(this.TakeoffFullScreenLink) : await this.EventHandler.Click(this.TakeoffGraphicalLink);
    }

  
} // end LeftHandMenuPage
