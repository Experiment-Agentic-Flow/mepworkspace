import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DxPopupComponent, DxTemplateDirective } from 'devextreme-angular';
import { DxoPositionComponent } from 'devextreme-angular/ui/nested';
import { MockComponent, MockDirective } from 'ng-mocks';
import { SelectionGroupingComponent } from './selection-grouping.component';

describe('SelectionGroupingComponent', () => {
  let fixture: ComponentFixture<SelectionGroupingComponent>;
  let component: SelectionGroupingComponent;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        SelectionGroupingComponent,
        MockComponent(DxPopupComponent),
        MockComponent(DxoPositionComponent),
        MockDirective(DxTemplateDirective),
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionGroupingComponent);
    component = fixture.componentInstance;
    component.dxPopup = <any>{ instance: { repaint() {} } };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set popup styling via onContentReady()', () => {
    const event = <any>{ component: { content() {} } };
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

  it('should emit onItemSelectionChanged event when deleting a grouping item', fakeAsync(() => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
    component.selectedIds = ['id-1', 'id-2', 'id-3'];

    component.onDeleteItem(1);
    tick(100);

    expect(component.selectedIds).toEqual(['id-1', 'id-3']);
    expect(selectionChangedSpy).toHaveBeenCalled();
  }));

  it('should emit onItemSelectionChanged event when a new grouping item is added', fakeAsync(() => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
    component.selectedIds = ['id-1', 'id-2'];

    component.onAddGroupingValueChanged({ value: 'id-3' });
    tick(100);

    expect(component.selectedIds).toEqual(['id-1', 'id-2', 'id-3']);
    expect(selectionChangedSpy).toHaveBeenCalled();
  }));

  it('should NOT emit onItemSelectionChanged event when a new grouping item is added without an Id', () => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
    component.selectedIds = ['id-1', 'id-2'];

    component.onAddGroupingValueChanged({ value: '' });

    expect(component.selectedIds).toEqual(['id-1', 'id-2']);
    expect(selectionChangedSpy).not.toHaveBeenCalled();
  });

  it('should emit onItemSelectionChanged event when clearing all grouping items', fakeAsync(() => {
    const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
    component.selectedIds = ['id-1', 'id-2'];

    component.onClearAll();
    tick(100);

    expect(component.selectedIds.length).toEqual(0);
    expect(selectionChangedSpy).toHaveBeenCalled();
  }));

  it('should repaint the popup when dialog needs to be resized', () => {
    const repaintSpy = spyOn(component.dxPopup.instance, 'repaint');

    component.resizePopup();

    expect(repaintSpy).toHaveBeenCalled();
  });

  it('should build dropdown lists that exclude already selected Ids', () => {
    component.availableList = [
      { id: 'id-1', name: 'One' },
      { id: 'id-2', name: 'Two' },
      { id: 'id-3', name: 'Three' },
    ];
    component.selectedIds = ['id-1', 'id-2'];

    component.buildDropdownLists();

    expect(component.dropdownLists['id-1']).toEqual([
      { id: 'id-1', name: 'One' },
      { id: 'id-3', name: 'Three' },
    ]);
    expect(component.dropdownLists['id-2']).toEqual([
      { id: 'id-2', name: 'Two' },
      { id: 'id-3', name: 'Three' },
    ]);
  });

  describe('Popup shading', () => {
    it('should have overlay over parent of the popup if shading is true', () => {
      component.shading = true;
      fixture.detectChanges();

      const dxPopup = fixture.debugElement.query(By.directive(DxPopupComponent)).injector.get(DxPopupComponent);
      expect(dxPopup.shading).toBeTruthy();
    });

    it('should not have have overlay over parent of the popup if shading is false', () => {
      component.shading = false;
      fixture.detectChanges();

      const dxPopup = fixture.debugElement.query(By.directive(DxPopupComponent)).injector.get(DxPopupComponent);
      expect(dxPopup.shading).toBeFalsy();
    });
  });
});
