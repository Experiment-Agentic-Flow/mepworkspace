import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffPanelComponent } from '../../components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { AssemblyTakeoffSearchComponent } from './assembly-takeoff-search.component';

describe('AssemblyTakeoffSearchComponent', () => {
  beforeEach(waitForAsync(() => {
    // const translocoServiceStub = {
    //   translateObject() {},
    //   config: {
    //     reRenderOnLangChange: false,
    //   },
    //   langChanges$: of(),
    //   selectTranslate(key) {
    //     return of('test');
    //   },
    // };

    const stateServiceStub = MockService(TakeoffAssembliesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
    });
    const assemblyTakeoffSearchFacade = MockService(AssemblyTakeoffSearchFacade);
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, {
      activeTakeoff$: of(<any>{
        id: 'takeoff_123',
        description: 'Test_description',
      }),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AssemblyTakeoffSearchComponent,
        MockComponent(ContentSearchComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [
        { provide: TakeoffAssembliesFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        //{ provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'sharedTakeoffFeature',
          },
          multi: true,
        },
      ],
    }).compileComponents();
    TestBed.overrideProvider(AssemblyTakeoffSearchFacade, { useFactory: () => assemblyTakeoffSearchFacade });
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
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

  describe('Assembly search configuration', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: TakeoffAssembliesFeatureStateServiceInterface = TestBed.inject(
        TakeoffAssembliesFeatureStateServiceInterface
      );
      stateService.searchProviderConfigs$ = of(<any>[{ id: '1', contentSearchConfig: { providerKey: 'Assemblies' } }]);

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      const provider = contentSearchComponent.options.providers[0] as any;
      expect(provider.contentSearchConfig.providerKey).toEqual('Assemblies');
    });

    it('should configure the search add button text for takeoff', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'selectTranslate').and.returnValue(of('test'));

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual('test');
    });
  });

  describe('onContentSearchReady', () => {
    it('should call contentSelected when a search item is added', () => {
      const assemblyTakeoffSearchFacade = TestBed.inject(AssemblyTakeoffSearchFacade);
      spyOn(assemblyTakeoffSearchFacade, 'contentSelected');
      const options = {
        api: {
          events: {
            searchItemsAdded$: of({
              providerKey: Catalog.Topaz,
              data: [
                {
                  id: 'item-id',
                },
              ],
            }),
          },
        },
      };

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      expect(assemblyTakeoffSearchFacade.contentSelected).toHaveBeenCalledWith(Catalog.Topaz, 'item-id');
    });
  });
});
