import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { ItemLibraryContainerComponent } from './item-library-container.component';
import { Observable, of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { ContentListContainerComponent } from '@hcworkspace/shared/content/list-management/feature';
import { By } from '@angular/platform-browser';
import { StateService } from '../application-services/state.service';
import { ItemLibraryGridColumnDefinition } from '../grid-config/item-library-grid-column-definition';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { ContentListOptions } from '@hcworkspace/shared/content/list-management/model';

describe('ItemLibraryContainerComponent', () => {
  let component: ItemLibraryContainerComponent;
  let fixture: ComponentFixture<ItemLibraryContainerComponent>;

  beforeEach(waitForAsync(() => {
    const stateService = MockService(StateService, {
      region$: of({} as any),
    });

    const itemLibraryGridColumnDefinition = MockService(ItemLibraryGridColumnDefinition, {
      getColumns(): any {
        return [{ caption: 'caption', dataField: 'dataField' }];
      },
    });

    TestBed.configureTestingModule({
      declarations: [ItemLibraryContainerComponent, MockComponent(ContentListContainerComponent)],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
        {
          provide: ItemLibraryGridColumnDefinition,
          useValue: itemLibraryGridColumnDefinition,
        },
      ],
    })
      .overrideComponent(ItemLibraryContainerComponent, {
        set: {
          providers: [
            {
              provide: ItemLibraryGridColumnDefinition,
              useFactory: () => itemLibraryGridColumnDefinition,
            },
          ],
        },
      })
      .compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ItemLibraryContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('Content list configuration', () => {
    const contentListContainerQuery = () => {
      return fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);
    };

    it('should set the list categories based on the feature scope identifier and the current region', () => {
      const stateService = TestBed.inject(StateService);
      stateService.region$ = of('NA' as Region);

      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.categories).toEqual([FEATURE_SCOPE_IDENTIFIER, 'NA']);
    });

    it('should provide column options with the columns from the grid column definition', () => {
      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.columnOptions).toEqual([
        { caption: 'caption', dataField: 'dataField' },
      ]);
    });

    it('should disable the add item to list option', () => {
      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.isAddItemEnabled()).toBeFalsy();
    });

    it('should enable the create item option', () => {
      initComponent();

      const contentListContainer = contentListContainerQuery();

      expect(contentListContainer.options.listItemOptions.isCreateItemEnabled()).toBeTruthy();
    });
  });

  describe('Discard Changes', () => {
    let options: ContentListOptions;

    beforeEach(() => {
      initComponent();
      const contentListContainerComponent = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);
      options = contentListContainerComponent.options;
    });

    it('should allow deactivation when list items component cannot have deactivation process', () => {
      const emit = component.canDeactivate() as boolean;

      expect(emit).toBeTruthy();
    });

    it('should allow deactivation when list items component can deactivate', () => {
      options.listItemOptions.canComponentDeactivate = () => of(true);

      const emits = [];
      (component.canDeactivate() as Observable<boolean>).subscribe(response => emits.push(response))

      expect(emits[0]).toBeTruthy();
    });

    it('should not allow deactivate when list items component cannot deactivate', () => {
      options.listItemOptions.canComponentDeactivate = () => of(false);

      const emits = [];
      (component.canDeactivate() as Observable<boolean>).subscribe(response => emits.push(response))

      expect(emits[0]).toBeFalsy();
    });
  });
});
