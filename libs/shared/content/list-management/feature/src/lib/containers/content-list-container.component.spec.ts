import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentListContainerComponent } from './content-list-container.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { ContentListTreeComponent } from '../components/content-list-tree/content-list-tree.component';
import { ContentListItemsGridComponent } from '../components/content-list-items-grid/content-list-items-grid.component';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AddListItemComponent } from '../components/add-list-item/add-list-item.component';
import { ContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { By } from '@angular/platform-browser';
import { ScopeService } from '@hcworkspace/shared/content/list-management/data-access';

describe('ContentListContainerComponent', () => {
  let component: ContentListContainerComponent;
  let fixture: ComponentFixture<ContentListContainerComponent>;

  beforeEach(waitForAsync(() => {
    const scopeService = MockService(ScopeService);
    TestBed.configureTestingModule({
      imports: [],
      declarations: [
        ContentListContainerComponent,
        MockComponent(AddListItemComponent),
        MockComponent(SplitComponent),
        MockComponent(ContentListTreeComponent),
        MockComponent(ContentListItemsGridComponent),
        MockDirective(SplitAreaDirective),
      ],
      providers: [{ provide: ScopeService, useFactory: () => scopeService }],
    }).compileComponents();
  }));

  function setupFixture() {
    fixture = TestBed.createComponent(ContentListContainerComponent);
    component = fixture.componentInstance;
    component.options = { scope: '', categories: [], addListItemOptions: { searchConfigs: [] }, columnOptions: [] };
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
      expect(() => fixture.detectChanges()).toThrowError();
    });

    it('should set the current consumer scope context', () => {
      setupFixture();
      component.options = { scope: 'consumer-scope' } as ContentListOptions;
      const scopeService = TestBed.inject(ScopeService);
      spyOn(scopeService, 'setScope');

      // Act
      fixture.detectChanges();

      // Assert
      expect(scopeService.setScope).toHaveBeenCalledWith('consumer-scope');
    });
  });

  describe('Add Item to list', () => {
    const queryAddListItemView = () => {
      return fixture.debugElement.query(By.directive(AddListItemComponent)).injector.get(AddListItemComponent);
    };

    it('should be configured from the specified options', () => {
      setupFixture();
      const searchConfigs = [{ providerName: 'providerName' } as ContentSearchProviderConfig];
      const options = { addListItemOptions: { searchConfigs: searchConfigs } } as ContentListOptions;
      component.options = options;
      component.isAddListItemOpened = true;
      fixture.detectChanges();

      const addListItemComponent = queryAddListItemView();

      expect(addListItemComponent.options).toEqual(options.addListItemOptions);
    });

    it('should be hidden by default', () => {
      setupFixture();
      fixture.detectChanges();

      // Assert
      const addListItemComponent = fixture.debugElement.query(By.directive(AddListItemComponent));
      expect(addListItemComponent).toBeNull();
    });

    it('should be hidden when the view is closed', () => {
      setupFixture();
      component.isAddListItemOpened = true;
      fixture.detectChanges();
      let addListItemComponentView = queryAddListItemView();

      //Act
      addListItemComponentView.isOpenChange.emit(false);
      fixture.detectChanges();

      // Assert
      const addListItemComponent = fixture.debugElement.query(By.directive(AddListItemComponent));
      expect(addListItemComponent).toBeNull();
    });

    it('should be visible when the add item button was clicked', () => {
      setupFixture();
      fixture.detectChanges();

      //Act
      component.onAddListItemClicked();
      fixture.detectChanges();

      // Assert
      const addListItemComponent = queryAddListItemView();
      expect(addListItemComponent.isOpen).toBeTrue();
    });
  });
});
