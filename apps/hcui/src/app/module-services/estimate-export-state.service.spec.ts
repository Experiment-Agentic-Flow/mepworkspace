import { EstimateExportStateService } from './estimate-export-state.service';
import { TestBed } from '@angular/core/testing';
import { CloseoutFacade, CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EMPTY, of } from 'rxjs';
import { EstimateLineItemSummaryService, SummaryService } from '@hcworkspace/hcui/summary/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';

describe('EstimateExportStateService', () => {
  const closeoutFacadeStub = <any>{
    closeoutState$: EMPTY,
  };
  const drawingsFacadeStub = <any>{
    allDrawings$: EMPTY,
  };
  const licenseFacadeStub = <any>{
    isSplitPriceLabourUnitEnabled$: EMPTY,
  }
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
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,

        },
        { provide: SummaryService, useFactory: () => summaryServiceStub },
        { provide: EstimateLineItemSummaryService, useFactory: () => estimateLineItemSummaryServiceStub },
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
});
