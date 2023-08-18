import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { EMPTY, of } from 'rxjs';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesFeatureConfig, StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { MockService } from 'ng-mocks';
import { RegionIndustries, RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

describe('FavoriteListsContainerComponent', () => {
  let component: FavoriteListsContainerComponent;
  let fixture: ComponentFixture<FavoriteListsContainerComponent>;
  let stateService: StateService;

  beforeEach(waitForAsync(() => {
    stateService = MockService(StateService, {
      applicationSettings$: EMPTY,
    });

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
});

