import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListContainerComponent } from './content-list-container.component';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { AngularSplitModule } from 'angular-split';
import { ContentListTreeComponent } from '../components/content-list-tree/content-list-tree.component';
import { ContentListItemsGridComponent } from '../components/content-list-items-grid/content-list-items-grid.component';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AddListItemComponent } from '../components/add-list-item/add-list-item.component';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { By } from '@angular/platform-browser';
import { ScopeService } from '@hcworkspace/shared/content/list-management/data-access';

describe('ContentListContainerComponent', () => {
  let component: ContentListContainerComponent;
  let fixture: ComponentFixture<ContentListContainerComponent>;

  beforeEach(waitForAsync(() => {
    const scopeService = MockService(ScopeService);
    TestBed.configureTestingModule({
      imports: [MockModule(AngularSplitModule)],
      declarations: [
        ContentListContainerComponent,
        MockComponent(AddListItemComponent),
        MockComponent(ContentListTreeComponent),
        MockComponent(ContentListItemsGridComponent),
      ],
      providers: [{ provide: ScopeService, useFactory: () => scopeService }],
    }).compileComponents();
  }));

  function setupFixture() {
    fixture = TestBed.createComponent(ContentListContainerComponent);
    component = fixture.componentInstance;
    component.options = createContentListOptions({});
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

    it('should set the current consumer scope context', () => {
      setupFixture();
      component.options = { scope: 'consumer-scope' } as ContentListOptions;
      const scopeService = TestBed.inject(ScopeService);
      jest.spyOn(scopeService, 'setScope');

      // Act
      fixture.detectChanges();

      // Assert
      expect(scopeService.setScope).toHaveBeenCalledWith('consumer-scope');
    });
  });

  describe('Content list tree', () => {
    it('should configure categories to load appropriate content list tree', () => {
      setupFixture();
      component.options.categories = ['category1', 'category2'];

      // Act
      fixture.detectChanges();

      // Assert
      const contentListTreeComponent = fixture.debugElement
        .query(By.directive(ContentListTreeComponent))
        .injector.get(ContentListTreeComponent);
      expect(contentListTreeComponent.categories).toEqual(['category1', 'category2']);
    });
  });

  describe('Content list items grid', () => {
    it('should configure column options to show appropriate columns', () => {
      setupFixture();
      component.options.listItemOptions.columnOptions = [{ caption: 'caption', dataField: 'dataField' }];

      // Act
      fixture.detectChanges();

      // Assert
      const contentListItemsGridComponent = fixture.debugElement
        .query(By.directive(ContentListItemsGridComponent))
        .injector.get(ContentListItemsGridComponent);
      expect(contentListItemsGridComponent.columnOptions).toEqual([{ caption: 'caption', dataField: 'dataField' }]);
    });

    [true, false].forEach((isAddItemToListEnabled) => {
      it('should configure column options to show appropriate columns', () => {
        setupFixture();
        component.options.listItemOptions.isAddItemToListEnabled = isAddItemToListEnabled;

        // Act
        fixture.detectChanges();

        // Assert
        const contentListItemsGridComponent = fixture.debugElement
          .query(By.directive(ContentListItemsGridComponent))
          .injector.get(ContentListItemsGridComponent);
        expect(contentListItemsGridComponent.isAddItemToListEnabled).toEqual(isAddItemToListEnabled);
      });
    });

    it('should open add item to list dialog when button is clicked', () => {
      setupFixture();

      // Act
      fixture.detectChanges();
      let contentListItemsGridComponent = fixture.debugElement
        .query(By.directive(ContentListItemsGridComponent))
        .injector.get(ContentListItemsGridComponent);
      contentListItemsGridComponent.addItemClicked.emit();
      fixture.detectChanges();

      // Assert
      const addListItemComponent = fixture.debugElement.query(By.directive(AddListItemComponent)).injector.get(AddListItemComponent);
      contentListItemsGridComponent = fixture.debugElement
        .query(By.directive(ContentListItemsGridComponent))
        .injector.get(ContentListItemsGridComponent);
      expect(addListItemComponent.isOpen).toBeTruthy();
      expect(contentListItemsGridComponent.isAddListItemOpen).toBeTruthy();
    });
  });

  describe('Add Item to list', () => {
    const queryAddListItemView = () => {
      return fixture.debugElement.query(By.directive(AddListItemComponent)).injector.get(AddListItemComponent);
    };

    it('should be configured from the specified options', () => {
      setupFixture();
      const searchConfigs = [{ providerName: 'providerName' } as ContentSearchProviderConfig];
      const options = { listItemOptions: { searchConfigs: searchConfigs } } as ContentListOptions;
      component.options = options;
      fixture.detectChanges();

      const addListItemComponent = queryAddListItemView();

      expect(addListItemComponent.options).toEqual(options.listItemOptions);
    });

    it('should be hidden by default', () => {
      setupFixture();
      fixture.detectChanges();

      // Assert
      const addListItemComponent = queryAddListItemView();
      expect(addListItemComponent.isOpen).toBeFalsy();
    });

    it('should be hidden when the view is closed', () => {
      setupFixture();
      component.isAddListItemOpened = true;
      fixture.detectChanges();
      let addListItemComponent = queryAddListItemView();

      //Act
      addListItemComponent.isOpenChange.emit(false);
      fixture.detectChanges();

      // Assert
      addListItemComponent = queryAddListItemView();
      expect(addListItemComponent.isOpen).toBeFalsy();
    });

    it('should be visible when the add item button was clicked', () => {
      setupFixture();
      fixture.detectChanges();

      //Act
      component.onAddListItemClicked();
      fixture.detectChanges();

      // Assert
      const addListItemComponent = queryAddListItemView();
      expect(addListItemComponent.isOpen).toBeTruthy();
    });
  });
});
