import { TestBed } from '@angular/core/testing';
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

describe('AssemblyTakeoffSearchComponent', () => {
  beforeEach(async () => {
    const stateServiceStub = MockService(TakeoffAssembliesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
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
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from observables', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      const component = fixture.componentInstance;
      const unsubscribeSpy = jest.spyOn(component.unsubscribe$, 'next');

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
      jest.spyOn(assemblyFacade, 'assemblySelectedForTakeoff').mockImplementation();

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      takeoffSearchComponent.takeoffClicked.emit({ providerKey: 'provider', item: { id: 'item-id', name: 'assembly-name' } });

      expect(assemblyFacade.assemblySelectedForTakeoff).toHaveBeenCalledWith('provider', 'item-id', 'assembly-name');
    });
  });
});
