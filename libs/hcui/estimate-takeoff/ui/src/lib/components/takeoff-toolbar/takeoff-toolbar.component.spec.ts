import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { TakeoffToolbarComponent } from './takeoff-toolbar.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxToolbarModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { Component } from '@angular/core';
import { Location } from '@angular/common';


@Component({ template: '' })
class StubComponent {}

describe('TakeoffToolbarComponent', () => {
  let component: TakeoffToolbarComponent;
  let fixture: ComponentFixture<TakeoffToolbarComponent>;
  let location: Location;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffToolbarComponent, StubComponent],
      imports: [
        TranslocoLocaleModule.init(),
        DxToolbarModule,
        TranslocoModule,
        AngularSvgIconModule,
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

  it('should emit searchClicked event when clicking on the Search button in the toolbar', fakeAsync(() => {
    const clickSpy = spyOn(component.searchClicked, 'emit');
    const searchButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffSearch');
    searchButton.click();
    expect(clickSpy).toHaveBeenCalled();
  }));

  it('should emit addCustomItemClicked event when clicking on the Custom Item button in the toolbar', fakeAsync(() => {
    const clickSpy = spyOn(component.addCustomItemClicked, 'emit');
    const customItemButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffCustomItem');
    customItemButton.click();
    expect(clickSpy).toHaveBeenCalled();
  }));

  it('should emit auditTrailClicked event when clicking on the Audit Trail button in the toolbar', fakeAsync(() => {
    const clickSpy = spyOn(component.auditTrailClicked, 'emit');
    const auditTrailButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffAuditTrail');
    auditTrailButton.click();
    expect(clickSpy).toHaveBeenCalled();
  }));

  it('Quick takeoff (favourites) button should be hidden', fakeAsync(() => {
    const quickTakeoffButton = fixture.debugElement.nativeElement.querySelector('#quickTakeoffBtn');
    expect(quickTakeoffButton).toBeNull();
  }));
});
