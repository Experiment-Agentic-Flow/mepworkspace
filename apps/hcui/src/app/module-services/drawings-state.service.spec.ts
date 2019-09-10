import { TestBed } from "@angular/core/testing";
import { DrawingsStateService } from "./drawings-state.service";
import { EstimatesFacade, AuthFacade, TakeoffService, LicenseFacade } from "@hcworkspace/persist";
import { of } from "rxjs";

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
    it('should emit false if there are drawings', () => {
      const takeoffService: TakeoffService = TestBed.get(TakeoffService);
      takeoffService.getAllTakeoffByDrawingId = () => of([{ groupId: 'group-id', itemId: 'item-id', auditType: 'audit-type', primaryPayload: 'payload', secondaryPayload: 'payload2' }]);

      const subject = TestBed.get(DrawingsStateService);

      const emissions = [];
      subject.canDeleteDrawing('drawing-id').subscribe({ next(v) { emissions.push(v); } });

      expect(emissions).toEqual([false])
    });

    it('should emit true if there are NOT drawings', () => {
      const takeoffService: TakeoffService = TestBed.get(TakeoffService);
      takeoffService.getAllTakeoffByDrawingId = () => of([]);

      const subject = TestBed.get(DrawingsStateService);

      const emissions = [];
      subject.canDeleteDrawing('drawing-id').subscribe({ next(v) { emissions.push(v); } });

      expect(emissions).toEqual([true])
    });

    it('should pass the drawing id to the takeoffService', () => {
      const takeoffService: TakeoffService = TestBed.get(TakeoffService);
      takeoffService.getAllTakeoffByDrawingId = jasmine.createSpy('getAllTakeoffByDrawingId').and.returnValue(of());

      const subject = TestBed.get(DrawingsStateService);

      subject.canDeleteDrawing('drawing-id').subscribe();

      expect(takeoffService.getAllTakeoffByDrawingId).toHaveBeenCalledWith('drawing-id');
    });
  })
});
