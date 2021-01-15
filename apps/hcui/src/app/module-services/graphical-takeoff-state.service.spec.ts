import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import {AuthFacade} from '@hcworkspace/persist';
import { GraphicalTakeoffStateService } from './graphical-takeoff-state.service';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { StateService, TakeoffConfig, TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('GraphicalTakeoffStateService', () => {
  
  const storeStub = {
    select: () => of()
  }

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [GraphicalTakeoffStateService,
        { provide: EstimatesFacade, useValue: {} },
        { provide: DrawingsFacade, useValue: {} },
        { provide: AuthFacade, useValue: {} },
        { provide: TakeoffFacade, useValue: {} },
        { provide: TakeoffConfig, useValue: {} },
        { provide: Store, useFactory: () => storeStub },
        { provide: StateService, useValue: {} },
        { provide: AuthFacade, useValue: {} }
      ]
    });
  });

  it('should be created', () => {

    const subject = TestBed.inject(GraphicalTakeoffStateService);
    expect(subject).toBeDefined();
  });

  describe('SetScale', ()=> {
    it('Should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale({id: "ScaleId"}, {id: "activeDrawId", scaleId: "activeDrawScaleId"});

      expect(editDrawingScaleSpy).toHaveBeenCalledWith("activeDrawId",{id: "ScaleId"},"activeDrawScaleId");
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is falsy and activedrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale("", {id: "activeDrawId"});

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is truthy and activedrawing is falsy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(GraphicalTakeoffStateService);

      subject.setScale({id: "ScaleId"}, "");

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });

  });
});
