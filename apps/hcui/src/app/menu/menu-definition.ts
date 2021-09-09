import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Menu } from './menu';

@Injectable({
  providedIn: 'root',
})
export class MenuDefinition {
  constructor(private translocoService: TranslocoService) {}
  estimates() {
    const menuEstimates = new Menu();
    menuEstimates.text = this.translocoService.translate('leftNavigation.estimates');
    menuEstimates.link = '/estimates';
    menuEstimates.icon = 'icon-estimates.svg';
    menuEstimates.items = [];
    menuEstimates.id = 'menuEstimates';
    return menuEstimates;
  }

  estimatesHome() {
    const menuEstimates = new Menu();
    menuEstimates.text = this.translocoService.translate('leftNavigation.estimates');
    menuEstimates.link = '/estimates';
    menuEstimates.id = 'menuEstimates';
    menuEstimates.icon = 'icon-estimates-home.svg';
    menuEstimates.items = [];
    return menuEstimates;
  }

  drawings() {
    const menuDrawing = new Menu();
    menuDrawing.text = this.translocoService.translate('leftNavigation.drawings');
    menuDrawing.link = '/drawings';
    menuDrawing.id = 'menuDrawings';
    menuDrawing.icon = 'icon-drawings.svg';
    menuDrawing.items = [];
    return menuDrawing;
  }

  systems() {
    const menuSystems = new Menu();
    menuSystems.text = this.translocoService.translate('leftNavigation.systems');
    menuSystems.link = '/systems';
    menuSystems.id = 'menuSystems';
    menuSystems.icon = 'icon-systems.svg';
    menuSystems.items = [];
    return menuSystems;
  }

  takeoff() {
    const menuTakeoff = new Menu();
    menuTakeoff.text = this.translocoService.translate('leftNavigation.takeoff');
    menuTakeoff.link = '/takeoff';
    menuTakeoff.id = 'menuTakeoff';
    menuTakeoff.icon = 'icon-takeoff.svg';
    menuTakeoff.items = [];
    return menuTakeoff;
  }

  ticksheet() {
    const menuTakeoff = new Menu();
    menuTakeoff.text = this.translocoService.translate('leftNavigation.takeoff');
    menuTakeoff.link = '/ticksheet';
    menuTakeoff.id = 'menuTicksheet';
    menuTakeoff.icon = 'icon-takeoff.svg';
    menuTakeoff.items = [];
    return menuTakeoff;
  }

  graphicalTakeoff() {
    const menuTakeoff = new Menu();
    menuTakeoff.text = this.translocoService.translate('leftNavigation.takeoff');
    menuTakeoff.link = '/graphical-takeoff';
    menuTakeoff.id = 'menuGraphicalTakeoff';
    menuTakeoff.icon = 'icon-takeoff.svg';
    menuTakeoff.items = [];
    return menuTakeoff;
  }

  estimateTakeoff() {
    const menuTakeoff = new Menu();
    menuTakeoff.text = this.translocoService.translate('leftNavigation.takeoff');
    menuTakeoff.link = '/estimate-takeoff/audit-trail';
    menuTakeoff.id = 'menuEstimateTakeoff';
    menuTakeoff.icon = 'icon-takeoff.svg';
    menuTakeoff.items = [];
    return menuTakeoff;
  }

  summary() {
    const menuSummary = new Menu();
    menuSummary.text = this.translocoService.translate('leftNavigation.summary');
    menuSummary.link = '/summary';
    menuSummary.id = 'menuSummary';
    menuSummary.icon = 'icon-summary.svg';
    menuSummary.items = [];
    return menuSummary;
  }

  myContent() {
    const menuMyContent = new Menu();
    menuMyContent.text = this.translocoService.translate('leftNavigation.myContent');
    menuMyContent.link = '/mycontent';
    menuMyContent.id = 'menuMycontent';
    menuMyContent.icon = 'icon-mycontent.svg';
    menuMyContent.items = [];
    return menuMyContent;
  }

  myDistributors() {
    const menuMyDistributors = new Menu();
    menuMyDistributors.text = this.translocoService.translate('leftNavigation.myDistributors');
    menuMyDistributors.link = '/mydistributors';
    menuMyDistributors.id = 'menuMyDistributors';
    menuMyDistributors.icon = 'icon-mydistributors.svg';
    menuMyDistributors.items = [];
    return menuMyDistributors;
  }

  sites() {
    const menuSites = new Menu();
    menuSites.text = this.translocoService.translate('leftNavigation.sites');
    menuSites.link = '/sites';
    menuSites.id = 'menuSites';
    menuSites.icon = 'icon-sites.svg';
    menuSites.items = [];
    return menuSites;
  }

  contacts() {
    const menuContacts = new Menu();
    menuContacts.text = this.translocoService.translate('leftNavigation.contacts');
    menuContacts.link = '/contacts';
    menuContacts.icon = 'icon-contacts.svg';
    menuContacts.id = 'menuContacts';
    menuContacts.items = [];
    return menuContacts;
  }

  labor() {
    const menuLabour = new Menu();
    menuLabour.text = this.translocoService.translate('leftNavigation.labor');
    menuLabour.link = '/estimate-closeout/labor';
    menuLabour.id = 'menuLabor';
    menuLabour.icon = 'icon-submenu.svg';
    menuLabour.items = [];
    return menuLabour;
  }

  prelims() {
    const menuPrelims = new Menu();
    menuPrelims.text = this.translocoService.translate('leftNavigation.generalExpenses');
    menuPrelims.link = '/estimate-closeout/general-expenses';
    menuPrelims.id = 'menuGeneralExpenses';
    menuPrelims.icon = 'icon-submenu.svg';
    menuPrelims.items = [];
    return menuPrelims;
  }

  rentalEquipment() {
    const menuRentalEquipment = new Menu();
    menuRentalEquipment.text = this.translocoService.translate('leftNavigation.rentalEquipment');
    menuRentalEquipment.link = '/estimate-closeout/rental-equipment';
    menuRentalEquipment.id = 'menuRentalEquipment';
    menuRentalEquipment.icon = 'icon-submenu.svg';
    menuRentalEquipment.items = [];
    return menuRentalEquipment;
  }

  subContractors() {
    const menuSubContractors = new Menu();
    menuSubContractors.text = this.translocoService.translate('leftNavigation.subContractors');
    menuSubContractors.link = '/estimate-closeout/sub-contractors';
    menuSubContractors.id = 'menuSubContractors';
    menuSubContractors.icon = 'icon-submenu.svg';
    menuSubContractors.items = [];
    return menuSubContractors;
  }

  finalPricing() {
    const menuSubContractors = new Menu();
    menuSubContractors.text = this.translocoService.translate('leftNavigation.finalPricing');
    menuSubContractors.link = '/estimate-closeout/final-pricing';
    menuSubContractors.id = 'menuFinalPricing';
    menuSubContractors.icon = 'icon-submenu.svg';
    menuSubContractors.items = [];
    return menuSubContractors;
  }

  closeout() {
    const menuCloseOut = new Menu();
    menuCloseOut.text = this.translocoService.translate('leftNavigation.closeout');
    menuCloseOut.link = '/estimate-closeout';
    menuCloseOut.id = 'menuCloseout';
    menuCloseOut.icon = 'icon-closeout.svg';
    menuCloseOut.items = [];
    menuCloseOut.items.push(this.labor());
    menuCloseOut.items.push(this.rentalEquipment());
    menuCloseOut.items.push(this.prelims());
    menuCloseOut.items.push(this.subContractors());
    menuCloseOut.items.push(this.finalPricing());

    return menuCloseOut;
  }

  oldCloseout() {
    const menuOldCloseOut = new Menu();
    menuOldCloseOut.text = this.translocoService.translate('leftNavigation.closeout');

    menuOldCloseOut.link = '/closeout';
    menuOldCloseOut.id = 'menuCloseout';
    menuOldCloseOut.icon = 'icon-closeout.svg';
    menuOldCloseOut.items = [];

    return menuOldCloseOut;
  }

  attachments() {
    const menuAttachments = new Menu();
    menuAttachments.text = this.translocoService.translate('leftNavigation.attachments');
    menuAttachments.link = '/attachments';
    menuAttachments.icon = 'icon-attachments.svg';
    menuAttachments.items = [];
    menuAttachments.id = 'menuAttachments';

    return menuAttachments;
  }

  projects() {
    const menuProjects = new Menu();
    menuProjects.text = this.translocoService.translate('leftNavigation.projects');
    menuProjects.link = '/projects';
    menuProjects.icon = 'icon-project.svg';
    menuProjects.items = [];
    menuProjects.id = 'menuProjects';

    return menuProjects;
  }

  separator() {
    const menuSeparator = new Menu();
    menuSeparator.isSeparator = true;

    return menuSeparator;
  }
}
