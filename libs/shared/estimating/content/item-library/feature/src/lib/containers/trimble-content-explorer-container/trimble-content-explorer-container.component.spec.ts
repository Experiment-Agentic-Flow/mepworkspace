import { CommonModule } from '@angular/common';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { TRIMBLE_SEARCH_PROVIDER_CONFIGS } from '../../tokens/search-provider-configs.token';
import { MockModule } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { TrimbleContentExplorerGridComponent } from '../../components/trimble-content-explorer-grid/trimble-content-explorer-grid.component';
import { TrimbleContentExplorerContainerComponent } from './trimble-content-explorer-container.component';

describe('TrimbleContentExplorerContainerComponent', () => {
  let component: TrimbleContentExplorerContainerComponent;
  let fixture: ComponentFixture<TrimbleContentExplorerContainerComponent>;
  let searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  beforeEach(async () => {
    jest.resetAllMocks();
    searchProviderConfigs$ = EMPTY;

    await TestBed.configureTestingModule({
      imports: [
        TrimbleContentExplorerContainerComponent,
        CommonModule,
        MockModule(SharedContentUnifiedSearchFeatureModule),
        TrimbleContentExplorerGridComponent,
      ],
      providers: [
        { provide: TRIMBLE_SEARCH_PROVIDER_CONFIGS, useFactory: () => searchProviderConfigs$ },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(TrimbleContentExplorerContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    const subject = TestBed.inject(TRIMBLE_SEARCH_PROVIDER_CONFIGS);
    expect(subject).toBeTruthy();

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
    it('should not throw when providerConfig is empty', () => {
      searchProviderConfigs$ = of([]);

      initComponent();

      expect(() => initComponent()).not.toThrow();
    });

    it('should set the content provider config', () => {
      const contentConfig = [
        {
          providerKey: 'TopazComponent',
          providerName: 'Trade Service',
        },
      ] as ContentSearchProviderConfig[];
      searchProviderConfigs$ = of(contentConfig);

      initComponent();

      expect(component.contentSearchOptions.providers).toEqual(contentConfig);
    });

    it('should override the result component', () => {
      const contentConfig = [
        {
          providerKey: 'TopazComponent',
          providerName: 'Trade Service',
          components: {
            resultsComponent: {
              componentOverride: undefined,
            },
          },
        },
      ] as ContentSearchProviderConfig[];
      searchProviderConfigs$ = of(contentConfig);

      initComponent();

      expect(component.contentSearchOptions.providers[0].components.resultsComponent.componentOverride).toBe(
        TrimbleContentExplorerGridComponent
      );
    });
  });
});
