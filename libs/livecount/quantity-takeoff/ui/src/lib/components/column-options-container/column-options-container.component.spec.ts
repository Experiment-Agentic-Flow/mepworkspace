import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnOptionsContainerComponent } from './column-options-container.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockModule } from 'ng-mocks';
import { DxScrollViewModule } from 'devextreme-angular';
import { ColumnOptionsRowComponent } from '../coulmn-options-row/column-options-row.component';

describe('ColumnOptionsContainerComponent', () => {
  let component: ColumnOptionsContainerComponent;
  let fixture: ComponentFixture<ColumnOptionsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ColumnOptionsContainerComponent,
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
        MockModule(DxScrollViewModule),
        MockComponent(ColumnOptionsRowComponent),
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

    fixture = TestBed.createComponent(ColumnOptionsContainerComponent);
    component = fixture.componentInstance;
    component.visibleColumnsList = [
      { id: 'itemType', text: 'Item Type' },
      { id: 'itemDescription', text: 'Item Description' },
      { id: 'origin', text: 'origin' },
    ];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.fixedColumns).toEqual(['Item Type', 'Item Description']);
    expect(component.fixedVisibleColumnsList).toEqual([
      { id: 'itemType', text: 'Item Type' },
      { id: 'itemDescription', text: 'Item Description' },
    ]);
    expect(component.draggableVisibleColumnsList).toEqual([{ id: 'origin', text: 'origin' }]);
  });

  it('should emit cancel clicked event on Cancel Button Click', () => {
    let cancelSpy = jest.spyOn(component.columnOptionsPanelClosed, 'emit');
    component.onCancelButtonClick();

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should add Column To Visible List and draggable list, on clicking add icon on hidden draggable item', () => {
    component.hiddenColumnsList = [{ id: 'count', text: 'count' }];

    component.addColumnNameToVisibleList('count');
    expect(component.visibleColumnsList).toEqual([
      { id: 'itemType', text: 'Item Type' },
      { id: 'itemDescription', text: 'Item Description' },
      { id: 'origin', text: 'origin' },
      { id: 'count', text: 'count' },
    ]);
    expect(component.hiddenColumnsList).toEqual([]);
    expect(component.fixedVisibleColumnsList).toEqual([
      { id: 'itemType', text: 'Item Type' },
      { id: 'itemDescription', text: 'Item Description' },
    ]);
    expect(component.draggableVisibleColumnsList).toEqual([
      { id: 'origin', text: 'origin' },
      { id: 'count', text: 'count' },
    ]);
  });

  it('should add Column To Visible List and fixed list, on clicking add icon on hidden fixed item', () => {
    component.hiddenColumnsList = [{ id: 'itemDescription', text: 'Item Description' }];
    component.visibleColumnsList = [
      { id: 'itemType', text: 'Item Type' },
      { id: 'origin', text: 'origin' },
    ];
    component.fixedVisibleColumnsList = [{ id: 'itemType', text: 'Item Type' }];

    component.addColumnNameToVisibleList('Item Description');
    expect(component.visibleColumnsList).toEqual([
      { id: 'itemType', text: 'Item Type' },
      { id: 'origin', text: 'origin' },
      { id: 'itemDescription', text: 'Item Description' },
    ]);
    expect(component.hiddenColumnsList).toEqual([]);
    expect(component.fixedVisibleColumnsList).toEqual([
      { id: 'itemType', text: 'Item Type' },
      { id: 'itemDescription', text: 'Item Description' },
    ]);
    expect(component.draggableVisibleColumnsList).toEqual([{ id: 'origin', text: 'origin' }]);
  });

  it('add Column To Hidden List and remove from fixed list, on clicking minus icon on fixed visible item', () => {
    component.hiddenColumnsList = [{ id: 'origin', text: 'origin' }];
    component.visibleColumnsList = [
      { id: 'itemType', text: 'Item Type' },
      { id: 'count', text: 'count' },
    ];
    component.fixedVisibleColumnsList = [{ id: 'itemType', text: 'Item Type' }];

    component.addColumnNameToHiddenList('Item Type');
    expect(component.hiddenColumnsList).toEqual([
      { id: 'origin', text: 'origin' },
      { id: 'itemType', text: 'Item Type' },
    ]);
    expect(component.visibleColumnsList).toEqual([{ id: 'count', text: 'count' }]);
    expect(component.fixedVisibleColumnsList).toEqual([]);
  });

  it('add Column To Hidden List and remove from fixed list, on clicking minus icon on fixed visible item', () => {
    component.hiddenColumnsList = [{ id: 'origin', text: 'origin' }];
    component.visibleColumnsList = [
      { id: 'itemType', text: 'Item Type' },
      { id: 'count', text: 'count' },
    ];
    component.draggableVisibleColumnsList = [{ id: 'count', text: 'count' }];

    component.addColumnNameToHiddenList('count');
    expect(component.hiddenColumnsList).toEqual([
      { id: 'origin', text: 'origin' },
      { id: 'count', text: 'count' },
    ]);
    expect(component.visibleColumnsList).toEqual([{ id: 'itemType', text: 'Item Type' }]);
    expect(component.draggableVisibleColumnsList).toEqual([]);
  });

  it('add Column Name To Hidden List,should not hide the last item', () => {
    component.hiddenColumnsList = [{ id: 'origin', text: 'origin' }];
    component.visibleColumnsList = [{ id: 'itemType', text: 'Item Type' }];

    component.addColumnNameToHiddenList('itemType');
    expect(component.hiddenColumnsList).toEqual([{ id: 'origin', text: 'origin' }]);
    expect(component.visibleColumnsList).toEqual([{ id: 'itemType', text: 'Item Type' }]);
  });

  it('on Apply Changes, should emit the changes done', () => {
    component.visibleColumnsList = [{ id: 'itemType', text: 'Item Type' }];
    let applyChangesSpy = jest.spyOn(component.columnOptionsApplyChanges, 'emit');
    let panelCloseSpy = jest.spyOn(component.columnOptionsPanelClosed, 'emit');
    component.onApplyChanges();

    expect(applyChangesSpy).toHaveBeenCalledWith({ visibleList: [...component.visibleColumnsList] });
    expect(panelCloseSpy).toHaveBeenCalledTimes(1);
  });

  it('on reordered Column Details event, should update the visibleColumnList', () => {
    component.visibleColumnsList = [{ id: 'itemType', text: 'Item Type' }];
    component.fixedVisibleColumnsList = [{ id: 'itemType2', text: 'Item Type 2' }];
     
    component.reorderedColumnDetails({ List: [{ id: 'itemType', text: 'Item Type' }, { id: 'origin', text: 'origin' }] });

    expect(component.visibleColumnsList).toEqual([{ id: 'itemType2', text: 'Item Type 2' }, { id: 'itemType', text: 'Item Type' }, { id: 'origin', text: 'origin' }]);
  });
});
