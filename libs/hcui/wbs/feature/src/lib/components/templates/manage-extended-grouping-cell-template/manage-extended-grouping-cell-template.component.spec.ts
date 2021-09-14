import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';

import { ManageExtendedGroupingCellTemplateComponent } from './manage-extended-grouping-cell-template.component';

describe('WbsExtendedGroupingCellTemplateComponent', () => {
  let component: ManageExtendedGroupingCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedGroupingCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManageExtendedGroupingCellTemplateComponent, MockDirective(DxTemplateDirective) ]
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

  it('getTreeName() should return displayValue of the groupingInfo', () => {
    const groupingInfo = {
      displayValue: 'TreeName'
    };
    expect(component.getTreeName(groupingInfo)).toEqual(groupingInfo.displayValue);
  })
});