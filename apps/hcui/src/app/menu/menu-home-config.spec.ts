import { TestBed, inject } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { TRANSLOCO_NUMBER_TRANSFORMER } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {
  const menuDefinitionStub = {
    projects() {
      return <any>{ id: 'menuProjects' };
    },
    estimates() {
      return <any>{ id: 'menuEstimates' };
    },
    contacts() {
      return <any>{ id: 'menuContacts' };
    },
    myContent() {
      return <any>{ id: 'menuMycontent' };
    },
    myDistributors() {
      return <any>{ id: 'menuMyDistributors' };
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuHomeConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, { featureProjects$: of(false), featureDistributorManagement$: of(false) }),
        },
      ],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the home menu with projects when featureProjects is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);

    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuBottom.length).toEqual(2);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMycontent');
    expect(emissions[0].menuBottom[1].id).toEqual('menuContacts');
  });

  it('should get the home menu with estimates when featureProjects is false', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(false);

    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuBottom.length).toEqual(2);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMycontent');
    expect(emissions[0].menuBottom[1].id).toEqual('menuContacts');
  });

  it('should get the bottom menu with distributor management when featureDistributorManagement is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDistributorManagement$ = of(true);

    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(3);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMycontent');
    expect(emissions[0].menuBottom[1].id).toEqual('menuMyDistributors');
    expect(emissions[0].menuBottom[2].id).toEqual('menuContacts');
  });
});
