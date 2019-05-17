import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsMenuComponent } from './settings-menu.component';
import { empty } from 'rxjs';
import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { Routes, Router } from '@angular/router';
import * as dialog from 'devextreme/ui/dialog';
import { Component } from '@angular/core';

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
      get isAuthenticated$() { return empty(); },
      get userName$() { return empty(); },
      logout() {}
    };
    const customerFacadeStub = {
      get selectedCustomer$() { return empty(); }
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, RouterTestingModule.withRoutes(routes)],
      declarations: [SettingsMenuComponent, FakeComponent],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub},
        { provide: AuthFacade, useFactory: () => authFacadeStub }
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
    spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(true));
    const stub = TestBed.get(AuthFacade);
    spyOn(stub, 'logout');

    component.logout();
  })

  it('should invert popupvisible', () => {
    this.popupVisible = true;
    fixture.detectChanges();
    component.closePopover();
    expect(component.popupVisible).toBeFalsy();

    component.openPopover();

    expect(component.popupVisible).toBeTruthy();
  })
});
