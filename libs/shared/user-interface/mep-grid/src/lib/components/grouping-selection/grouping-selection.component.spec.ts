import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  DxListComponent,
  DxListModule,
  DxSelectBoxComponent,
  DxSelectBoxModule,
  DxTemplateDirective,
} from 'devextreme-angular';
import { MockComponent, MockModule } from 'ng-mocks';
import { GroupItemSelectorComponent } from './group-item-selector/group-item-selector.component';
import { GroupingSelectionComponent } from './grouping-selection.component';

import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();

describe('GroupingSelectionComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxListModule, MockModule(DxSelectBoxModule)],
        declarations: [GroupingSelectionComponent, DxTemplateDirective, MockComponent(GroupItemSelectorComponent)],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(GroupingSelectionComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Component labels', () => {
    it('should show default header text', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);

      fixture.detectChanges();

      const header = fixture.debugElement.query(By.css('.grouping-heading')).nativeElement as HTMLDivElement;
      expect(header.innerHTML).toContain('Items Grouping');
    });

    it('should show default place holder text for new group selection box', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      expect(newGroupingSelectionBox.placeholder).toEqual('Add grouping');
    });

    it('should show default text for clear all grouping button', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      component.selectedIds = ['1'];

      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement.query(By.css('#clearAllButton'))
        .nativeElement as HTMLButtonElement;
      expect(newGroupingSelectionBox.innerHTML).toContain('Clear All');
    });

    it('should show input header text ', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      fixture.componentInstance.title = 'Item Grouping Title';
      fixture.detectChanges();

      const header = fixture.debugElement.query(By.css('.grouping-heading')).nativeElement as HTMLDivElement;
      expect(header.innerHTML).toContain('Item Grouping Title');
    });

    it('should show input place holder text for new group selection box', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.addGroupingPlaceholder = 'Add item grouping';
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      expect(newGroupingSelectionBox.placeholder).toEqual('Add item grouping');
    });

    it('should show input text for clear all grouping button', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.clearAllButtonLabel = 'Clear All Grouping';
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      component.selectedIds = ['1'];

      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement.query(By.css('#clearAllButton'))
        .nativeElement as HTMLButtonElement;
      expect(newGroupingSelectionBox.innerHTML).toContain('Clear All Grouping');
    });
  });

  describe('onDeleteItem', () => {
    it('should delete selected grouping item when you click selected grouping box delete button', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      component.selectedIds = ['1', '2'];
      fixture.detectChanges();

      let selectedGroupings = fixture.debugElement
        .queryAll(By.directive(GroupItemSelectorComponent))
        .map((group) => group.injector.get(GroupItemSelectorComponent));
      selectedGroupings[1].deleteItem.emit(1);
      fixture.detectChanges();

      selectedGroupings = fixture.debugElement
        .queryAll(By.directive(GroupItemSelectorComponent))
        .map((group) => group.injector.get(GroupItemSelectorComponent));
      expect(component.selectedIds.length).toEqual(1);
      expect(selectedGroupings.length).toEqual(1);
    });

    it('should show the deleted grouping in all selected grouping dropdown and new grouping selection dropdown', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
        {
          id: '3',
          name: 'Group 3',
        },
      ];
      component.selectedIds = ['1', '2', '3'];
      fixture.detectChanges();

      let selectedGroupings = fixture.debugElement
        .queryAll(By.directive(GroupItemSelectorComponent))
        .map((group) => group.injector.get(GroupItemSelectorComponent));
      selectedGroupings[1].deleteItem.emit(1);
      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      selectedGroupings = fixture.debugElement
        .queryAll(By.directive(GroupItemSelectorComponent))
        .map((group) => group.injector.get(GroupItemSelectorComponent));

      selectedGroupings.forEach((selectedGrouping) => {
        expect(selectedGrouping.dropdownList).toEqual(expect.arrayContaining([{ id: '2', name: 'Group 2' }]));
      });
      expect(newGroupingSelectionBox.dataSource).toEqual(expect.arrayContaining([{ id: '2', name: 'Group 2' }]));
    });
  });

  describe('onClearAll', () => {
    it('should not show selection list box when there is no selected item for grouping', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      component.selectedIds = ['1'];
      fixture.detectChanges();

      (fixture.debugElement.query(By.css('#clearAllButton')).nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();

      const selectedGroupingList = fixture.debugElement.query(By.directive(DxListComponent));
      expect(selectedGroupingList).toBeNull();
    });

    it('should not show clear all button when there is no selected item for grouping', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      component.selectedIds = ['1'];
      fixture.detectChanges();

      (fixture.debugElement.query(By.css('#clearAllButton')).nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();

      const clearAllButton = fixture.debugElement.query(By.css('#clearAllButton'));
      expect(clearAllButton).toBeNull();
    });

    it('should show all available grouping on new grouping selection dropdown', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      component.selectedIds = ['1', '2'];
      fixture.detectChanges();

      (fixture.debugElement.query(By.css('#clearAllButton')).nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      expect(newGroupingSelectionBox.dataSource).toEqual([
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ]);
    });

    it('should add the no-selected-group class to new selection grouping when there is no selected items for grouping', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      component.selectedIds = ['1', '2'];
      fixture.detectChanges();

      (fixture.debugElement.query(By.css('#clearAllButton')).nativeElement as HTMLButtonElement).click();
      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement.query(By.css('#addGroupingContainer'))
        .nativeElement as HTMLDivElement;
      expect(newGroupingSelectionBox.classList).toContain('no-selected-group');
    });
  });

  describe('onAddGroupingValueChanged', () => {
    it('should add the item which selected from new grouping selected dropdown', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      newGroupingSelectionBox.onValueChanged.emit({ value: '1', 'component': null, 'element': null });
      fixture.detectChanges();

      const selectedGroupings = fixture.debugElement
        .queryAll(By.directive(GroupItemSelectorComponent))
        .map((group) => group.injector.get(GroupItemSelectorComponent));
      expect(selectedGroupings.length).toEqual(1);
    });

    it('should reset selected item on new grouping selection box', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      fixture.detectChanges();

      let newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      newGroupingSelectionBox.value = '1';
      newGroupingSelectionBox.onValueChanged.emit({ value: '1', 'component': null, 'element': null });
      fixture.detectChanges();

      newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      expect(newGroupingSelectionBox.value).toBeNull();
    });

    it('should not add the item for grouping if selected id is null', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      newGroupingSelectionBox.onValueChanged.emit({ value: null, 'component': null, 'element': null });
      fixture.detectChanges();

      const selectedGroupings = fixture.debugElement.query(By.directive(DxListComponent));
      expect(selectedGroupings).toBeNull();
    });

    it('should not show new grouping selection box when all items selected for grouping', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
      ];
      component.selectedIds = ['1'];
      fixture.detectChanges();

      let newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      newGroupingSelectionBox.onValueChanged.emit({ value: '2', 'component': null, 'element': null });
      fixture.detectChanges();

      newGroupingSelectionBox = <any>fixture.debugElement.query(By.directive(DxSelectBoxComponent));
      expect(newGroupingSelectionBox).toBeNull();
    });

    it('should remove added item for grouping from the new selection grouping box datasource', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
        {
          id: '3',
          name: 'Group 3',
        },
      ];
      component.selectedIds = ['1'];
      fixture.detectChanges();

      let newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      newGroupingSelectionBox.onValueChanged.emit({ value: '2', 'component': null, 'element': null });
      fixture.detectChanges();

      newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      expect(newGroupingSelectionBox.dataSource).not.toContain('2');
    });

    it('should not show the added item for grouping in other selected grouping dropdownlists', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
        {
          id: '3',
          name: 'Group 3',
        },
      ];
      component.selectedIds = ['1'];
      fixture.detectChanges();

      const newGroupingSelectionBox = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      newGroupingSelectionBox.onValueChanged.emit({ value: '2', 'component': null, 'element': null });
      fixture.detectChanges();

      const selectedGroupings = fixture.debugElement
        .queryAll(By.directive(GroupItemSelectorComponent))
        .map((group) => group.injector.get(GroupItemSelectorComponent));
      expect(selectedGroupings[0].dropdownList).not.toContain({ id: '2', name: 'Group 2' });
    });
  });

  describe('onItemSelectionChanged', () => {
    it('should replace the new item with existing item for grouping', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
        {
          id: '3',
          name: 'Group 3',
        },
      ];
      component.selectedIds = ['1'];
      fixture.detectChanges();

      let selectedGrouping = fixture.debugElement
        .query(By.directive(GroupItemSelectorComponent))
        .injector.get(GroupItemSelectorComponent);
      selectedGrouping.selectionChanged.emit({ newId: '2', oldId: '1', index: 0 });
      fixture.detectChanges();

      selectedGrouping = fixture.debugElement
        .query(By.directive(GroupItemSelectorComponent))
        .injector.get(GroupItemSelectorComponent);
      expect(selectedGrouping.selectedId).toEqual('2');
    });

    it('should not show replaced the item in new selection grouping dropdown box', () => {
      const fixture = TestBed.createComponent(GroupingSelectionComponent);
      const component = fixture.componentInstance;
      component.availableList = [
        {
          id: '1',
          name: 'Group 1',
        },
        {
          id: '2',
          name: 'Group 2',
        },
        {
          id: '3',
          name: 'Group 3',
        },
      ];
      component.selectedIds = ['1'];
      fixture.detectChanges();

      let selectedGrouping = fixture.debugElement
        .query(By.directive(GroupItemSelectorComponent))
        .injector.get(GroupItemSelectorComponent);
      selectedGrouping.selectionChanged.emit({ newId: '2', oldId: '1', index: 0 });
      fixture.detectChanges();

      const newGroupingSelection = fixture.debugElement
        .query(By.directive(DxSelectBoxComponent))
        .injector.get(DxSelectBoxComponent);
      expect(newGroupingSelection.dataSource).toEqual([
        { id: '1', name: 'Group 1' },
        { id: '3', name: 'Group 3' },
      ]);
    });
  });
});
