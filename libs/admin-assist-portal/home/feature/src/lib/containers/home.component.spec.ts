import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { StateService } from '../application-services/state.service';
import { CounterTypeEnum, DistributorSummary, SummaryCounters } from '@hcworkspace/admin-assist-portal/app';
import { of, Subject } from 'rxjs';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { TranslocoService } from '@jsverse/transloco';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let stateServiceMock: Partial<StateService>;
  let routerMock: Partial<Router>;
  let failureSubject = new Subject<void>();
  let distributorSummarySubject = new Subject<DistributorSummary>();
  let sharedApiServiceMock: Partial<SharedApiService>;
  let translocoServiceMock: Partial<TranslocoService>;

  const fakeSummaryCounters: SummaryCounters[] = [
    { counterType: CounterTypeEnum.DistributorHqsCount, counterValue: 10 },
    { counterType: CounterTypeEnum.DistributorHqsPreviousCount, counterValue: 5 },
    { counterType: CounterTypeEnum.DistributorBranchesCount, counterValue: 20 },
    { counterType: CounterTypeEnum.DistributorBranchesPreviousCount, counterValue: 10 },
    { counterType: CounterTypeEnum.RelationshipsApprovedCount, counterValue: 15 },
    { counterType: CounterTypeEnum.RelationshipsApprovedPreviousCount, counterValue: 10 },
    { counterType: CounterTypeEnum.NewlyApprovedRelationshipsCount, counterValue: 5 },
    { counterType: CounterTypeEnum.NewlyApprovedRelationshipsPreviousCount, counterValue: 2 },
    { counterType: CounterTypeEnum.PriceFilesOldCount, counterValue: 7 },
    { counterType: CounterTypeEnum.RelationshipsExpiredCount, counterValue: 3 },
    { counterType: CounterTypeEnum.RelationshipsAuthorizedForApprovalCount, counterValue: 4 },
    { counterType: CounterTypeEnum.RelationshipsContractorRequestedCount, counterValue: 6 },
    { counterType: CounterTypeEnum.RelationshipsRejectedCount, counterValue: 2 },
    { counterType: CounterTypeEnum.RelationshipsSubmittedToDistributorCount, counterValue: 8 },
  ];

  const fakeDistributorSummary: DistributorSummary = {
    summaryCounters: fakeSummaryCounters,
    lastRefreshedDateTimeUtc: '2025-11-12T10:00:00',
  } as DistributorSummary;

  //#region Unit Tests Setup

  beforeEach(() => {
    sharedApiServiceMock = {
      showModal: jest.fn(),
    };

    translocoServiceMock = {
      translate: jest.fn(),
    };

    stateServiceMock = {
      userName$: of('Dancu Vlad'),
      distributorSummary$: distributorSummarySubject.asObservable(),
      isLoadDistributorSummaryFailure$: failureSubject.asObservable(),
      getDistributorSummary: jest.fn(),
      showToastMessage: jest.fn(),
      sourcingReportsUrl: 'http://sourcing.url',
    } as Partial<StateService>;

    routerMock = { navigate: jest.fn() } as Partial<Router>;

    TestBed.configureTestingModule({
      declarations: [HomeComponent],
      imports: [],
      providers: [
        { provide: StateService, useValue: stateServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: SharedApiService, useValue: sharedApiServiceMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  //#endregion

  //#region Tests

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize user name', () => {
    component.ngOnInit();
    expect(component.firstName).toBe('Dancu');
  });

  it('should call getDistributorSummary on init', () => {
    component.ngOnInit();
    expect(stateServiceMock.getDistributorSummary).toHaveBeenCalled();
  });

  it('should open the info modal with the right configuration', () => {
    let sharedApiService = TestBed.inject(SharedApiService);
    let translocoService = TestBed.inject(TranslocoService);
    let showModalSpy = jest.spyOn(sharedApiService, 'showModal');

    const translations: Record<string, string> = {
      'home.infoModal.title': 'Fake Title',
      'home.infoModal.subtitle': 'Fake Message',
      'home.infoModal.confirmBtn': 'Confirm',
    };

    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => translations[key] ?? key);

    component.comingSoonWarning();

    expect(showModalSpy).toHaveBeenCalledWith({
      id: 'infoModal',
      title: 'Fake Title',
      subtitle: 'Fake Message',
      primaryBtnText: 'Confirm',
      secondaryBtnText: undefined,
      useEvents: false,
      width: '475',
    });
  });

  it('should handle distributorSummary$ and populate data correctly', () => {
    component.ngOnInit();
    distributorSummarySubject.next(fakeDistributorSummary);

    expect(component.distributorHqsCount).toBe(10);
    expect(component.distributorHqsPercentage).toBe(100);
    expect(component.distributorBranchesCount).toBe(20);
    expect(component.distributorBranchesPercentage).toBe(100);
    expect(component.relationshipsApprovedCount).toBe(15);
    expect(component.relationshipsApprovedPercentage).toBe(50);
    expect(component.newlyApprovedRelationshipsCount).toBe(5);
    expect(component.newlyApprovedRelationshipsPercentage).toBe(150);
    expect(component.priceFilesCount).toBe(7);

    expect(component.pieSections.length).toBe(6);
    expect(component.pieSections[0].label).toBe('Requested');
    expect(component.pieSections[0].value).toBe(6);
  });

  it('should show toastMessage when GET operation failed', () => {
    const stateService = TestBed.inject(StateService);
    const showToastSpy = jest.spyOn(stateService, 'showToastMessage');

    component.ngOnInit();

    failureSubject.next();
    expect(component.showSkeleton).toBe(false);
    expect(showToastSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Failed to load the page data!',
        type: 'error',
      })
    );
  });

  it('should navigate on onSearchClick', () => {
    component.onSearchClick();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/', 'branch-search']);
  });

  it('should navigate on onViewIntegrationsClick', () => {
    component.onViewIntegrationsClick();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/', 'integrated-distributors']);
  });

  it('should navigate on onTrackIntegrationsClick', () => {
    component.onTrackIntegrationsClick();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/', 'distributor-integrations']);
  });

  it('should open sourcing url on onGoToSourcingClick', () => {
    window.open = jest.fn();
    component.onGoToSourcingClick();
    expect(window.open).toHaveBeenCalledWith('http://sourcing.url', '_blank');
  });

  it('should calculate percentage correctly when previous is non-zero', () => {
    const result = component['calculateCounterData'](
      fakeSummaryCounters,
      CounterTypeEnum.DistributorHqsCount,
      CounterTypeEnum.DistributorHqsPreviousCount
    );
    expect(result).toEqual({ current: 10, previous: 5, percentage: 100 });
  });

  it('should return 100 percentage when previous is 0 and current is greater than 0', () => {
    const counters: SummaryCounters[] = [
      { counterType: CounterTypeEnum.DistributorHqsCount, counterValue: 5 },
      { counterType: CounterTypeEnum.DistributorHqsPreviousCount, counterValue: 0 },
    ];

    const result = component['calculateCounterData'](
      counters,
      CounterTypeEnum.DistributorHqsCount,
      CounterTypeEnum.DistributorHqsPreviousCount
    );

    expect(result).toEqual({
      current: 5,
      previous: 0,
      percentage: 100,
    });
  });

  it('should return 0 percentage when previous and current are 0', () => {
    const counters: SummaryCounters[] = [
      { counterType: CounterTypeEnum.DistributorHqsCount, counterValue: 0 },
      { counterType: CounterTypeEnum.DistributorHqsPreviousCount, counterValue: 0 },
    ];

    const result = component['calculateCounterData'](
      counters,
      CounterTypeEnum.DistributorHqsCount,
      CounterTypeEnum.DistributorHqsPreviousCount
    );

    expect(result).toEqual({
      current: 0,
      previous: 0,
      percentage: 0,
    });
  });

  it('should handle missing counters gracefully', () => {
    const counters: SummaryCounters[] = [];

    const result = component['calculateCounterData'](
      counters,
      CounterTypeEnum.DistributorHqsCount,
      CounterTypeEnum.DistributorHqsPreviousCount
    );

    expect(result).toEqual({
      current: undefined,
      previous: undefined,
      percentage: 0,
    });
  });

  //#endregion
});
