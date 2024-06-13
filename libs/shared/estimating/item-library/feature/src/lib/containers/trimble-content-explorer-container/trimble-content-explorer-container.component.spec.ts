import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleContentExplorerContainerComponent } from './trimble-content-explorer-container.component';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { MockModule, MockService } from 'ng-mocks';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { CommonModule } from '@angular/common';
import { ContentSearchProviderConfig, SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { TrimbleContentExplorerGridComponent } from '../../components/trimble-content-explorer-grid/trimble-content-explorer-grid.component';

describe('TrimbleContentExplorerContainerComponent', () => {
  let component: TrimbleContentExplorerContainerComponent;
  let fixture: ComponentFixture<TrimbleContentExplorerContainerComponent>;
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
        TrimbleContentExplorerGridComponent,
        MockModule(SharedContentUnifiedSearchFeatureModule)
      ],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
      ]
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TrimbleContentExplorerContainerComponent);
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

      expect(component.contentSearchOptions.providers[0].components.resultsComponent.componentOverride).toBe(TrimbleContentExplorerGridComponent);
    });
  });
});
