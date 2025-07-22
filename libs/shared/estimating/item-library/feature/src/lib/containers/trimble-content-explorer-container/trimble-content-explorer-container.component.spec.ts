import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TrimbleContentExplorerGridComponent } from '../../components/trimble-content-explorer-grid/trimble-content-explorer-grid.component';
import { TrimbleContentExplorerContainerComponent } from './trimble-content-explorer-container.component';

describe('TrimbleContentExplorerContainerComponent', () => {
  let component: TrimbleContentExplorerContainerComponent;
  let fixture: ComponentFixture<TrimbleContentExplorerContainerComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = stateService = MockService(StateService, {
      searchProviderConfigs$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TrimbleContentExplorerContainerComponent,
        CommonModule,
        MockModule(SharedContentUnifiedSearchFeatureModule),
        TrimbleContentExplorerGridComponent,
      ],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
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

    it('should set searchResults pageSize to 100', () => {
      initComponent();
      expect(component.contentSearchOptions.searchResults.pageSize).toBe(100);
    });
  });

  describe('ngOnInit', () => {
    it('should set the content provider config', () => {
      const contentConfig = <ContentSearchProviderConfig[]>[
        {
          providerKey: 'TopazComponent',
          providerName: 'Trade Service',
        },
      ];
      const expectedConfig = <ContentSearchProviderConfig[]>[
        {
          providerKey: 'TopazComponent',
          providerName: 'Trade Service',
        },
      ];
      stateService.searchProviderConfigs$ = of(contentConfig);

      initComponent();

      expect(component.contentSearchOptions.providers).toEqual(expectedConfig);
    });

    it('should override the result component', () => {
      const contentConfig = <ContentSearchProviderConfig[]>[
        {
          providerKey: 'TopazComponent',
          providerName: 'Trade Service',
          components: {
            resultsComponent: {
              componentOverride: undefined,
            },
          },
        },
      ];
      stateService.searchProviderConfigs$ = of(contentConfig);

      initComponent();

      expect(component.contentSearchOptions.providers[0].components.resultsComponent.componentOverride).toBe(
        TrimbleContentExplorerGridComponent
      );
    });
  });
});
