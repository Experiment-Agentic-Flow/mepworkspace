import { EventEmitter, signal } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ContentListFacade,
  ContentListManagementFacade,
  ContextFacade,
  ScopeService,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ListItemOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { AddListItemComponent } from '../components/add-list-item/add-list-item.component';
import { ContentListItemsGridComponent } from '../components/content-list-items-grid/content-list-items-grid.component';
import { ContentListTreeComponent } from '../components/content-list-tree/content-list-tree.component';
import { ContentListContainerComponent } from './content-list-container.component';

describe('ContentListContainerComponent', () => {
  let component: ContentListContainerComponent;
  let fixture: ComponentFixture<ContentListContainerComponent>;

  beforeEach(waitForAsync(() => {
    const scopeService = MockService(ScopeService);
    const contentListFacade = MockService(ContentListFacade);
    const contextFacade = MockService(ContextFacade, {
      isSanitizedContentShown: signal(false),
    });
    const contentListManagementFacade = MockService(ContentListManagementFacade);
    TestBed.configureTestingModule({
      declarations: [
        ContentListContainerComponent,
        MockComponent(AddListItemComponent),
        MockComponent(ContentListTreeComponent),
        MockComponent(ContentListItemsGridComponent),
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
      ],
      providers: [
        { provide: ScopeService, useFactory: () => scopeService },
        { provide: ContentListFacade, useFactory: () => contentListFacade },
        { provide: ContextFacade, useFactory: () => contextFacade },
        { provide: ContentListManagementFacade, useFactory: () => contentListManagementFacade },
      ],
    }).compileComponents();
  }));

  function setupFixture() {
    fixture = TestBed.createComponent(ContentListContainerComponent);
    component = fixture.componentInstance;
    component.options = createContentListOptions({
      refresh: new EventEmitter(),
      listItemOptions: {
        columnOptions: [{ caption: 'caption', dataField: 'dataField' }],
      },
    });
  }

  it('should create', () => {
    setupFixture();

    // Act
    fixture.detectChanges();

    // Assert
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should throw an error if no options were provided', () => {
      setupFixture();
      component.options = null;

      // Act
      expect(() => fixture.detectChanges()).toThrow();
    });

    it('should throw an error if the list item options are missing column options', () => {
      setupFixture();
      component.options.listItemOptions.columnOptions = null;

      // Act
      expect(() => fixture.detectChanges()).toThrow();
    });

    it('should set the current consumer scope context', () => {
      setupFixture();
      component.options.scope = 'consumer-scope';
      const scopeService = TestBed.inject(ScopeService);
      jest.spyOn(scopeService, 'setScope');

      // Act
      fixture.detectChanges();

      // Assert
      expect(scopeService.setScope).toHaveBeenCalledWith('consumer-scope');
    });

    it('should show ordered content if reordering is enabled', () => {
      setupFixture();
      component.options.listItemOptions.isReorderingEnabled = signal(true);
      const contextFacade = TestBed.inject(ContextFacade);
      jest.spyOn(contextFacade, 'showOrderedContent');

      // Act
      fixture.detectChanges();

      // Assert
      expect(contextFacade.showOrderedContent).toHaveBeenCalled();
    });
  });

  describe('Content list tree', () => {
    const listTreeQuery = () => {
      return fixture.debugElement.query(By.directive(ContentListTreeComponent)).injector.get(ContentListTreeComponent);
    };

    it('should configure categories to load appropriate content list tree', () => {
      setupFixture();
      component.options.categories = ['category1', 'category2'];

      // Act
      fixture.detectChanges();

      // Assert
      const contentListTreeComponent = listTreeQuery();
      expect(contentListTreeComponent.categories).toEqual(['category1', 'category2']);
    });

    it('should disable list management while showing sanitized items', () => {
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(true);
      setupFixture();

      // Act
      fixture.detectChanges();

      // Assert
      const contentListTreeComponent = listTreeQuery();
      expect(contentListTreeComponent.isListManagementDisabled).toEqual(true);
    });

    it('should disable list management while items are being modified', () => {
      setupFixture();

      // Act
      component.onItemEditingChanged(true);
      fixture.detectChanges();

      // Assert
      let contentListTreeComponent = listTreeQuery();
      expect(contentListTreeComponent.isListManagementDisabled).toEqual(true);

      // Act
      component.onItemEditingChanged(false);
      fixture.detectChanges();

      // Assert
      expect(contentListTreeComponent.isListManagementDisabled).toEqual(false);
    });

    it('should disable list selection while items are being modified', () => {
      setupFixture();

      // Act
      component.onItemEditingChanged(true);
      fixture.detectChanges();

      // Assert
      let contentListTreeComponent = listTreeQuery();
      expect(contentListTreeComponent.isSelectionChangeDisabled).toEqual(true);

      // Act
      component.onItemEditingChanged(false);
      fixture.detectChanges();

      // Assert
      contentListTreeComponent = listTreeQuery();
      expect(contentListTreeComponent.isSelectionChangeDisabled).toEqual(false);
    });

    it('should refresh the content list tree when the refresh event is emitted', () => {
      const contentListFacade = TestBed.inject(ContentListFacade);
      jest.spyOn(contentListFacade, 'loadLists');
      setupFixture();

      // Act
      fixture.detectChanges();
      component.options.refresh.emit();

      // Assert
      expect(contentListFacade.loadLists).toHaveBeenCalled();
    });
  });

  describe('Content list items grid', () => {
    const listItemsGridQuery = () => {
      return fixture.debugElement
        .query(By.directive(ContentListItemsGridComponent))
        .injector.get(ContentListItemsGridComponent);
    };
    it('should be configured with the list item options', () => {
      setupFixture();
      component.options.listItemOptions.columnOptions = [{ caption: 'caption', dataField: 'dataField' }];

      // Act
      fixture.detectChanges();

      // Assert
      const contentListItemsGridComponent = listItemsGridQuery();
      expect(contentListItemsGridComponent.listItemOptions).toEqual(component.options.listItemOptions);
    });

    it('should open the add item to list dialog when the add item button is clicked', () => {
      setupFixture();

      // Act
      fixture.detectChanges();
      let contentListItemsGridComponent = listItemsGridQuery();
      contentListItemsGridComponent.addItemClicked.emit();
      fixture.detectChanges();

      // Assert
      const addListItemComponent = fixture.debugElement
        .query(By.directive(AddListItemComponent))
        .injector.get(AddListItemComponent);

      contentListItemsGridComponent = listItemsGridQuery();
      expect(addListItemComponent.isOpen).toBeTruthy();
    });
  });

  describe('Add Item to list', () => {
    const addListItemViewQuery = () => {
      return fixture.debugElement.query(By.directive(AddListItemComponent)).injector.get(AddListItemComponent);
    };

    it('should be configured from the specified options', () => {
      setupFixture();
      const searchConfigs = [{ providerName: 'providerName' } as ContentSearchProviderConfig];
      const columnOptions = [{ caption: 'caption', dataField: 'dataField' }];
      component.options.listItemOptions = {
        searchConfigs: searchConfigs,
        columnOptions: columnOptions,
        isReorderingEnabled: signal(false),
        isCreateItemEnabled: signal(false),
        isAddItemEnabled: signal(false),
      } as ListItemOptions;
      fixture.detectChanges();

      const addListItemComponent = addListItemViewQuery();

      expect(addListItemComponent.searchConfigs).toEqual(component.options.listItemOptions.searchConfigs);
    });

    it('should be hidden by default', () => {
      setupFixture();
      fixture.detectChanges();

      // Assert
      const addListItemComponent = addListItemViewQuery();
      expect(addListItemComponent.isOpen).toBeFalsy();
    });

    it('should be hidden when the view is closed', () => {
      setupFixture();
      component.isAddListItemOpened = true;
      fixture.detectChanges();
      let addListItemComponent = addListItemViewQuery();

      //Act
      addListItemComponent.isOpenChange.emit(false);
      fixture.detectChanges();

      // Assert
      addListItemComponent = addListItemViewQuery();
      expect(addListItemComponent.isOpen).toBeFalsy();
    });

    it('should be visible when the add item button was clicked', () => {
      setupFixture();
      fixture.detectChanges();

      //Act
      component.onAddListItemClicked();
      fixture.detectChanges();

      // Assert
      const addListItemComponent = addListItemViewQuery();
      expect(addListItemComponent.isOpen).toBeTruthy();
    });
  });

  describe('Import Items', () => {
    it('should emit importItemsClicked event when the import items button is clicked', () => {
      setupFixture();
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.importItemsClicked, 'emit');
      component.onImportItemsClicked();
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('Clear State', () => {
    it('should emit clear state action when component destroyed if sanitization filter is applied', () => {
      const contentListManagementFacade = TestBed.inject(ContentListManagementFacade);
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(true);
      jest.spyOn(contentListManagementFacade, 'clearState');
      setupFixture();
      fixture.detectChanges();

      fixture.destroy();

      expect(contentListManagementFacade.clearState).toHaveBeenCalled();
    });

    it('should not emit clear state action when component destroyed if sanitization filter is not applied', () => {
      const contentListManagementFacade = TestBed.inject(ContentListManagementFacade);
      const contextFacade = TestBed.inject(ContextFacade);
      contextFacade.isSanitizedContentShown = signal(false);
      jest.spyOn(contentListManagementFacade, 'clearState');
      setupFixture();
      fixture.detectChanges();

      fixture.destroy();

      expect(contentListManagementFacade.clearState).not.toHaveBeenCalled();
    });
  });
});
