import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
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

    beforeEach(waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [
          FormsModule,
          MatIconModule,
          RouterTestingModule,
          UiCommonModule
        ],
        declarations: [ChangeTableComponent, ChangeTableComponent]
      }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeTableComponent);
    component = fixture.componentInstance;
    estimate = setupEstimate();
    component.items = estimate.wbsHierarchies.getAll() as WbsHierarchy[];
    component.currentId = 'hierId1';

    fixture.detectChanges();
  });

  it("should work", () => {
    expect(component.okDisabled).toBeTruthy();

    component.onCancel();
    component.itemChanged('hierId2');

    const spy = spyOn(component.close, "emit");
    component.onOk();
    expect(spy).toHaveBeenCalled();
  })
});