import { by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class MenuPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  BackToEstimatesLink = element(by.id('btnBackEstimates'));
  CloseoutLink = element(by.id('closeout-link'));
  DrawingsLink = element(by.id('Drawings'));
  ItemsLlink = element(by.css('[ng-reflect-router-link="//item"]'));
  SignOutLink = element(by.id('user'));
  SummaryLink = element(by.id('summary-link'));
  SystemsLink = element(by.id('Systems'));
  TakeoffLink = element(by.id('takeoff-link'));
  TicksheetLink = element(by.css('[ng-reflect-router-link="//ticksheet"]'));
  ViewAllEstimatesLine = element(by.css('[ng-reflect-router-link="/estimates"]'));

  public async ClickDrawingsLink() {
    await this.EventHandler.Click(this.DrawingsLink);
  }

  public async ClickSystemsLink() {
    await this.EventHandler.Click(this.SystemsLink);
  }

  public async ClickTakeoffLink() {
    await this.EventHandler.Click(this.TakeoffLink);
  }

  public async ClickTicksheetLink() {
    await this.EventHandler.Click(this.TicksheetLink);
  }

  public async ClickCloseoutLink() {
    await this.EventHandler.Click(this.CloseoutLink);
  }

  public async ClickItemsLlink() {
    await this.EventHandler.Click(this.ItemsLlink);
  }

  public async ClickBackToEstimatesLink() {
    await this.EventHandler.Click(this.BackToEstimatesLink);
  }

  public async ClickSignOutLink() {
    await this.EventHandler.Click(this.SignOutLink);
  }

  public async ClickViewAllEstimatesLine() {
    await this.EventHandler.Click(this.ViewAllEstimatesLine);
  }

  public async ClickSummaryLink() {
    await this.EventHandler.Click(this.SummaryLink);
  }
} // end MenuPage
