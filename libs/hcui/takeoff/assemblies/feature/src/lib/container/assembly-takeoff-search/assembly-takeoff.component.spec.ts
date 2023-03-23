import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffPanelComponent } from '../../components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { AssemblyTakeoffComponent } from './assembly-takeoff.component';

describe('AssemblyTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const translocoServiceStub = {
      translateObject() {},
      config: {
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
      selectTranslate(key) {
        return of('test');
      },
    };

    const stateServiceStub = MockService(TakeoffAssembliesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
    });

    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, {
      activeTakeoff$: of(<any>{
        id: 'takeoff_123',
        description: 'Test_description',
      }),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AssemblyTakeoffComponent, 
        MockComponent(ContentSearchComponent),
        MockComponent(AssemblyTakeoffPanelComponent)
      ],
      providers: [
        { provide: TakeoffAssembliesFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'sharedTakeoffFeature',
          },
          multi: true,
        },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set default panel height', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffComponent);
    fixture.detectChanges();

    const panel = fixture.debugElement.query(By.css('#assemblySearchAndTakeoffContainer'))
      .nativeElement as HTMLDivElement;
    expect(panel.style.height).toEqual('calc(100vh - 86px)');
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from observables', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffComponent);
      const component = fixture.componentInstance;
      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('Assembly search configuration', () => {
    it('should add the content search configuration for each content provider', () => {
      const stateService: TakeoffAssembliesFeatureStateServiceInterface = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.searchProviderConfigs$ = of(<any>[{ id: '1', contentSearchConfig: { providerKey: 'Assemblies' } }]);

      const fixture = TestBed.createComponent(AssemblyTakeoffComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      const provider = contentSearchComponent.options.providers[0] as any;
      expect(provider.contentSearchConfig.providerKey).toEqual('Assemblies');
    });

    it('should configure the search add button text for takeoff', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffComponent);

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual('test');
    });
  });

  describe('onContentSearchReady', () => {
    it('should call takeoffContentSelected when a search item is added', () => {
      const sharedTakeoffFacade: SharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      spyOn(sharedTakeoffFacade, 'takeoffContentSelected');
      const options = {
        api: {
          events: {
            searchItemAdded$: of({
              data: {
                catalog: Catalog.Topaz,
                itemId: '',
              },
            }),
          },
        },
      };

      const fixture = TestBed.createComponent(AssemblyTakeoffComponent);
      fixture.componentInstance.onContentSearchReady(<any>options);

      expect(sharedTakeoffFacade.takeoffContentSelected).toHaveBeenCalled();
    });
  });
});
