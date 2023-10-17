import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FavoriteListsContainerComponent } from './favorite-lists-container.component';
import { EMPTY, Observable, Subject, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { FavoriteListsFacade } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';

describe('FavoriteListsContainerComponent', () => {
  let component: FavoriteListsContainerComponent;
  let fixture: ComponentFixture<FavoriteListsContainerComponent>;
  let stateService: StateService;
  let favoriteListsFacade: FavoriteListsFacade;

  beforeEach(waitForAsync(() => {
    stateService = MockService(StateService, {
      applicationSettings$: EMPTY,
      getProviders() : Observable<ContentSearchProviderConfig[]> {
        return of([]);
      }
    });

    favoriteListsFacade = MockService(FavoriteListsFacade);
    spyOnAllFunctions(favoriteListsFacade);
    favoriteListsFacade.activeIndustry$ = new Subject<string>();

    TestBed.configureTestingModule({
      imports: [],
      declarations: [FavoriteListsContainerComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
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

  it('should set availableIndustries and categories', () => {
    const expectedIndustries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ] as DiscriminatorIndustry[];
    const applicationSettings = new ApplicationSettings();
    applicationSettings.selectedIndustries = expectedIndustries;
    stateService.applicationSettings$ = of(applicationSettings);

    const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
    favoriteListsFacade.activeIndustry$ = of(DiscriminatorIndustry.Electrical);
    initComponent();

    expect(component.availableIndustries).toEqual(expectedIndustries);

    const expectedCategories = ['Favorites', 'Electrical'];
    expect(component.categories).toEqual(expectedCategories);
  });

  it('should set contentSearchProviderConfigs based on the active industry', () => {
    const industries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ] as DiscriminatorIndustry[];
    const applicationSettings = new ApplicationSettings();
    applicationSettings.selectedIndustries = industries;
    stateService.applicationSettings$ = of(applicationSettings);
    const expectedContentSearchConfigs = of([{ providerName: 'providerName' } as ContentSearchProviderConfig]);

    spyOn(stateService, 'getProviders').and.returnValue(expectedContentSearchConfigs);

    const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
    favoriteListsFacade.activeIndustry$ = of(DiscriminatorIndustry.Electrical);
    initComponent();

    expect(component.contentSearchProviderConfigs$).toEqual(expectedContentSearchConfigs);
  });

  it('should  update the activeIndustry with the selected industry', () => {
    const favoriteListsFacade = TestBed.inject(FavoriteListsFacade);
    initComponent();

    component.industryTabChanged(DiscriminatorIndustry.Electrical);

    expect(favoriteListsFacade.industrySelected).toHaveBeenCalledWith('Electrical');
  });
});
