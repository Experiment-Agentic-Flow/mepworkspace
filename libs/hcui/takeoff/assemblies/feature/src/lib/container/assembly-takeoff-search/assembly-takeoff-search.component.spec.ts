import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffPanelComponent } from '../../components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { AssemblyTakeoffSearchComponent } from './assembly-takeoff-search.component';
import { contentSearchReducers } from 'libs/shared/content/unified-search/data-access/src/lib/+state/content-search.reducer';

describe('AssemblyTakeoffSearchComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(TakeoffAssembliesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
      recommendedProductsEnabled$: EMPTY,
    });
    const assemblyFacade = MockService(AssemblyFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        AssemblyTakeoffSearchComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [
        { provide: TakeoffAssembliesFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: AssemblyFacade, useFactory: () => assemblyFacade },
      ],
    })
    .overrideComponent(AssemblyTakeoffSearchComponent, {
      set: {
        providers: [
          {
            provide: AssemblyFacade,
            useFactory: () => assemblyFacade,
          },
        ],
      },
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the linkSearch item to visible if user has recommended Products Enabled', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      const component = fixture.componentInstance;
      const stateService: TakeoffAssembliesFeatureStateServiceInterface = TestBed.inject(
        TakeoffAssembliesFeatureStateServiceInterface
      );

      component.contentSearchOptions.actions.linkSearchItem.isVisible = false;
      stateService.recommendedProductsEnabled$ = of(true);

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.contentSearchOptions.actions.linkSearchItem.isVisible).toBe(true);
    });

    it('should set the linkSearch item to not visible if user doesnt have recommended Products Enabled', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      const component = fixture.componentInstance;
      const stateService: TakeoffAssembliesFeatureStateServiceInterface = TestBed.inject(
        TakeoffAssembliesFeatureStateServiceInterface
      );
      
      component.contentSearchOptions.actions.linkSearchItem.isVisible = true;
      stateService.recommendedProductsEnabled$ = of(false);

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.contentSearchOptions.actions.linkSearchItem.isVisible).toBe(false);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from observables', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      const component = fixture.componentInstance;
      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('Takeoff Search', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: TakeoffAssembliesFeatureStateServiceInterface = TestBed.inject(
        TakeoffAssembliesFeatureStateServiceInterface
      );
      var providerSearchConfigs = [
        { providerKey: 'assemblies1' },
        { providerKey: 'assemblies2' },
      ] as ContentSearchProviderConfig[];
      stateService.searchProviderConfigs$ = of(providerSearchConfigs);

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      expect(takeoffSearchComponent.providerConfigs).toEqual(providerSearchConfigs);
    });

    it('should call the facade with details of the item that was selected for takeoff', () => {
      const assemblyFacade = TestBed.inject(AssemblyFacade);
      spyOn(assemblyFacade, 'assemblySelectedForTakeoff');

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);
      
      takeoffSearchComponent.takeoffClicked.emit({ providerKey: 'provider', item: { id: 'item-id'}});

      expect(assemblyFacade.assemblySelectedForTakeoff).toHaveBeenCalledWith('provider', 'item-id');
    });
  });
});
