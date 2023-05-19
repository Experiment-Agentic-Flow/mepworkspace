import { TestBed, inject } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StoreModule } from '@ngrx/store';

describe('MenuHomeConfig', () => {
  const menuDefinitionStub = {
    takeoff() {
      return <any>{ id: 'menuTakeoff' };
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        MenuHomeConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
      ],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the home menu with takeoff', () => {
    const subject = TestBed.inject(MenuHomeConfig);
    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('menuTakeoff');
  });
});
