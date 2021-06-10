import { browser, by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class LogonPage {
  readonly EC = protractor.ExpectedConditions;

  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  FailedLogonMessage = element.all(by.css('[class="alert alert-danger"]')).first();
  NextButton = element(by.css('[name="username-submit"]'));
  Password = element(by.css('[name=password]'));
  SignIn = element(by.css('[name="password-submit"]'));
  UserName = element(by.css('[name="username"]'));
  AcceptCookies = element(by.id("onetrust-accept-btn-handler"));

  // Used for load testing - do not remove
  // 101 seconds - 2000 users at 20 per second is 100 seconds so use 101 to avoid collisions
  // static numberOfMilliseconds = 101000;
  // static randomWaitTimeToLogon = Math.floor(Math.random() * LogonPage.numberOfMilliseconds);
  // static remainingWaitTimeBeforeStartingTest = LogonPage.numberOfMilliseconds - LogonPage.randomWaitTimeToLogon;

  public async GetPage(url: string) {
    // Used for load testing - do not remove
    //let randomNumber = 0;
    //let randomNumber = await Math.floor(Math.random() * 30001); // 30 seconds
    // const randomNumber = Math.floor(Math.random() * 30001); // 30 seconds
    // console.log('RandomNumber: ' + randomNumber + ' !!!');

    // Used for load testing - do not remove
    // Uncomment to have the logon have a delayed start - ex. load testing
    //browser.sleep(randomNumber);

    // this allows me to use the element(...) syntax
    // instead of browser.driver.findElement(...) since this isn't an angular.js page
    browser.waitForAngularEnabled(false);

    await browser.driver.get(url);
  }

  public async EnterEmail(email: string) {
    await this.EventHandler.ClearAndClick(this.UserName);
    await this.EventHandler.SendKeys(email);
  }

  public async EnterPassword(password: string) {
    await this.EventHandler.ClearAndClick(this.Password);
    await this.EventHandler.SendKeys(password);
  }

  public async ClickSignIn() {
    await this.EventHandler.Click(this.SignIn);
  }

  public async ReturnFailedLogonMessage() {
    return await this.EventHandler.GetElementText(this.FailedLogonMessage);
  }

  public async ClickNextButton() {
    await this.EventHandler.Click(this.NextButton);
  }
  public async ClickAcceptCookies() {
    await browser.wait(this.EC.visibilityOf(this.AcceptCookies), 5000);
    await this.EventHandler.Click(this.AcceptCookies);
  }
} // end LogonPage
