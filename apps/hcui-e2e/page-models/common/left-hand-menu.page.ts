import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class LeftHandMenuPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  BackToLaborLink = element(by.id('btnBackToLabor'));
  CloseoutLink = element(by.id('menuCloseout'));
  EstimatesLink = element(by.id('menuEstimates'));
  LaborLink = element(by.id('menuLabor'));
  MyContentLink = element(by.id('menuMycontent'));
  ProjectsLink = element(by.id('menuProjects'));
  SummaryLink = element(by.id('menuSummary'));
  TakeoffGraphicalLink = element(by.id('menuGraphicalTakeoff'));
  TakeoffFullScreenLink = element(by.id('menuEstimateTakeoff'));
  
  public async ClickBackToLaborLink() {
    await this.EventHandler.Click(this.BackToLaborLink);
  }

  public async ClickCloseoutLink() {
    await this.EventHandler.Click(this.CloseoutLink);
  }
  
  public async ClickEstimatesLink() {
    await this.EventHandler.Click(this.EstimatesLink);
  }

  public async ClickLaborLink() {
    await this.EventHandler.Click(this.LaborLink);
  }

  public async ClickMyContentLink() {
    await this.EventHandler.Click(this.MyContentLink);
  }
  
  public async ClickProjectsLink() {
    await this.EventHandler.Click(this.ProjectsLink);
    await browser.sleep(2000);
  }

  public async ClickSummaryLink() {
    await this.EventHandler.Click(this.SummaryLink);
  }

  public async ClickTakeoffLink(fullScreen?) {
    fullScreen ? await this.EventHandler.Click(this.TakeoffFullScreenLink) : await this.EventHandler.Click(this.TakeoffGraphicalLink);
    }

  
} // end LeftHandMenuPage
