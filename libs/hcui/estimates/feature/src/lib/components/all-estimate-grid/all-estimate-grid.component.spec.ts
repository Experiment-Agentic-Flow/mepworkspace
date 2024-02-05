import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EstimateGridComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { HcuiAllEstimateGridComponent } from './all-estimate-grid.component';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { of } from 'rxjs';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '../../application-services/state.service';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { By } from '@angular/platform-browser';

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
          }
        }),
        RouterTestingModule
      ],
      declarations: [
        HcuiAllEstimateGridComponent,
        MockComponent(EstimateGridComponent),
        MockComponent(MepToolbarComponent),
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

  it('ngOnInit should set allEstimates from HcuiEstimatesFacade if are loaded', () => {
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
  });

  it('allEstimates is empty when estimates are not loaded', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.allEstimatesInfo$ = of([]);
    estimatesFacade.loaded$ = of(false);

    const fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.allEstimates.length).toEqual(0);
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
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(EstimateGridComponent)).componentInstance as EstimateGridComponent;
    expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
  });

});
