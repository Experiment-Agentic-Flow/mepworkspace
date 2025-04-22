import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ManagePropertyRowComponent } from './manage-property-row.component';

describe('ManagePropertyRowComponent', () => {
  let component: ManagePropertyRowComponent;
  let fixture: ComponentFixture<ManagePropertyRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManagePropertyRowComponent],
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

    fixture = TestBed.createComponent(ManagePropertyRowComponent);
    component = fixture.componentInstance;
    component.dataSource = [{ id: 'property,pset', name: 'Property,Pset' }];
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
    component.enableDragging = true;
    let reorderedColumnsSpy = jest.spyOn(component.reorderedColumns, 'emit');
    component.onReorder(reorderEvent as any);

    expect(reorderEvent.toData).toEqual(['item4', 'item2', 'item5']);
    expect(reorderedColumnsSpy).toHaveBeenCalledWith({
      List: [{ id: 'property,pset', name: 'Property,Pset' }],
    });
  });

  it('should not reorder the list on reorder, if enableDragging is false', () => {
    let reorderedColumnsSpy = jest.spyOn(component.reorderedColumns, 'emit');
    const reorderEvent = {
      itemData: 'item1',
      fromData: ['item1', 'item2', 'item3'],
      fromIndex: 0,
      toData: ['item4', 'item5'],
      toIndex: 1,
    };
    component.enableDragging = false;

    component.onReorder(reorderEvent as any);

    expect(reorderedColumnsSpy).not.toHaveBeenCalled();
  });

  it('should emit hideColumn event when onHideCheckboxClick is called', () => {
    const property = { id: 'property1', name: 'Property 1', isHidden: false };
    const hideColumnSpy = jest.spyOn(component.hideColumn, 'emit');

    component.onHideCheckboxClick(property);

    expect(property.isHidden).toBe(true);
    expect(hideColumnSpy).toHaveBeenCalledWith(property);

    component.onHideCheckboxClick(property);

    expect(property.isHidden).toBe(false);
    expect(hideColumnSpy).toHaveBeenCalledWith(property);
  });
});
