import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PropertyColumnOptionsContainerComponent } from './property-column-options-container.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective } from 'ng-mocks';
import { DxScrollViewComponent, DxTooltipComponent } from 'devextreme-angular';
import { PropertyColumnOptionsRowComponent } from '../property-column-options-row/property-column-options-row.component';

describe('PropertyColumnOptionsContainerComponent', () => {
  let component: PropertyColumnOptionsContainerComponent;
  let fixture: ComponentFixture<PropertyColumnOptionsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        PropertyColumnOptionsContainerComponent,
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
        MockComponent(DxScrollViewComponent),
        MockComponent(DxTooltipComponent),
        MockComponent(PropertyColumnOptionsRowComponent),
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

    fixture = TestBed.createComponent(PropertyColumnOptionsContainerComponent);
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
    expect(component.fixedColumns).toEqual(['Item Type', 'Item Description']);
    expect(component.fixedActiveColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
    ]);
    expect(component.draggableActiveColumnsList).toEqual([{ id: 'origin', name: 'origin' }]);
  });

  it('should emit cancel clicked event on Cancel Button Click', () => {
    let cancelSpy = jest.spyOn(component.propertyColumnOptionsPanelClosed, 'emit');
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

    component.addColumnNameToActiveList('Item Description');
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

    component.addColumnNameToInactiveList('Item Type');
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
    component.activeColumnsList = [{ id: 'itemType', name: 'Item Type' }];
    let applyChangesSpy = jest.spyOn(component.propertyColumnOptionsApplyChanges, 'emit');
    let panelCloseSpy = jest.spyOn(component.propertyColumnOptionsPanelClosed, 'emit');
    component.onApplyChanges();

    expect(applyChangesSpy).toHaveBeenCalledWith({ activeList: [...component.activeColumnsList] });
    expect(panelCloseSpy).toHaveBeenCalledTimes(1);
  });

  it('on reordered Column Details event, should update the visibleColumnList', () => {
    component.activeColumnsList = [{ id: 'itemType', name: 'Item Type' }];
    component.fixedActiveColumnsList = [{ id: 'itemType2', name: 'Item Type 2' }];
     
    component.reorderedColumnDetails({ List: [{ id: 'itemType', name: 'Item Type' }, { id: 'origin', name: 'origin' }] });

    expect(component.activeColumnsList).toEqual([{ id: 'itemType2', name: 'Item Type 2' }, { id: 'itemType', name: 'Item Type' }, { id: 'origin', name: 'origin' }]);
  });
});
