import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageExtendedGroupingCellTemplateComponent } from './manage-extended-grouping-cell-template.component';

describe('WbsExtendedGroupingCellTemplateComponent', () => {
  let component: ManageExtendedGroupingCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedGroupingCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManageExtendedGroupingCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedGroupingCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return displayValue of the cell when getTreeName() is called', () => {
    const rowData = {
      displayValue: 'TreeName'
    };
    expect(component.getTreeName(rowData)).toEqual(rowData.displayValue);
  })
});