import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffPanelComponent } from '../../components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { AssemblyTakeoffSearchComponent } from './assembly-takeoff-search.component';

describe('AssemblyTakeoffSearchComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(TakeoffAssembliesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
    });
    const assemblyTakeoffSearchFacade = MockService(AssemblyTakeoffSearchFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AssemblyTakeoffSearchComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [
        { provide: TakeoffAssembliesFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
      const searchFacade = TestBed.inject(AssemblyTakeoffSearchFacade);
      spyOn(searchFacade, 'contentSelected');

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);
      
      takeoffSearchComponent.takeoffClicked.emit({ providerKey: 'provider', item: { id: 'item-id'}});

      expect(searchFacade.contentSelected).toHaveBeenCalledWith('provider', 'item-id');
    });
  });
});
