import { EstimateExportStateService } from './estimate-export-state.service';
import { TestBed } from '@angular/core/testing';
import { CloseoutFacade, CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EMPTY, of } from 'rxjs';
import { EstimateLineItemSummaryService, SummaryService } from '@hcworkspace/hcui/summary/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

describe('EstimateExportStateService', () => {
  const closeoutFacadeStub = MockService(CloseoutFacade,{
    closeoutState$: EMPTY,
  });
  const drawingsFacadeStub = <any>{
    allDrawings$: EMPTY,
  };
  const summaryServiceStub = <any>{
    getSummaryWithDrawings() {
      return;
    },
  };
  const estimateLineItemSummaryServiceStub = <any>{
    getSummary() {
      return;
    },
  };
  const licenseFacadeStub = <any>{
    featureImproveFinalPricing$: of(false),
  };
  const projectsFacadeStub = <any>{
    selectedProject$: of(<any>{name: 'test project'}),
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        EstimateExportStateService,
        {
          provide: DrawingsFacade,
          useFactory: () => drawingsFacadeStub,
        },
        {
          provide: CloseoutFacade,
          useFactory: () => closeoutFacadeStub,
        },
        { provide: SummaryService, useFactory: () => summaryServiceStub },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
      ],
    })
  );

  it('should return closeoutState$ from CloseoutFacade', () => {
    const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
    closeoutFacade.closeoutState$ = of(<CloseoutState>{});

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    const emit = [];
    subject.closeoutState$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<CloseoutState>{});
  });

  it('should return allDrawings$ from DrawingsFacade', () => {
    const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allDrawings$ = of(<Drawing[]>{});

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    const emit = [];
    subject.allDrawings$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<Drawing[]>{});
  });

  it('should return loadedSub$ from closeout facade', () => {
    const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
    closeoutFacade.loadedSub$ = of(true);

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    const emit = [];
    subject.loadedSub$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should return loadedEquipment$ from closeout facade', () => {
    const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
    closeoutFacade.loadedEquipment$ = of(true);

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    const emit = [];
    subject.loadedEquipment$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should return loadedGeneralExpense$ from closeout facade', () => {
    const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
    closeoutFacade.loadedGeneralExpense$ = of(true);

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    const emit = [];
    subject.loadedGeneralExpense$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should return selectedProject$ from projects facade', () => {
    const projectsFacade: ProjectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProject$ = of(<any>{name: 'test project!'});

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    const emit = [];
    subject.selectedProject$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<any>{name: 'test project!'});
  });

  it('should getSummaryWithDrawings on click', () => {
    const summaryService: SummaryService = TestBed.inject(SummaryService);
    const getSummaryWithDrawingsSpy = spyOn(summaryService, 'getSummaryWithDrawings');

    const drawingList: Drawing[] = [];
    const estimate = <Estimate>{};

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    subject.getSummaryWithDrawings(drawingList, estimate);

    expect(getSummaryWithDrawingsSpy).toHaveBeenCalled();
  });

  it('should getSummary on click', () => {
    const estimateLineItemSummaryService: EstimateLineItemSummaryService =
      TestBed.inject(EstimateLineItemSummaryService);
    const getSummarySpy = spyOn(estimateLineItemSummaryService, 'getSummary');

    const estimateId = 'estimateId';

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    subject.getSummary(estimateId);

    expect(getSummarySpy).toHaveBeenCalledWith('estimateId');
  });

  describe('loadSubcontractors', () => {
    it('should load sub contractor data', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);

      spyOn(closeoutFacade, 'loadSubcontractors');

      const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

      subject.loadSubcontractors();

      expect(closeoutFacade.loadSubcontractors).toHaveBeenCalled();
    });
  });

  describe('loadEquipment', () => {
    it('should load equipment data', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);

      spyOn(closeoutFacade, 'loadEquipment');

      const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

      subject.loadEquipment();

      expect(closeoutFacade.loadEquipment).toHaveBeenCalled();
    });
  });

  describe('loadGeneralExpense', () => {
    it('should load general expense data', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);

      spyOn(closeoutFacade, 'loadGeneralExpense');

      const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

      subject.loadGeneralExpense();

      expect(closeoutFacade.loadGeneralExpense).toHaveBeenCalled();
    });
  });
});
