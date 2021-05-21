import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Menu } from './menu';

@Injectable({
  providedIn: 'root'
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}
  estimates() {
    const menuEstimates = new Menu();
    menuEstimates.text = this.translocoService.translate('leftNavigation.estimates');
    menuEstimates.link = '/estimates';
    menuEstimates.icon = 'icon';
    menuEstimates.items = [];
    return menuEstimates;
  }

  contracts() {
    const menuContracts = new Menu();
    menuContracts.text = this.translocoService.translate('leftNavigation.contracts');
    menuContracts.link = '/contracts';
    menuContracts.icon = 'icon';
    menuContracts.items = [];
    return menuContracts;
  }
  drawings() {
    const menuDrawing = new Menu();
    menuDrawing.text = this.translocoService.translate('leftNavigation.drawings');
    menuDrawing.link = '/drawings';
    menuDrawing.icon = 'icon';
    menuDrawing.items = [];
    return menuDrawing;
  }

  takeoff() {
    const menuTakeoff = new Menu();
    menuTakeoff.text = this.translocoService.translate('leftNavigation.takeoff');
    menuTakeoff.link = '/takeoff';
    menuTakeoff.icon = 'icon';
    menuTakeoff.items = [];
    return menuTakeoff;
  }

  summary() {
    const menuSummary = new Menu();
    menuSummary.text = this.translocoService.translate('leftNavigation.summary');
    menuSummary.link = '/summary';
    menuSummary.icon = 'icon';
    menuSummary.items = [];
    return menuSummary;
  }



  myContent() {
    const menuMyContent = new Menu();
    menuMyContent.text = this.translocoService.translate('leftNavigation.myContent');
    menuMyContent.link = '/mycontent';
    menuMyContent.icon = 'icon';
    menuMyContent.items = [];
    return menuMyContent;
  }

  sites() {
    const menuSites = new Menu();
    menuSites.text = this.translocoService.translate('leftNavigation.sites');
    menuSites.link = '/sites';
    menuSites.icon = 'icon';
    menuSites.items = [];
    return menuSites;
  }
  contacts() {
    const menuContacts = new Menu();
    menuContacts.text = this.translocoService.translate('leftNavigation.contacts');
    menuContacts.link = '/contacts';
    menuContacts.icon = 'icon';
    menuContacts.items = [];
    return menuContacts;
  }
  labour() {
    const menuLabour = new Menu();
    menuLabour.text = this.translocoService.translate('leftNavigation.labor');
    menuLabour.link = '/Llbor';
    menuLabour.icon = 'icon';
    menuLabour.items = [];
    return menuLabour;
  }

  prelims() {
    const menuPrelims = new Menu();
    menuPrelims.text = this.translocoService.translate('leftNavigation.generalExpenses');
    menuPrelims.link = '/generalExpenses';
    menuPrelims.icon = 'icon';
    menuPrelims.items = [];
    return menuPrelims;
  }
  rentalEquipment	() {
    const menuRentalEquipment = new Menu();
    menuRentalEquipment.text = this.translocoService.translate('leftNavigation.rentalEquipment');
    menuRentalEquipment.link = '/rentalEquipment';
    menuRentalEquipment.icon = 'icon';
    menuRentalEquipment.items = [];
    return menuRentalEquipment;
  }

  subContractors	() {
    const menuSubContractors = new Menu();
    menuSubContractors.text = this.translocoService.translate('leftNavigation.subContractors');
    menuSubContractors.link = '/subContractors';
    menuSubContractors.icon = 'icon';
    menuSubContractors.items = [];
    return menuSubContractors;
  }

  finalPricing	() {
    const menuSubContractors = new Menu();
    menuSubContractors.text = this.translocoService.translate('leftNavigation.finalPricing');
    menuSubContractors.link = '/finalPricing';
    menuSubContractors.icon = 'icon';
    menuSubContractors.items = [];
    return menuSubContractors;
  }

  closeout() {
    const menuCloseOut = new Menu();
    menuCloseOut.text = this.translocoService.translate('leftNavigation.closeout');
    menuCloseOut.link = '/closeOut';
    menuCloseOut.icon = 'icon';
    menuCloseOut.items = [];
    menuCloseOut.items.push(this.labour());
    menuCloseOut.items.push(this.prelims());
    menuCloseOut.items.push(this.rentalEquipment());
    menuCloseOut.items.push(this.subContractors());
    menuCloseOut.items.push(this.finalPricing());

    return menuCloseOut;
  }
}
