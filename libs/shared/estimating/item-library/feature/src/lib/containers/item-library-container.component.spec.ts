import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ItemLibraryContainerComponent } from './item-library-container.component';
import { of } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentListContainerComponent } from '@hcworkspace/shared/content/list-management/feature';
import { By } from '@angular/platform-browser';
import { StateService } from '../application-services/state.service';
import { ItemLibraryGridColumnDefinition } from '../grid-config/item-library-grid-column-definition';

describe('ItemLibraryContainerComponent', () => {
  let component: ItemLibraryContainerComponent;
  let fixture: ComponentFixture<ItemLibraryContainerComponent>;

  beforeEach(waitForAsync(() => {
    const stateService = MockService(StateService, {
      applicationSettings$: of({} as any),
    });

    const itemLibraryGridColumnDefinition = MockService(ItemLibraryGridColumnDefinition, {
      getColumns(): any {
        return [{ caption: 'caption', dataField: 'dataField' }];
      },
    });

    TestBed.configureTestingModule({
      imports: [MockComponent(ContentListContainerComponent)],
      declarations: [ItemLibraryContainerComponent],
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
    }).compileComponents();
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
    it('should configure the list categories based on the currently active industry, region and the default category', () => {
      const applicationSettings = new ApplicationSettings();
      applicationSettings.region = 'NA' as Region;
      const stateService = TestBed.inject(StateService);
      stateService.applicationSettings$ = of(applicationSettings);

      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.categories).toEqual(['ItemLibrary', 'NA']);
    });

    it('should configure the column options with the columns from the grid column definition', () => {
      initComponent();

      const contentListContainer = fixture.debugElement
        .query(By.directive(ContentListContainerComponent))
        .injector.get(ContentListContainerComponent);

      expect(contentListContainer.options.columnOptions).toEqual([{ caption: 'caption', dataField: 'dataField' }]);
    });
  });
});
