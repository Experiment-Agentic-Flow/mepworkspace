import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { WbsExtendedGroupingCellTemplateComponent } from './wbs-extended-grouping-cell-template.component';

describe('WbsExtendedGroupingCellTemplateComponent', () => {
  let component: WbsExtendedGroupingCellTemplateComponent;
  let fixture: ComponentFixture<WbsExtendedGroupingCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsExtendedGroupingCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedGroupingCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getTreeName should return the displayValue of the cell', () => {
    const rowData = {
      displayValue: 'TreeName',
    };
    expect(component.getTreeName(rowData)).toEqual(rowData.displayValue);
  });

  it('should return the proper color when the group is collapsed', () => {
    const rowData = {
      collapsedItems: [
        {
          color: 'red',
        },
      ],
    };

    expect(component.getColor(rowData)).toEqual(rowData.collapsedItems[0].color);
  });

  it('should return the proper color when the group is not collapsed', () => {
    const rowData = {
      items: [
        {
          color: 'red',
        },
      ],
    };

    expect(component.getColor(rowData)).toEqual(rowData.items[0].color);
  });
});
