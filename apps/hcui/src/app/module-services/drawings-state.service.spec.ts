import { TestBed } from "@angular/core/testing";
import { DrawingsStateService } from "./drawings-state.service";
import { AuthFacade, LicenseFacade } from "@hcworkspace/persist";
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { of } from "rxjs";
import { TakeoffView, TakeoffDataModel } from "@hcworkspace/data-models/estimate-models";
import { TakeoffService } from "@hcworkspace/hcui/takeoff/data-access";

describe('DrawingStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DrawingsStateService,
        { provide: EstimatesFacade, useValue: {} },
        { provide: AuthFacade, useValue: {} },
        { provide: TakeoffService, useValue: {} },
        { provide: LicenseFacade, useValue: {} },
      ]
    });
  })

  describe('canDeleteDrawing', ()=> {

    class TakeoffViewStub implements TakeoffView {
      auditList: TakeoffDataModel[];
      takeoffRecords: string[];
      canvasRecords: string[];
      totalPrice: number;
      totalLabor: number;
      message: string;
}

    it('should emit false if there are drawings', () => {
      const tv  = new TakeoffViewStub();
      tv.auditList = [ { groupId: 'g', itemId: 'i', auditType: '', primaryPayload: '', secondaryPayload: ''} ];


      const takeoffService: TakeoffService = TestBed.inject(TakeoffService);
      takeoffService.getAllTakeoffRecordsByDrawingId = () => of(tv);

      const subject = TestBed.inject(DrawingsStateService);

      const emissions = [];
      subject.canDeleteDrawing('drawing-id').subscribe({ next(v) { emissions.push(v); } });

      expect(emissions).toEqual([false])
    });

    it('should emit true if there are NOT drawings', () => {
      const tv  = new TakeoffViewStub();
      tv.auditList = [];
      const takeoffService: TakeoffService = TestBed.inject(TakeoffService);
      takeoffService.getAllTakeoffRecordsByDrawingId = () => of(tv);

      const subject = TestBed.inject(DrawingsStateService);

      const emissions = [];
      subject.canDeleteDrawing('drawing-id').subscribe({ next(v) { emissions.push(v); } });

      expect(emissions).toEqual([true])
    });

    it('should pass the drawing id to the takeoffService', () => {
      const takeoffService: TakeoffService = TestBed.inject(TakeoffService);
      takeoffService.getAllTakeoffRecordsByDrawingId = jasmine.createSpy('getAllTakeoffRecordsByDrawingId').and.returnValue(of());

      const subject = TestBed.inject(DrawingsStateService);

      subject.canDeleteDrawing('drawing-id').subscribe();

      expect(takeoffService.getAllTakeoffRecordsByDrawingId).toHaveBeenCalledWith('drawing-id');
    });
  })
});
