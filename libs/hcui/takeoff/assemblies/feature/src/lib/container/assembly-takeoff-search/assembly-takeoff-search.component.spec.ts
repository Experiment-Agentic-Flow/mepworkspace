import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { AssemblyTakeoffPanelComponent } from '../../components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { AssemblyTakeoffSearchComponent } from './assembly-takeoff-search.component';
import { AssembliesTakeoffSearchConfigFactoryService } from '../../services/assemblies-takeoff-search-config-factory.service';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('AssemblyTakeoffSearchComponent', () => {
  let assembliesTakeoffSearchConfigFactoryService = MockService(AssembliesTakeoffSearchConfigFactoryService);
  let coreTakeoffFacade: CoreTakeoffFacade;
  beforeEach(async () => {
    assembliesTakeoffSearchConfigFactoryService.searchProviderConfigs$ = EMPTY;

    const assemblyFacade = MockService(AssemblyFacade);
    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffFinished$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        AssemblyTakeoffSearchComponent,
        MockComponent(TakeoffSearchComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [
        {
          provide: AssembliesTakeoffSearchConfigFactoryService,
          useFactory: () => assembliesTakeoffSearchConfigFactoryService,
        },
        { provide: AssemblyFacade, useFactory: () => assemblyFacade },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        provideZoneChangeDetection()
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

   it('should set page size of search results options', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
    fixture.detectChanges();

    const takeoffSearchComponent = fixture.debugElement.query(By.directive(TakeoffSearchComponent)).injector.get(TakeoffSearchComponent);
    expect(takeoffSearchComponent.pageSize).toEqual(50);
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
      const assembliesTakeoffSearchConfigFactoryService: AssembliesTakeoffSearchConfigFactoryService = TestBed.inject(
        AssembliesTakeoffSearchConfigFactoryService
      );
      var providerSearchConfigs = [
        { providerKey: 'assemblies1' },
        { providerKey: 'assemblies2' },
      ] as ContentSearchProviderConfig[];
      assembliesTakeoffSearchConfigFactoryService.searchProviderConfigs$ = of(providerSearchConfigs);

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      expect(takeoffSearchComponent.providerConfigs).toEqual(providerSearchConfigs);
    });

    it('should call the facade with details of the item that was selected for takeoff and put isTakeoffPanelVisible on true', () => {
      const assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'assemblySelectedForTakeoff').mockImplementation();

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      fixture.detectChanges();

      const takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);

      takeoffSearchComponent.takeoffClicked.emit({
        providerKey: 'provider',
        item: { id: 'item-id', name: 'assembly-name' },
      });

      expect(assemblyFacade.assemblySelectedForTakeoff).toHaveBeenCalledWith(
        'provider',
        'item-id',
        'assembly-name',
        AssemblyCategory.Assembly
      );
      expect(fixture.componentInstance.isTakeoffPanelVisible).toBe(true);
    });
  });

  describe('constructor', () => {
    it('should set isTakeoffPanelVisible to false when takeoffFinished$ emits', () => {
      const takeoffFinishedSubject = new Subject<void>();
      coreTakeoffFacade.takeoffFinished$ = takeoffFinishedSubject.asObservable();

      const fixture = TestBed.createComponent(AssemblyTakeoffSearchComponent);
      const component = fixture.componentInstance;

      component.isTakeoffPanelVisible = true;
      fixture.detectChanges();
      
      takeoffFinishedSubject.next();
      
      expect(component.isTakeoffPanelVisible).toBeFalsy();
    });
  });
});
