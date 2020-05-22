import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class MenuPage {
  DrawingsLink = element(by.id('Drawings'));
  SystemsLink = element(by.id('Systems'));
  TakeoffLink = element(by.id('takeoff-link'));
  TicksheetLink = element(by.css('[ng-reflect-router-link="//ticksheet"]'));
  CloseoutLink = element(by.id('closeout-link'));
  ItemsLlink = element(by.css('[ng-reflect-router-link="//item"]'));
  BackToEstimatesLink = element(by.id('btnBackEstimates'));
  SignOutLink = element(by.id('user'));
  ViewAllEstimatesLine = element(by.css('[ng-reflect-router-link="/estimates"]'));
  SummaryLink = element(by.id('summary-link'));

  public async ClickDrawingsLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingsLink);

    await this.DrawingsLink.click();
  }

  public async ClickSystemsLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SystemsLink);

    await this.SystemsLink.click();
  }

  public async ClickTakeoffLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TakeoffLink);

    await this.TakeoffLink.click();
  }

  public async ClickTicksheetLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TicksheetLink);

    await this.TicksheetLink.click();
  }

  public async ClickCloseoutLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CloseoutLink);

    await this.CloseoutLink.click();
  }

  public async ClickItemsLlink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ItemsLlink);

    await this.ItemsLlink.click();
  }

  public async ClickBackToEstimatesLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.BackToEstimatesLink);

    await this.BackToEstimatesLink.click();
  }

  public async ClickSignOutLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SignOutLink);

    await this.SignOutLink.click();
  }

  public async ClickViewAllEstimatesLine(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ViewAllEstimatesLine);

    await this.ViewAllEstimatesLine.click();
  }

  public async ClickSummaryLink(): Promise<any> {
    await this.SummaryLink.click();

    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SummaryLink);

    await this.SummaryLink.click();
  }
} // end MenuPage
