import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EstimateGridComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { HcuiAllEstimateGridComponent } from './all-estimate-grid.component';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { of } from 'rxjs';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '../../application-services/state.service';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { By } from '@angular/platform-browser';
import { ManageEstimateComponent } from '../manage-estimate/manage-estimate.component';
import { ActivatedRoute, UrlSegment } from '@angular/router';

describe('HcuiAllEstimateGridComponent', () => {
  beforeEach(() => {
    const gridConfigFactoryStub = {
      options: <any>{
        editing: {
          mode: undefined,
        },
        scrolling: {
          showScrollbar: undefined,
        },
        paging: {
          pageSize: undefined,
        },
        onContentReady: undefined,
        columns: [
          {
            dataField: 'name',
          },
        ],
        stateStoring: { storageKey: '' },
        toolbarOptions: {
          elementAttr: '',
          visible: false,
          items: [],
        },
        sorting: {
          mode: undefined,
        },
      },
    };
    const stateService = MockService(StateService);
    spyOnAllFunctions(stateService);
    stateService.userId$ = of('test');

    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.allEstimatesInfo$ = of([
      { id: 'id-1', name: 'First Estimate' },
      { id: 'id-2', name: 'Estimate 2' },
    ] as Estimate[]);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [
        HcuiAllEstimateGridComponent,
        MockComponent(EstimateGridComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(SpinnerDirective),
        MockComponent(ManageEstimateComponent),
      ],
      providers: [
        { provide: AllEstimateGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StateService, useFactory: () => stateService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set allEstimates from HcuiEstimatesFacade and isDataLoaded on true if are loaded', () => {
      const stateService = TestBed.inject(StateService);
      stateService.userId$ = of('test-user-id');

      const estimatesInfo = [
        { id: 'id-1', name: 'First Estimate' },
        { id: 'id-2', name: 'Estimate 2' },
      ] as EstimateInfo[];

      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.allEstimatesInfo$ = of(estimatesInfo);
      estimatesFacade.loaded$ = of(true);

      const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.allEstimates.length).toEqual(estimatesInfo.length);
      expect(component.isDataLoaded).toBeTruthy()
    });

    it('should set user based on active route data', () => {
      const expectedUserName = 'test-name';
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      activatedRoute.snapshot.data.user = expectedUserName;

      const stateService = TestBed.inject(StateService);
      stateService.userId$ = of('test-user-id');

      const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.user).toEqual(expectedUserName);
    });
  })


  it('allEstimates is empty and isDataLoaded is false when estimates are not loaded', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.allEstimatesInfo$ = of([]);
    estimatesFacade.loaded$ = of(false);

    const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.allEstimates.length).toEqual(0);
    expect(component.isDataLoaded).toBeFalsy();
  });

  it('should provide a storage key for saving grid state that is unique to the user and all estimates grid', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.userId$ = of('user-id-1');

    const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.gridOptions.stateStoring.storageKey).toEqual('all-estimates-user-state-user-id-1');
  });

  it('should allow sorting on multiple columns', () => {
    const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = fixture.componentInstance;
    component.isDataLoaded = true;
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(EstimateGridComponent))
      .componentInstance as EstimateGridComponent;
    expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
  });

  it('should show the mep-estimate-grid when isDataLoaded is true', () => {
    const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = fixture.componentInstance;
    component.isDataLoaded = true;
    fixture.detectChanges();

    const element = fixture.debugElement.nativeElement.querySelector('#mepEstimateGrid');
    expect(element).toBeTruthy();
  });

  it('should not show the mep-estimate-grid when isDataLoaded is false', () => {
    const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = fixture.componentInstance;
    component.isDataLoaded = false;
    fixture.detectChanges();

    const element = fixture.debugElement.nativeElement.querySelector('#mepEstimateGrid');
    expect(element).toBeNull();
  });

  it('should show the spinner when isDataLoaded  is false', () => {
    const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = fixture.componentInstance;
    component.isDataLoaded = false;
    fixture.detectChanges();

    const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
    expect(spinner.mepSpinner).toEqual(true);
    expect(spinner.mepSpinnerSize).toEqual('large');
    expect(spinner.mepSpinnerPosition).toEqual('centre');
  });

  describe('onCreateEstimate', () => {
    it('Should set "isNewEstimate" to true when creating an estimate', () => {
      const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
      const component = fixture.componentInstance;
      component.isNewEstimate = false;

      fixture.detectChanges();

      component.onCreateEstimate();

      expect(component.isNewEstimate).toBeTruthy();
    });

    it('Should initialize new "HcuiEstimateViewModel" with user for estimator name', () => {
      const expectedUserName = 'test-name';
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      activatedRoute.snapshot.data.user = expectedUserName;

      const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.onCreateEstimate();

      expect(component.estimateViewModel.estimatorName).toEqual(expectedUserName);
    });

    it('Should set "isCreateEstimatePopUpVisible" to true when creating an estimate', () => {
      const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
      const component = fixture.componentInstance;
      component.isCreateEstimatePopUpVisible = false;

      fixture.detectChanges();

      component.onCreateEstimate();

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
    });
  });

  it('onClosePopup should set isCreateEstimatePopUpVisible to false', () => {
    const testFixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = testFixture.componentInstance;
    component.isCreateEstimatePopUpVisible = true;

    component.onClosePopup();

    expect(component.isCreateEstimatePopUpVisible).toBeFalsy();
  });
});
