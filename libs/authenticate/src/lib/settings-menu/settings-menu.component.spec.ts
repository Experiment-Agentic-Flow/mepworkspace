import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsMenuComponent } from './settings-menu.component';
import { empty, of } from 'rxjs';
import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { Routes, Router } from '@angular/router';
import * as dialog from 'devextreme/ui/dialog';
import { Component } from '@angular/core';
import { LoggerModule, LoggerConfigService } from '@hcworkspace/logger';
import { Store, StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { HttpClientTestingModule } from '@angular/common/http/testing';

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

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule,
        HttpClientTestingModule,
        RouterTestingModule.withRoutes(routes),
        LoggerModule, StoreModule.forRoot({}),
        EffectsModule.forRoot([])],
      declarations: [SettingsMenuComponent, FakeComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub},
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: LoggerConfigService, useValue: {}},
        DataPersistence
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

  xit('should log out', () => {
    spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(true));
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
