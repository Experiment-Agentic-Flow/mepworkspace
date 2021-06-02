/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {
  const menuDefinitionStub = {
    estimates() {},
    myContent() {},
    contacts() {},
    sites() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MenuHomeConfig, { provide: MenuDefinition, useFactory: () => menuDefinitionStub }],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the home menu', () => {
    const subject = new MenuHomeConfig(<any>{
      estimates() {
        const menuEstimates = new Menu();
        menuEstimates.text = 'leftNavigation.estimates';
        menuEstimates.link = '/estimates';
        menuEstimates.icon = 'icon-estimates.svg';
        menuEstimates.items = [];
        menuEstimates.id = 'menuEstimates';
        return menuEstimates;
      },
      myContent() {
        const menuMyContent = new Menu();
        menuMyContent.text ='leftNavigation.myContent';
        menuMyContent.link = '/mycontent';
        menuMyContent.id = 'menuMycontent';
        menuMyContent.icon = 'icon-mycontent.svg';
        menuMyContent.items = [];
        return menuMyContent;
      },

      sites() {
        const menuSites = new Menu();
        menuSites.text = 'leftNavigation.sites';
        menuSites.link = '/sites';
        menuSites.id = 'menuSites';
        menuSites.icon = 'icon-sites.svg';
        menuSites.items = [];
        return menuSites;
      },
      contacts() {
        const menuContacts = new Menu();
        menuContacts.text = 'leftNavigation.contacts';
        menuContacts.link = '/contacts';
        menuContacts.icon = 'icon-contacts.svg';
        menuContacts.id = 'menuContacts';
        menuContacts.items = [];
        return menuContacts;
      },
    });

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuBottom.length).toEqual(3);
  });
});
