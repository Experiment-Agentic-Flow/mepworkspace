import { by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class MenuPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  EstimatesMenu = element(by.id('menuEstimates'));
  DrawingsMenu = element(by.id('menuDrawings'));
  TakeoffMenu = element(by.id('menuEstimateTakeoff'));
  SummaryMenu = element(by.id('menuSummary'));
  CloseoutMenu = element(by.id('menuCloseout'));
  LaborMenu = element(by.id('menuLabor'));
  RentalEquipmentMenu = element(by.id('menuRentalEquipment'));
  GeneralExpensesMenu = element(by.id('menuGeneralExpenses'));
  SubContractorsMenu = element(by.id('menuSubContractors'));
  FinalPricingMenu = element(by.id('menuFinalPricing'));
  MyContentMenu = element(by.id('menuMycontent'));
  ContactsMenu = element(by.id('menuContacts'));
  BackToLaborButton = element(by.id('btnBackToLabor'));
  NavigationHamburger = element(by.id('topNavigationHamburger'));


  public async ClickMenu(menuname: string) {
    await this.EventHandler.Click(element(by.id('menu'+menuname)));
  }

  public async ClickNavigationHamburger() {
    await this.EventHandler.Click(this.NavigationHamburger);
  }

  public async ClickEstimatesMenu() {
    await this.EventHandler.Click(this.EstimatesMenu);
  }
  
  public async ClickDrawingsMenu() {
    await this.EventHandler.Click(this.DrawingsMenu);
  }

  public async ClickTakeoffMenu() {
    await this.EventHandler.Click(this.TakeoffMenu);
  }

  public async ClickSummaryMenu() {
    await this.EventHandler.Click(this.SummaryMenu);
  }

  public async ClickCloseoutMenu() {
    await this.EventHandler.Click(this.CloseoutMenu);
  }

  public async ClickLaborMenu() {
    await this.EventHandler.Click(this.LaborMenu);
  }

  public async ClickRentalEquipmentMenu() {
    await this.EventHandler.Click(this.RentalEquipmentMenu);
  }

  public async ClickGeneralExpensesMenu() {
    await this.EventHandler.Click(this.GeneralExpensesMenu);
  }

  public async ClickSubContractorsMenu() {
    await this.EventHandler.Click(this.SubContractorsMenu);
  }

  public async ClickFinalPricingMenu() {
    await this.EventHandler.Click(this.FinalPricingMenu);
  }

  public async ClickMyContentMenu() {
    await this.EventHandler.Click(this.MyContentMenu);
  }

  public async ClickContactsMenu() {
    await this.EventHandler.Click(this.ContactsMenu);
  }

  public async ClickBackToLabor() {
    await this.EventHandler.Click(this.BackToLaborButton);
  }

} // end MenuPage
