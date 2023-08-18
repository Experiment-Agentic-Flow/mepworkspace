import { TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { EMPTY } from 'rxjs';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesFeatureConfig, StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { MockService } from 'ng-mocks';
import { RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';

describe('FavoriteListsContainerComponent', () => {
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

  it('should create', () => {
    const fixture = TestBed.createComponent(FavoriteListsContainerComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });
});

