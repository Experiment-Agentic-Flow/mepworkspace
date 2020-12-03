import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectionGroupingComponent } from './selection-grouping.component';

describe('SelectionGroupingComponent', () => {
  let fixture: ComponentFixture<SelectionGroupingComponent>;
  let component: SelectionGroupingComponent;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SelectionGroupingComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    jasmine.clock().uninstall();
    jasmine.clock().install();

    fixture = TestBed.createComponent(SelectionGroupingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set popup styling via onContentReady()', () => {
    const event = <any>{ component: { content() { } } };
    const contentSpy = spyOn(event.component, 'content').and.returnValue({ style: {} });

    component.onContentReady(event);

    expect(contentSpy).toHaveBeenCalled();
  });

  it('should emit dialogHidden event when hidden', () => {
    const dialogHiddenSpy = spyOn(component.dialogHidden, 'emit');

    component.onDialogHidden({});

    expect(dialogHiddenSpy).toHaveBeenCalled();
  });

  it('should emit onItemSelectionChanged event when a grouping selection has changed', () => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');

    component.onItemSelectionChanged(<any>{ newId: 'id-2' });

    expect(selectionChangedSpy).toHaveBeenCalled();
  });

  it('should emit onItemSelectionChanged event when deleting a grouping item', () => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
    component.selectedIds = ['id-1', 'id-2', 'id-3'];

    component.onDeleteItem(1);
    jasmine.clock().tick(100);

    expect(component.selectedIds).toEqual(['id-1', 'id-3']);
    expect(selectionChangedSpy).toHaveBeenCalled();
  });

  it('should emit onItemSelectionChanged event when a new grouping item is added', () => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
    component.selectedIds = ['id-1', 'id-2'];

    component.onAddGroupingValueChanged({ value: 'id-3' });
    jasmine.clock().tick(100);

    expect(component.selectedIds).toEqual(['id-1', 'id-2', 'id-3']);
    expect(selectionChangedSpy).toHaveBeenCalled();
  });

  it('should NOT emit onItemSelectionChanged event when a new grouping item is added without an Id', () => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
    component.selectedIds = ['id-1', 'id-2'];

    component.onAddGroupingValueChanged({ value: '' });

    expect(component.selectedIds).toEqual(['id-1', 'id-2']);
    expect(selectionChangedSpy).not.toHaveBeenCalled();
  });

  it('should emit onItemSelectionChanged event when clearing all grouping items', () => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
    component.selectedIds = ['id-1', 'id-2'];

    component.onClearAll();
    jasmine.clock().tick(100);

    expect(component.selectedIds.length).toEqual(0);
    expect(selectionChangedSpy).toHaveBeenCalled();
  });

  it('should repaint the popup when dialog needs to be resized', () => {
    component.dxPopup = <any>{ instance: { repaint() { } } };
    const repaintSpy = spyOn(component.dxPopup.instance, 'repaint');

    component.resizePopup();

    expect(repaintSpy).toHaveBeenCalled();
  });

  it('should build dropdown lists that exclude already selected Ids', () => {
    component.availableList = [
      { id: 'id-1', name: 'One' },
      { id: 'id-2', name: 'Two' },
      { id: 'id-3', name: 'Three' }
    ];
    component.selectedIds = ['id-1', 'id-2'];

    component.buildDropdownLists();

    expect(component.dropdownLists['id-1']).toEqual([{ id: 'id-1', name: 'One' }, { id: 'id-3', name: 'Three' }]);
    expect(component.dropdownLists['id-2']).toEqual([{ id: 'id-2', name: 'Two' }, { id: 'id-3', name: 'Three' }]);
  });
});
