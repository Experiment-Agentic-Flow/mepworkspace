import { EstimateExportStateService } from './estimate-export-state.service';
import { TestBed } from '@angular/core/testing';
import { CloseoutFacade, CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Drawing, DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { EMPTY, of } from 'rxjs';
import { PricedItem, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';

describe('EstimateExportStateService', () => {
  const closeoutFacadeStub = <any>{
    closeoutState$: EMPTY,
  };
  const drawingsFacadeStub = <any>{
    allDrawings$: EMPTY,
  };
  const summarryFacadeStub = <any>{
    pricedItems$: EMPTY,
  }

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
          provide: SummaryFacade,
          useFactory: () => summarryFacadeStub,

        },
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

  it('should return pricedItems$ from SummaryFacade', () => {
    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.pricedItems$ = of(<PricedItem[]>{});

    const subject: EstimateExportStateService = TestBed.inject(EstimateExportStateService);

    const emit = [];
    subject.pricedItems$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<PricedItem[]>{});
  })
});
