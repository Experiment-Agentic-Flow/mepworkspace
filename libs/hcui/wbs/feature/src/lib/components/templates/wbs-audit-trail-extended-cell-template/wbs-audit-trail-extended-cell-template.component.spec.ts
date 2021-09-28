import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';

import { WbsAuditTrailExtendedCellTemplateComponent } from './wbs-audit-trail-extended-cell-template.component';

describe('WbsAuditTrailExtendedCellTemplateComponent', () => {
  let component: WbsAuditTrailExtendedCellTemplateComponent;
  let fixture: ComponentFixture<WbsAuditTrailExtendedCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsAuditTrailExtendedCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsAuditTrailExtendedCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('displayTagBasedOnCategory should display the cell.data value of the field name', () => {
    const wbs3Tag = 'wbs3';
    const cell = {
      column: {
        dataField: 'workBreakdown3',
      },
      data: {
        workBreakdown3: wbs3Tag,
      },
    };
    expect(component.displayTagBasedOnCategory(cell)).toEqual(wbs3Tag);
  });
});
