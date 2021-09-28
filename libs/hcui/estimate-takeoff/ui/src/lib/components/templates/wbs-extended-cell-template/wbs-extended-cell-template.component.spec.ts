import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';

import { WbsExtendedCellTemplateComponent } from './wbs-extended-cell-template.component';

describe('WbsExtendedCellTemplateComponent', () => {
  let component: WbsExtendedCellTemplateComponent;
  let fixture: ComponentFixture<WbsExtendedCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsExtendedCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedCellTemplateComponent);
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
