import { TestBed, inject } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {
  const menuDefinitionStub = {
    estimates() {},
    projects() {},
    myContent() {},
    myDistributors() {},
    contacts() {},
    sites() {},
    attachments() {},
    separator() {},
  };

  const licenseFacadeStub: LicenseFacade = <any>{
    get featureProjects$() {
      return EMPTY;
    },
    get featureDistributorManagement$() {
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

  it('should get the home menu with projects when featureProjects is true', () => {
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
        myDistributors() {
          const menuMyDistributors = new Menu();
          menuMyDistributors.text = this.translocoService.translate('leftNavigation.myDistributors');
          menuMyDistributors.link = '/mydistributors';
          menuMyDistributors.id = 'menuMyDistributors';
          menuMyDistributors.icon = 'icon-mydistributors.svg';
          menuMyDistributors.items = [];
          return menuMyDistributors;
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
        projects() {
          const menuProjects = new Menu();
          menuProjects.text = 'leftNavigation.projects';
          menuProjects.link = '/projects';
          menuProjects.icon = 'icon-project.svg';
          menuProjects.items = [];
          menuProjects.id = 'menuProjects';
          return menuProjects;
        },
      },
      <any>{ featureProjects$: of(true), featureDistributorManagement$: of(false) }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the home menu with estimates when featureProjects is false', () => {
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
        myDistributors() {
          const menuMyDistributors = new Menu();
          menuMyDistributors.text = this.translocoService.translate('leftNavigation.myDistributors');
          menuMyDistributors.link = '/mydistributors';
          menuMyDistributors.id = 'menuMyDistributors';
          menuMyDistributors.icon = 'icon-mydistributors.svg';
          menuMyDistributors.items = [];
          return menuMyDistributors;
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
      <any>{ featureProjects$: of(false), featureDistributorManagement$: of(false) }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuBottom.length).toEqual(2);
  });

  it('should get the bottom menu with distributor management when featureDistributorManagement is true', () => {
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
        myDistributors() {
          const menuMyDistributors = new Menu();
          menuMyDistributors.link = '/mydistributors';
          menuMyDistributors.id = 'menuMyDistributors';
          menuMyDistributors.icon = 'icon-mydistributors.svg';
          menuMyDistributors.items = [];
          return menuMyDistributors;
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
      <any>{ featureProjects$: of(false).pipe(tap(() => { console.log("test"); })), featureDistributorManagement$: of(true).pipe(tap(() => { console.log("jsklfs"); })), }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(3);
    expect(emissions[0].menuBottom[1].id).toEqual('menuMyDistributors');
  });
});
