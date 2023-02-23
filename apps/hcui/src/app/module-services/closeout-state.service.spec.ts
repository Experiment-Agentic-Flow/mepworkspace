import { TestBed } from '@angular/core/testing';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import { HideSystemsService } from '../services/hide-systems.service';
import { CloseoutStateApiService } from './closeout-state.service';

describe('CloseoutStateService', () => {
  beforeEach(() => {
    const hideSystemsServiceStub = <any>{
      checkHideSystems() {
        return of(false);
      },
    };
    const licenseFacadeStub: LicenseFacade = <any>{
      featureFlagData$: EMPTY,
    };

    const estimateFacadeStub: HcuiEstimatesFacade = <any>{
      get allEstimates$() {
        return EMPTY;
      },
      get currency$() {
        return EMPTY;
      },
      get wbsTreeList$() {
        return EMPTY;
      },
      get selectedEstimatePhysicalDrawings$() {
        return EMPTY;
      },
    };

    const drawingsFacadeStub: DrawingsFacade = <any>{
      get allDrawings$() {
        return EMPTY;
      },
    };

    const wbsFacadeStub = <any>{
      getTreeIdColors() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        CloseoutStateApiService,
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        EstimateExportFacade,
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CloseoutStateApiService);
    expect(subject).toBeTruthy();
  });

  it('should set "hideSystems$" to value of "checkHideSystems" method from the HideSystemsService', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(true));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.hideSystems$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should export estimate on click', () => {
    const exportEstimateFacade: EstimateExportFacade = TestBed.inject(EstimateExportFacade);
    const exportSpy = spyOn(exportEstimateFacade, 'exportEstimate');

    const subject: CloseoutStateApiService = TestBed.inject(CloseoutStateApiService);
    const estimate: any = {};

    subject.exportEstimate(estimate);

    expect(exportSpy).toHaveBeenCalled();
  });

  it('should set allEstimates$ to value of allEstimates$ from the estimateFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.allEstimates$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual([]);
  });

  it('should set currency$ to value of currency$ from the estimateFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimatesFacade, 'currency$').and.returnValue(of('USD' as Currency));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.currency$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('USD');
  });

  it('should set estimateWbsTreeList$ to value of wbsTreeList$ from the estimateFacade', () => {
    const tree: WorkBreakdownTree = {
      id: 'treeId',
      name: 'treeName',
      color: 'red',
    };
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimatesFacade, 'wbsTreeList$').and.returnValue(of([tree]));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.estimateWbsTreeList$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual([tree]);
  });

  it('should call getTreeIdColors from wbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const exportSpy = spyOn(wbsFacade, 'getTreeIdColors');

    const subject: CloseoutStateApiService = TestBed.inject(CloseoutStateApiService);
    const treeIds: string[] = ['1', '2'];

    subject.getWorkBreakdownTreeIdColors(treeIds);

    expect(exportSpy).toHaveBeenCalledWith(treeIds);
  });

  it('should set allDrawings$ to value of allDrawings$ from the drawingsFacade', () => {
    const drawing: Drawing = <any>{
      id: 'drawingId',
      name: 'drawingName',
    };
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(of([drawing]));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.allDrawings$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual([drawing]);
  });

  it('should set selectedEstimatePhysicalDrawings$ to value of selectedEstimatePhysicalDrawings$ from the estimatesFacade', () => {
    const physicalDrawing: PhysicalDrawing = {
      id: 'drawingId',
      name: 'drawingName',
    };
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimatePhysicalDrawings$').and.returnValue(of([physicalDrawing]));

    const emits = [];
    const subject = TestBed.inject(CloseoutStateApiService);
    subject.selectedEstimatePhysicalDrawings$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual([physicalDrawing]);
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevBreadcrumbs$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_DEV_Breadcrumbs: testcase } as FeatureToggleData);
      const subject = TestBed.inject(CloseoutStateApiService);

      const emit = [];
      subject.featureDevBreadcrumbs$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });
});
