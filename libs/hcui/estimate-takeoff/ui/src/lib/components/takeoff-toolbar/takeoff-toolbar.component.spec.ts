import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { async, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { TakeoffToolbarComponent } from './takeoff-toolbar.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxToolbarModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { Routes } from '@angular/router';
import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { By } from '@angular/platform-browser';

@Component({ template: '' })
class StubComponent {}

describe('TakeoffToolbarComponent', () => {
  let component: TakeoffToolbarComponent;
  let fixture: ComponentFixture<TakeoffToolbarComponent>;
  const routes: Routes = [
    { path: 'estimate-takeoff/quick', component: StubComponent },
    { path: 'estimate-takeoff/search', component: StubComponent },
    { path: 'estimate-takeoff/custom-item', component: StubComponent },
    { path: 'estimate-takeoff/audit-trail', component: StubComponent }
  ];
  let location: Location;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffToolbarComponent, StubComponent],
      imports: [
        TranslocoLocaleModule.init(),
        DxToolbarModule,
        TranslocoModule,
        AngularSvgIconModule,
        RouterTestingModule.withRoutes(routes),
        HttpClientTestingModule
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to "estimate-takeoff/quick" when clicking on the Quick Takeoff button in the toolbar', fakeAsync(() => {
    location = TestBed.get(Location);
    const quickTakeoffButton = fixture.debugElement.nativeElement.querySelector('#quickTakeoff');
    quickTakeoffButton.click();

    tick();

    expect(location.path()).toBe('/estimate-takeoff/quick');
  }));

  it('should navigate to "estimate-takeoff/search" when clicking on the Search button in the toolbar', fakeAsync(() => {
    location = TestBed.get(Location);
    const quickTakeoffButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffSearch');
    quickTakeoffButton.click();

    tick();

    expect(location.path()).toBe('/estimate-takeoff/search');
  }));

  it('should navigate to "estimate-takeoff/custom-item" when clicking on the Custom Item button in the toolbar', fakeAsync(() => {
    location = TestBed.get(Location);
    const quickTakeoffButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffCustomItem');
    quickTakeoffButton.click();

    tick();

    expect(location.path()).toBe('/estimate-takeoff/custom-item');
  }));

  it('should navigate to "estimate-takeoff/audit-trail" when clicking on the Audit Trail button in the toolbar', fakeAsync(() => {
    location = TestBed.get(Location);
    const quickTakeoffButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffAuditTrail');
    quickTakeoffButton.click();

    tick();

    expect(location.path()).toBe('/estimate-takeoff/audit-trail');
  }));

  it('Quick takeoff (favourites) button should be hidden', fakeAsync(() => {
    const quickTakeoff = fixture.debugElement.query(By.css('#quickTakeoffBtn')).nativeElement;
      expect(quickTakeoff.hidden).toBeTruthy();
  }));
});
