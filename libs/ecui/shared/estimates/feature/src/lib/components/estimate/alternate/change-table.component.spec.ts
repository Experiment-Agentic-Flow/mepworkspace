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

  describe('general', () => {
    it('should handle selection changes, cancel, and ok emissions', () => {
      expect(component.okDisabled).toBeTruthy();

      component.onCancel();
      component.itemChanged('hierId2');

      const spy = spyOn(component.close, 'emit');
      component.onOk();
      expect(spy).toHaveBeenCalled();
    });
  });
});
