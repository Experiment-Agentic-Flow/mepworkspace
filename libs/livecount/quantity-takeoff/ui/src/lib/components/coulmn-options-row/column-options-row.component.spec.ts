import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxListModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { ColumnOptionsRowComponent } from './column-options-row.component';

describe('ColumnOptionsRowComponent', () => {
  let component: ColumnOptionsRowComponent;
  let fixture: ComponentFixture<ColumnOptionsRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ColumnOptionsRowComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DxListModule),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnOptionsRowComponent);
    component = fixture.componentInstance;
    component.columnDetails = [{ id: 'property,pset', text: 'Property,Pset' }];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('on Row Button Click, should emit the column name', () => {
    let itemClickSpy = jest.spyOn(component.onItemButtonClick, 'emit');
    component.onRowButtonClick('itemType');

    expect(itemClickSpy).toHaveBeenCalledWith('itemType');
  });

  it('should add item to the list on drag start', () => {
    let dragStartEvent = { itemData: 'item1', fromData: ['item1', 'item2'], fromIndex: 0 };
    component.onDragStart(dragStartEvent as any);

    expect(dragStartEvent.itemData).toBe('item1');
  });

  it('should add item to the list on add', () => {
    let addEvent = { itemData: 'item1', toData: ['item2', 'item3'], toIndex: 1 };
    component.onAdd(addEvent as any);

    expect(addEvent.toData).toEqual(['item2', 'item1', 'item3']);
  });

  it('should remove item from the list on remove', () => {
    let removeEvent = { fromData: ['item1', 'item2', 'item3'], fromIndex: 1 };
    component.onRemove(removeEvent as any);

    expect(removeEvent.fromData).toEqual(['item1', 'item3']);
  });

  it('should reorder the list on reorder', () => {
    let reorderEvent = {
      itemData: 'item2',
      fromData: ['item1', 'item2', 'item3'],
      fromIndex: 1,
      toData: ['item4', 'item5'],
      toIndex: 1,
    };
    component.id = 'visibleColumnSection';
    let reorderedColumnsSpy = jest.spyOn(component.reorderedColumns, 'emit');
    component.onReorder(reorderEvent as any);

    expect(reorderEvent.toData).toEqual(['item4', 'item2', 'item5']);
    expect(reorderedColumnsSpy).toHaveBeenCalledWith({
      List: [{ id: 'property,pset', text: 'Property,Pset' }],
    });

    component.fixedVisibleColumnsList = [{ id: 'item1', text: 'Item1' }];
    reorderEvent = {
      itemData: 'item1',
      fromData: ['item1', 'item2', 'item3'],
      fromIndex: 0,
      toData: ['item4', 'item5'],
      toIndex: 1,
    };
    component.onReorder(reorderEvent as any);

    expect(reorderEvent.toData).toEqual(['item4', 'item1', 'item5']);
    expect(reorderedColumnsSpy).toHaveBeenCalledWith({
      List: [
        { id: 'item1', text: 'Item1' },
        { id: 'property,pset', text: 'Property,Pset' },
      ],
    });
  });
});
