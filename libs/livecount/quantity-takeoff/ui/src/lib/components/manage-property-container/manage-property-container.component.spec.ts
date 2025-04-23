import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagePropertyContainerComponent } from './manage-property-container.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective } from 'ng-mocks';
import { DxScrollViewComponent, DxTooltipComponent } from 'devextreme-angular';
import { ManagePropertyRowComponent } from '../manage-property-row/manage-property-row.component';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

describe('ManagePropertyContainerComponent', () => {
  let component: ManagePropertyContainerComponent;
  let fixture: ComponentFixture<ManagePropertyContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ManagePropertyContainerComponent,
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
        MockComponent(DxScrollViewComponent),
        MockComponent(DxTooltipComponent),
        MockComponent(ManagePropertyRowComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManagePropertyContainerComponent);
    component = fixture.componentInstance;
    component.activeColumnsList = [
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
      { id: 'origin', name: 'origin' },
    ];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.fixedColumns).toEqual(['itemType', 'itemDescription']);
    expect(component.fixedActiveColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
    ]);
    expect(component.draggableActiveColumnsList).toEqual([{ id: 'origin', name: 'origin' }]);
  });

  it('should emit cancel clicked event on Cancel Button Click', () => {
    let cancelSpy = jest.spyOn(component.managePropertyPanelClosed, 'emit');
    component.onCancelButtonClick();

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should add Column To Active List and draggable list, on clicking add icon on hidden draggable item', () => {
    component.inactiveColumnsList = [{ id: 'count', name: 'count' }];

    component.addColumnNameToActiveList('count');
    expect(component.activeColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
      { id: 'origin', name: 'origin' },
      { id: 'count', name: 'count' },
    ]);
    expect(component.inactiveColumnsList).toEqual([]);
    expect(component.fixedActiveColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
    ]);
    expect(component.draggableActiveColumnsList).toEqual([
      { id: 'origin', name: 'origin' },
      { id: 'count', name: 'count' },
    ]);
  });

  it('should add Column To Active List and fixed list, on clicking add icon on hidden fixed item', () => {
    component.inactiveColumnsList = [{ id: 'itemDescription', name: 'Item Description' }];
    component.activeColumnsList = [
      { id: 'itemType', name: 'Item Type' },
      { id: 'origin', name: 'origin' },
    ];
    component.fixedActiveColumnsList = [{ id: 'itemType', name: 'Item Type' }];

    component.addColumnNameToActiveList('itemDescription');
    expect(component.activeColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'origin', name: 'origin' },
      { id: 'itemDescription', name: 'Item Description' },
    ]);
    expect(component.inactiveColumnsList).toEqual([]);
    expect(component.fixedActiveColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
    ]);
    expect(component.draggableActiveColumnsList).toEqual([{ id: 'origin', name: 'origin' }]);
  });

  it('add Column To Inactive List and remove from fixed list, on clicking minus icon on fixed visible item', () => {
    component.inactiveColumnsList = [{ id: 'origin', name: 'origin' }];
    component.activeColumnsList = [
      { id: 'itemType', name: 'Item Type' },
      { id: 'count', name: 'count' },
    ];
    component.fixedActiveColumnsList = [{ id: 'itemType', name: 'Item Type' }];

    component.addColumnNameToInactiveList('itemType');
    expect(component.inactiveColumnsList).toEqual([
      { id: 'origin', name: 'origin' },
      { id: 'itemType', name: 'Item Type' },
    ]);
    expect(component.activeColumnsList).toEqual([{ id: 'count', name: 'count' }]);
    expect(component.fixedActiveColumnsList).toEqual([]);
  });

  it('add Column To Inactive List and remove from draggable list, on clicking minus icon on draggable visible item', () => {
    component.inactiveColumnsList = [{ id: 'origin', name: 'origin' }];
    component.activeColumnsList = [
      { id: 'itemType', name: 'Item Type' },
      { id: 'count', name: 'count' },
    ];
    component.draggableActiveColumnsList = [{ id: 'count', name: 'count' }];

    component.addColumnNameToInactiveList('count');
    expect(component.inactiveColumnsList).toEqual([
      { id: 'origin', name: 'origin' },
      { id: 'count', name: 'count' },
    ]);
    expect(component.activeColumnsList).toEqual([{ id: 'itemType', name: 'Item Type' }]);
    expect(component.draggableActiveColumnsList).toEqual([]);
  });

  it('add Column Name To Inactive List, should not hide the last item', () => {
    component.inactiveColumnsList = [{ id: 'origin', name: 'origin' }];
    component.activeColumnsList = [{ id: 'itemType', name: 'Item Type' }];

    component.addColumnNameToInactiveList('itemType');
    expect(component.inactiveColumnsList).toEqual([{ id: 'origin', name: 'origin' }]);
    expect(component.activeColumnsList).toEqual([{ id: 'itemType', name: 'Item Type' }]);
  });

  it('on Apply Changes, should emit the changes done', () => {
    component.activeColumnsList = [{ id: 'itemType', name: 'Item Type' } as PropertyInfo];
    let applyChangesSpy = jest.spyOn(component.managePropertyApplyChanges, 'emit');
    component.onApplyChanges();

    expect(applyChangesSpy).toHaveBeenCalledWith({
      "activeColumnList": [
          {
            "id": "itemType",
            "name": "Item Type",
          },
        ]
    });
  });

  it('on reordered Column Details event, should update the visibleColumnList', () => {
    component.activeColumnsList = [{ id: 'itemType', name: 'Item Type' }];
    component.fixedActiveColumnsList = [{ id: 'itemType2', name: 'Item Type 2' }];

    component.reorderedColumnDetails({
      List: [
        { id: 'itemType', name: 'Item Type' },
        { id: 'origin', name: 'origin' },
      ],
    });

    expect(component.activeColumnsList).toEqual([
      { id: 'itemType2', name: 'Item Type 2' },
      { id: 'itemType', name: 'Item Type' },
      { id: 'origin', name: 'origin' },
    ]);
  });

  it('should update isHidden property of a column on onHideColumn', () => {
    const property = { name: 'Column 1', isHidden: false } as PropertyInfo;
    component.activeColumnsList = [property];

    component.onHideColumn({ name: 'Column 1', isHidden: true } as PropertyInfo);

    expect(component.activeColumnsList[0].isHidden).toBe(true);
  });
});
