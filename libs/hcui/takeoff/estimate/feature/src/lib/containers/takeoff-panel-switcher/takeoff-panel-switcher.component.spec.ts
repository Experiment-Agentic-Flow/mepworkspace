import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TakeoffPanelSwitcherComponent } from './takeoff-panel-switcher.component';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { BehaviorSubject } from 'rxjs';
import { By } from '@angular/platform-browser';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('TakeoffPanelSwitcherComponent', () => {
  let component: TakeoffPanelSwitcherComponent;
  //circular dependencies are known for this component, due to those in HcuiTakeoffEstimateFeatureModule, task HON-33072 is created for these
  let fixture: ComponentFixture<TakeoffPanelSwitcherComponent>;
  let autoFittingsEnabledSubject: BehaviorSubject<boolean>;

  beforeEach(async () => {
    autoFittingsEnabledSubject = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      declarations: [TakeoffPanelSwitcherComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffPanelSwitcherComponent);
    component = fixture.componentInstance;

    component.panelType = TakeoffBottomPanelType.Favorites;
    component.isAutoFittingsEnabled = autoFittingsEnabledSubject.asObservable();
    component.hasGraphicalTakeoff = false;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selectedItemId when onSelectItemId is called', () => {
    const testId = 'test-id-123';
    const emitSpy = jest.spyOn(component.selectedItemId, 'emit');

    component.onSelectItemId(testId);

    expect(emitSpy).toHaveBeenCalledWith(testId);
  });

  it('should return the correct enum from takeoffBottomPanelType getter', () => {
    expect(component.takeoffBottomPanelType).toBe(TakeoffBottomPanelType);
  });

  it('should display Favorites panel when panelType is Favorites', () => {
    component.panelType = TakeoffBottomPanelType.Favorites;
    fixture.detectChanges();

    const favoritesContainer = fixture.debugElement.query(By.css('#favoritesTakeoffContainer'));
    expect(favoritesContainer).toBeTruthy();
    expect(fixture.debugElement.query(By.css('#hvacTakeoffContainer'))).toBeFalsy();
  });

  it('should pass hasGraphicalTakeoff to takeoff-audit-trail component', () => {
    component.panelType = TakeoffBottomPanelType.AuditTrail;
    component.hasGraphicalTakeoff = true;
    fixture.detectChanges();

    const auditTrailElement = fixture.debugElement.query(By.css('mep-takeoff-audit-trail'));
    expect(auditTrailElement).toBeTruthy();
    expect(auditTrailElement.componentInstance.hasGraphicalTakeoff).toBe(true);
  });

  it('should pass isAutoFittingsEnabled to library-takeoff component', () => {
    component.panelType = TakeoffBottomPanelType.Library;
    autoFittingsEnabledSubject.next(true);

    fixture.detectChanges();

    const libraryTakeoffElement = fixture.debugElement.query(By.css('mep-library-takeoff'));
    expect(libraryTakeoffElement).toBeTruthy();
    expect(libraryTakeoffElement.properties['isAutoFittingsEnabled']).toBeTruthy();
  });
});
