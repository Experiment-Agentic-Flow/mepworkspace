import { inject, TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';

describe('MenuHomeConfig', () => {
  const menuDefinitionStub = {
    companyHVAC() {
      return <any>{ id: 'dummyMenuId1' };
    },
    // projects() {
    //   return <any>{ id: 'dummyMenuId2' }; // Enable when projects are added
    // },
  };
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuHomeConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
      ],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the home menu with Company HVAC', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('dummyMenuId1');
    //expect(emissions[0].menuTop[1].id).toEqual('dummyMenuId2'); // Enable when projects are added
  });
});
