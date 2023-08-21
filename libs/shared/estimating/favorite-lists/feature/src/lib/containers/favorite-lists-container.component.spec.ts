import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { EMPTY, Subject, of } from 'rxjs';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesFeatureConfig, StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { MockService } from 'ng-mocks';
import { RegionIndustries, RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { cold, getTestScheduler } from 'jasmine-marbles';

describe('FavoriteListsContainerComponent', () => {
  let component: FavoriteListsContainerComponent;
  let fixture: ComponentFixture<FavoriteListsContainerComponent>;
  let stateService: StateService;
  let favoriteListsFacade: FavoriteListsFacade;

  beforeEach(waitForAsync(() => {
    stateService = MockService(StateService, {
      applicationSettings$: EMPTY,
    });

    favoriteListsFacade = MockService(FavoriteListsFacade);
    spyOnAllFunctions(favoriteListsFacade);
    favoriteListsFacade.activeIndustry$ = new Subject<string>();

    const config: AssembliesFeatureConfig = {
      regionsIndustriesConfig: <RegionsIndustriesConfig>{
        regionsIndustries: [],
      },
    };

    const assembliesHelperMock = {
      getOrderedSelectedSupportedIndustries() {
        return [];
      },
    };

    TestBed.configureTestingModule({
      imports: [],
      declarations: [FavoriteListsContainerComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
        { provide: AssembliesFeatureConfig, useValue: () => config },
        { provide: AssembliesHelper, useFactory: () => MockService(AssembliesHelper, assembliesHelperMock) },
        {
          provide: FavoriteListsFacade,
          useValue: favoriteListsFacade,
        },
      ],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(FavoriteListsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set selectedIndustries', () => {
    const expectedIndustries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ] as DiscriminatorIndustry[];
    const assembliesHelper = TestBed.inject(AssembliesHelper);
    const spyAssembliesHelper = spyOn(assembliesHelper, 'getOrderedSelectedSupportedIndustries').and.returnValue(
      expectedIndustries
    );
    const assembliesFeatureConfig = TestBed.inject(AssembliesFeatureConfig);
    assembliesFeatureConfig.regionsIndustriesConfig = {
      regionsIndustries: [] as RegionIndustries[],
    };
    stateService.applicationSettings$ = of({} as ApplicationSettings);

    initComponent();

    expect(component.selectedIndustries).toEqual(expectedIndustries);
    expect(spyAssembliesHelper).toHaveBeenCalled();
  });

  describe('ngOnInit', () => {
    it('should not update the activeIndustry if the industry previously selected is still available in the industries selected by the user', () => {
      const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
      const selectedIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ] as DiscriminatorIndustry[];
      const assembliesHelper = TestBed.inject(AssembliesHelper);
      spyOn(assembliesHelper, 'getOrderedSelectedSupportedIndustries').and.returnValue(selectedIndustries);
      const assembliesFeatureConfig = TestBed.inject(AssembliesFeatureConfig);
      assembliesFeatureConfig.regionsIndustriesConfig = {
        regionsIndustries: [] as RegionIndustries[],
      };
      stateService.applicationSettings$ = of({} as ApplicationSettings);

      favoriteListsFacade.activeIndustry$ = cold('--a', { a: 'Electrical' });

      initComponent();
      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      expect(favoriteListsFacade.setActiveIndustry).not.toHaveBeenCalled();
    });

    it('should  update the activeIndustry with the first preferred industry if the industry previously selected is not available anymore in the industries selected by the user', () => {
      const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
      const selectedIndustries = [DiscriminatorIndustry.Electrical] as DiscriminatorIndustry[];
      const assembliesHelper = TestBed.inject(AssembliesHelper);
      spyOn(assembliesHelper, 'getOrderedSelectedSupportedIndustries').and.returnValue(selectedIndustries);
      const assembliesFeatureConfig = TestBed.inject(AssembliesFeatureConfig);
      assembliesFeatureConfig.regionsIndustriesConfig = {
        regionsIndustries: [] as RegionIndustries[],
      };
      stateService.applicationSettings$ = of({} as ApplicationSettings);

      favoriteListsFacade.activeIndustry$ = cold('--a', { a: 'Mechanical' });

      initComponent();
      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      expect(favoriteListsFacade.setActiveIndustry).toHaveBeenCalledWith('Electrical');
    });
  });
});

