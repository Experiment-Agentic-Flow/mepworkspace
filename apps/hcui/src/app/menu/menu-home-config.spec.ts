import { TestBed, inject } from '@angular/core/testing';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StoreModule } from '@ngrx/store';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MyContentMenuService } from '../services/my-content-menu.service';
import { AllEstimatesMenuService } from '../services/all-estimates-menu.service';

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
    allEstimates() {
      return { id: 'menuAllEstimates' } as Menu;
    },
  };

  const myDistributorsMenuServiceStub = {
    distributorManagement$: of([]),
  };

  const myContentMenuServiceStub = {
    myContentManagement$: of({ id: 'menuMycontent' } as Menu),
  };

  let myAllEstimatesMenuServiceStub;

  beforeEach(() => {
    myAllEstimatesMenuServiceStub = {
      allEstimatesManagement$: of([]),
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        MenuHomeConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        {
          provide: MyDistributorsMenuService,
          useFactory: () => MockService(MyDistributorsMenuService, myDistributorsMenuServiceStub),
        },
        {
          provide: MyContentMenuService,
          useFactory: () => MockService(MyContentMenuService, myContentMenuServiceStub),
        },
        {
          provide: AllEstimatesMenuService,
          useFactory: () => MockService(AllEstimatesMenuService, myAllEstimatesMenuServiceStub),
        },
      ],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the home menu with projects', () => {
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

  it('should get the home menu with all estimates and projects should get the home menu with all estimates, projects, mycontent and contacts when allEstimatesManagement$ contains menuAllEstimates', () => {
    myAllEstimatesMenuServiceStub.allEstimatesManagement$ = of([{ id: 'menuAllEstimates' } as Menu]);
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(2);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuBottom.length).toEqual(2);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMycontent');
    expect(emissions[0].menuBottom[1].id).toEqual('menuContacts');
  });


  it('should get the home menu without all estimates when allEstimatesManagement$ is empty array', () => {
    myAllEstimatesMenuServiceStub.allEstimatesManagement$ = of([]);
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).not.toEqual('menuAllEstimates');
  });
});
