import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { EMPTY, Subject, of } from 'rxjs';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { StateService } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';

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

    const regionsIndustriesHelperMock = {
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
        { provide: RegionsIndustriesHelper, useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock) },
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

  it('should set availableIndustries', () => {
    const expectedIndustries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ] as DiscriminatorIndustry[];
    const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
    const spyRegionsIndustriesHelper= spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').and.returnValue(
      expectedIndustries
    );
    stateService.applicationSettings$ = of({} as ApplicationSettings);

    initComponent();

    expect(component.availableIndustries).toEqual(expectedIndustries);
    expect(spyRegionsIndustriesHelper).toHaveBeenCalled();
  });

  it('should  update the activeIndustry with the selected industry', () => {
    const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
    initComponent();

    component.industryTabChanged(DiscriminatorIndustry.Electrical);

    expect(favoriteListsFacade.industrySelected).toHaveBeenCalledWith('Electrical');
  });
});

