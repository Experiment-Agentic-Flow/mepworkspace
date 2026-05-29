import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';

import { ChangeTableComponent } from './change-table.component';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsHierarchy } from "../../../data/WbsHierarchy";
import { setupEstimate } from './alternate.component.spec';

describe(ChangeTableComponent.name, () => {
  let component: ChangeTableComponent;
  let fixture: ComponentFixture<ChangeTableComponent>;
  let estimate: Estimate;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        UiCommonModule
      ],
      declarations: [ChangeTableComponent, ChangeTableComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeTableComponent);
    component = fixture.componentInstance;
    estimate = setupEstimate();
    component.items = estimate.wbsHierarchies.getAll() as WbsHierarchy[];
    component.currentId = 'hierId1';

    fixture.detectChanges();
  });

  describe('okDisabled', () => {
    it('should return true when selectedId equals currentId', () => {
      expect(component.okDisabled).toBe(true);
    });

    it('should return false when selectedId differs from currentId', () => {
      component.itemChanged('hierId2');
      expect(component.okDisabled).toBe(false);
    });
  });

  describe('itemChanged', () => {
    it('should update selectedId when called with a new id', () => {
      component.itemChanged('hierId2');
      expect(component.selectedId).toBe('hierId2');
    });
  });

  describe('onCancel', () => {
    it('should reset selectedId to currentId and emit undefined when called after a selection change', () => {
      const spy = jest.spyOn(component.close, 'emit');
      component.itemChanged('hierId2');
      expect(component.selectedId).toBe('hierId2');

      component.onCancel();

      expect(component.selectedId).toBe('hierId1');
      expect(component.okDisabled).toBe(true);
      expect(spy).toHaveBeenCalledWith(undefined);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onOk', () => {
    it('should emit currentId when called without any selection change', () => {
      const spy = jest.spyOn(component.close, 'emit');
      component.onOk();
      expect(spy).toHaveBeenCalledWith('hierId1');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit the new selectedId when called after itemChanged', () => {
      const spy = jest.spyOn(component.close, 'emit');
      component.itemChanged('hierId2');
      component.onOk();
      expect(spy).toHaveBeenCalledWith('hierId2');
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
