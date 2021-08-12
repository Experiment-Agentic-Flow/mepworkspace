import { TestBed, inject } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {
  const menuDefinitionStub = {
    estimates() {},
    myContent() {},
    contacts() {},
    sites() {},
    attachments() {},
    separator() {},
  };

  const licenseFacadeStub: LicenseFacade = <any>{
    get featureProjectAttachments$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuHomeConfig,
        { provide: MenuDefinition, useFactory: () => menuDefinitionStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the home menu with attachments when featureProjectAttachments is true', () => {
    const subject = new MenuHomeConfig(
      <any>{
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
          menuMyContent.text = 'leftNavigation.myContent';
          menuMyContent.link = '/mycontent';
          menuMyContent.id = 'menuMycontent';
          menuMyContent.icon = 'icon-mycontent.svg';
          menuMyContent.items = [];
          return menuMyContent;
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
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{featureProjectAttachments$: of(true) }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(2);
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the home menu without attachments when featureProjectAttachments is false', () => {
    const subject = new MenuHomeConfig(
      <any>{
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
          menuMyContent.text = 'leftNavigation.myContent';
          menuMyContent.link = '/mycontent';
          menuMyContent.id = 'menuMycontent';
          menuMyContent.icon = 'icon-mycontent.svg';
          menuMyContent.items = [];
          return menuMyContent;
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
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{featureProjectAttachments$: of(false) }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuBottom.length).toEqual(2);
  });
});
