import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsMenuComponent } from './settings-menu.component';
import { of } from 'rxjs';
import { AuthFacade, CustomerFacade, LicenseFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { Routes } from '@angular/router';
import * as dialog from 'devextreme/ui/dialog';
import { Component } from '@angular/core';
import { LogsComponent } from '@hcworkspace/logger';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MockComponent } from 'ng-mocks';
import { FeatureToggleProviderComponent, FeatureToggleModule } from 'ngx-feature-toggle';

@Component({ template: '' })
class FakeComponent {}

describe('HeaderComponent', () => {
  let component: SettingsMenuComponent;
  let fixture: ComponentFixture<SettingsMenuComponent>;

  beforeEach(async(() => {
    const routes: Routes = [
      { path: 'takeoff', component: FakeComponent },
      { path: 'estimates', component: FakeComponent },
      { path: 'other', component: FakeComponent }
    ];

    const authFacadeStub = {
      get isAuthenticated$() { return of(null); },
      get userName$() { return of(null); },
      logout() {}
    };
    const customerFacadeStub = {
      get selectedCustomer$() { return of(null); }
    };

    const featureToggleData: any = {
      enableFirstText: false,
      enableSecondText: true,
    };

    const licenseFacadeStub = {
      get featureFlagData$() {return of( featureToggleData );}
    }

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule,
        HttpClientTestingModule,
        FeatureToggleModule,
        RouterTestingModule.withRoutes(routes)
      ],
      declarations: [SettingsMenuComponent, FakeComponent, MockComponent(LogsComponent) ],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub},
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub}
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should log out', () => {
    spyOn(dialog, 'custom').and.callThrough();
    const stub = TestBed.get(AuthFacade);
    spyOn(stub, 'logout');

    component.logout();
  })

  it('should invert popupvisible', () => {
    component.closePopover();
    
    fixture.detectChanges();
    expect(component.popupVisible).toBeFalsy();

    component.openPopover();
    fixture.detectChanges();

    
    fixture.detectChanges();
    expect(component.popupVisible).toBeTruthy();
  })
});
