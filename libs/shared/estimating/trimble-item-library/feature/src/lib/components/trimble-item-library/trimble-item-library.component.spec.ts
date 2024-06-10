import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleItemLibraryComponent } from './trimble-item-library.component';
import { StateService } from '../../application-services/state.service';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchComponent, ContentSearchProviderConfig, SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { CommonModule } from '@angular/common';
import { TrimbleItemLibraryGridComponent } from '../trimble-item-library-grid/trimble-item-library-grid.component';

describe('TrimbleItemLibraryComponent', () => {
  let component: TrimbleItemLibraryComponent;
  let fixture: ComponentFixture<TrimbleItemLibraryComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      contentProviders$: of(<ContentProvider[]>[
        { providerKey: 'topaz' } as ContentProvider,
      ])
    });

    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        TrimbleItemLibraryComponent
      ],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
      ]
    }).compileComponents();

    TestBed.overrideComponent(TrimbleItemLibraryComponent, {
      set: {
        providers: [
          {
            provide: StateService,
            useValue: stateService,
          },
        ],
        imports: [
          CommonModule,
          MockModule(SharedContentUnifiedSearchFeatureModule)
        ],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(TrimbleItemLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set addSearchItem isVisible to false', () => {
      initComponent();
      expect(component.contentSearchOptions.actions.addSearchItem.isVisible).toBeFalsy();
    });

    it('should set hideProviderDropdown to true', () => {
      initComponent();
      expect(component.contentSearchOptions.search.hideProviderDropdown).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should set the content provider', () => {
      const contentProvider = <ContentProvider[]>[
        {
          providerKey: 'TopazComponent',
          contentSearchConfig: { providerName: 'Trade Service' } as ContentSearchProviderConfig,
        },
      ];
      const expectedConfig = <ContentSearchProviderConfig[]>[
        {
          providerName: 'Trade Service'
        },
      ];
      stateService.contentProviders$ = of(contentProvider);

      initComponent();

      expect(component.contentSearchOptions.providers).toEqual(expectedConfig);
    });

    it('should override the result component', () => {
      const contentProvider = <ContentProvider[]>[
        {
          providerKey: 'TopazComponent',
          contentSearchConfig: {
            providerName: 'Trade Service',
            components: {
              resultsComponent: {
                componentOverride: undefined,
              },
            }
           } as ContentSearchProviderConfig,
        },
      ];

      stateService.contentProviders$ = of(contentProvider);

      initComponent();

      expect(component.contentSearchOptions.providers[0].components.resultsComponent.componentOverride).toBe(TrimbleItemLibraryGridComponent);
    });
  });
});
