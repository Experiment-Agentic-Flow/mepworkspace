import { TestBed } from '@angular/core/testing';
import { LinkedViewStep } from '@hcworkspace/shared/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { MockService } from 'ng-mocks';
import { LinkedViewService } from './linked-view.service';

describe('LinkedViewService', () => {  
  let canvasManager: CanvasManager;

  canvasManager = MockService(CanvasManager);

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        LinkedViewService,
        { provide: CanvasManager, useFactory: () => canvasManager }
      ],
    })
  );

  it('should be created', () => {
    const service: LinkedViewService = TestBed.inject(LinkedViewService);
    expect(service).toBeTruthy();
  });

  describe('linkAdded', () => {
    it('should add the annotation group to the list of tempprary links and pause the linkView tool and set the current step ', () => {     
      const service = TestBed.inject(LinkedViewService);
      const canvasManager = TestBed.inject(CanvasManager);
      spyOn(canvasManager, "setIsLinkedViewToolPaused");
      spyOn(service,"setCurrentStep");
    
     
      service.linkAdded({id: "1234"})

      expect(service.setCurrentStep).toHaveBeenCalled();
      expect(canvasManager.setIsLinkedViewToolPaused).toHaveBeenCalledWith(true);
      expect(service.temporaryLinks).toEqual(<any>[{id: "1234"}]);
    });
  });

  describe('getTemporaryLinksForDrawing', () => {
    it('should return the links associated with a particular drawing', () => {     
      const service = TestBed.inject(LinkedViewService);      
      spyOn(service,"setCurrentStep");
      service.temporaryLinks = <any>[{id: "1234", drawingId: "draw_1"}, {id: "78910", drawingId: "draw_2"}]
    
      const tempraryLinks = service.getTemporaryLinksForDrawing("draw_2");

      expect(tempraryLinks).toEqual(<any>[{id: "78910", drawingId: "draw_2"}]);
    });
  });

  describe('resetTemporaryLinkedViews', () => {
    it('should set temporaryLinks to an empty list, should set linkedView tool to not be paused., should set teh current step to notStarted', () => {     
      const service = TestBed.inject(LinkedViewService);       
      service.temporaryLinks = <any>[{id: "1234", drawingId: "draw_1"}, {id: "78910", drawingId: "draw_2"}]   
      const canvasManager = TestBed.inject(CanvasManager);
      spyOn(canvasManager, "setIsLinkedViewToolPaused"); 
      service.currentStep = LinkedViewStep.firstLinkAdded;
      
      service.resetTemporaryLinkedViews();

      expect(service.currentStep).toEqual(LinkedViewStep.notStarted);
      expect(canvasManager.setIsLinkedViewToolPaused).toHaveBeenCalledWith(false);
      expect(service.temporaryLinks.length).toBe(0);
    });
  });

  describe('setCurrentStep', () => {
    it('should set current step to firstLinkAdded if current step is notStarted', () => {     
      const service = TestBed.inject(LinkedViewService);     
      service.currentStep = LinkedViewStep.notStarted;
      
      service.setCurrentStep();

      expect(service.currentStep).toEqual(LinkedViewStep.firstLinkAdded);
    });

    it('should set current step to firstLinkAdded if current step is null', () => {     
      const service = TestBed.inject(LinkedViewService);     
      service.currentStep = null;
      
      service.setCurrentStep();

      expect(service.currentStep).toEqual(LinkedViewStep.firstLinkAdded);
    });

    it('should set current step to secondLinkAdded if current step is firstLinkAdded', () => {     
      const service = TestBed.inject(LinkedViewService);     
      service.currentStep = LinkedViewStep.firstLinkAdded;
      
      service.setCurrentStep();

      expect(service.currentStep).toEqual(LinkedViewStep.secondLinkAdded);
    });
  });
   
});
