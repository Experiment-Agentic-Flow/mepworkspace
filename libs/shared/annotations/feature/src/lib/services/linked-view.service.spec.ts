import { TestBed } from '@angular/core/testing';
import { LinkedViewStep } from '@hcworkspace/shared/views/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { MockService } from 'ng-mocks';
import { LinkedViewService } from './linked-view.service';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';

describe('LinkedViewService', () => {  
  let canvasManager: CanvasManager;
  let stateService: StateService = <any>{
    selectedEstimateId$: of("123"),
    linkedViewsLoaded$: of(false),
    linkedViewsForDrawing$: of([]),
    loadViewsForEstimate(estimateId){},
    createLinkedView(openingLink,ClosingLink){}
  };

  canvasManager = MockService(CanvasManager);

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        LinkedViewService,
        { provide: CanvasManager, useFactory: () => canvasManager },
        { provide: StateService, useFactory: () => stateService },
      ],
    })
  );

  it('should be created', () => {
    const service: LinkedViewService = TestBed.inject(LinkedViewService);
    expect(service).toBeTruthy();
  });

  describe('constructor', () => {
    beforeEach(() => {
      spyOn(stateService,"loadViewsForEstimate");
    });

    it('Should load the views for the estimate on creation', () => {
      const service: LinkedViewService = TestBed.inject(LinkedViewService);
      expect(stateService.loadViewsForEstimate).toHaveBeenCalled();
    });

    it('linkedViewsLoaded$ - Should only emit if linkedViewsLoaded$ is true', () => {
      stateService.linkedViewsLoaded$ = of(false,true,false, true, false);
      const service: LinkedViewService = TestBed.inject(LinkedViewService);

      const emits = [];
      service.linkedViewsLoaded$.subscribe(e => emits.push(e));

      service.linkedViewsLoaded$ = of(true)
   
      expect(emits.length).toBe(2);
      expect(emits[0]).toBe(true);
      expect(emits[1]).toBe(true);
    });
  });

  describe('loadLinkedViewsForDrawing', () => {
    it('should create the linked views for the drawing onto the canvas', () => {     
      const service = TestBed.inject(LinkedViewService);      
      spyOn(canvasManager,"loadLinkedViews");
      stateService.linkedViewsForDrawing$ = of(<any>[{id:"123"}, {id:456}]);

      service.loadLinkedViewsForDrawing();

      expect(canvasManager.loadLinkedViews).toHaveBeenCalledWith(<any>[{id:"123"}, {id:456}]);
    });
  });

  describe('linkAdded', () => {
    it('should add the annotation group and the viewPort matrix to the list of temporary links and set the current step', () => {
      const service = TestBed.inject(LinkedViewService);
          
      spyOn(service,"setCurrentStep");

      const expectedResult = <any>[
        {
          linkedViewAnnotationGroup: {id: "1234"}, 
          viewport: {a: 0, b:1, c: 2, d: 3, tx: 123, ty: 3445}
        }]
     
      service.linkAdded(<any>{id: "1234"}, {a: 0, b:1, c: 2, d: 3, tx: 123, ty: 3445});
      
      expect(service.temporaryLinks).toEqual(expectedResult);
      expect(service.setCurrentStep).toHaveBeenCalled();
    });

    it('should pause the linkView tool if the currentstep after adding is firstLinkAdded', () => {
      const service = TestBed.inject(LinkedViewService);
      const canvasManager = TestBed.inject(CanvasManager);
      spyOn(canvasManager, "pauseActiveTool");     
      
      spyOn(canvasManager,"endRun")      
    
      const expectedResult = <any>[
        {
          linkedViewAnnotationGroup: {id: "1234"}, 
          viewport: {a: 0, b:1, c: 2, d: 3, tx: 123, ty: 3445}
        }]
    
      service.linkAdded(<any>{id: "1234"}, {a: 0, b:1, c: 2, d: 3, tx: 123, ty: 3445});

      expect(canvasManager.pauseActiveTool).toHaveBeenCalled();
      expect(canvasManager.endRun).not.toHaveBeenCalled();
    });

    it('should call end run and save the linked view if the current step after adding a link is secondLinkAdded and resume the active tool', () => {     
      const service = TestBed.inject(LinkedViewService);
      const canvasManager = TestBed.inject(CanvasManager);
      service.currentStep = LinkedViewStep.firstLinkAdded;
      spyOn(canvasManager, "pauseActiveTool");     
      spyOn(canvasManager,"endRun");      
      spyOn(service,"saveLinkedView").and.returnValue();
    
      const expectedResult = <any>[
        {
          linkedViewAnnotationGroup: {id: "1234"}, 
          viewport: {a: 0, b:1, c: 2, d: 3, tx: 123, ty: 3445}
        }]
     
      service.linkAdded(<any>{id: "1234"}, {a: 0, b:1, c: 2, d: 3, tx: 123, ty: 3445});

      expect(canvasManager.pauseActiveTool).not.toHaveBeenCalled();    
      expect(service.temporaryLinks).toEqual(expectedResult);   
      expect(canvasManager.endRun).toHaveBeenCalledWith(false);
      expect(service.saveLinkedView).toHaveBeenCalled();

    });
  });

  describe('getTemporaryLinksForDrawing', () => {
    it('should return the links associated with a particular drawing', () => {     
      const service = TestBed.inject(LinkedViewService);      
      spyOn(service,"setCurrentStep");
      service.temporaryLinks = <any>[
        {linkedViewAnnotationGroup: {id: "1234", drawingId: "draw_1"}, viewPort:{a: 123}}, 
        {linkedViewAnnotationGroup: {id: "78910", drawingId: "draw_2"}, viewPort:{a: 567}}, 
      ]
    
      const tempraryLinks = service.getTemporaryLinksForDrawing("draw_2");

      expect(tempraryLinks).toEqual(<any>[{id: "78910", drawingId: "draw_2"}]);
    });
  });

  describe('resetTemporaryLinkedViews', () => {
    it('should set temporaryLinks to an empty list, should set linkedView tool to not be paused., should set the current step to notStarted', () => {     
      const service = TestBed.inject(LinkedViewService);       
      service.temporaryLinks = <any>[{id: "1234", drawingId: "draw_1"}, {id: "78910", drawingId: "draw_2"}]   
      const canvasManager = TestBed.inject(CanvasManager);
      spyOn(canvasManager, "resumeActiveTool"); 
      service.currentStep = LinkedViewStep.firstLinkAdded;
      
      service.resetTemporaryLinkedViews();

      expect(service.currentStep).toEqual(LinkedViewStep.notStarted);
      expect(canvasManager.resumeActiveTool).toHaveBeenCalled()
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

    it('should set current step to notStarted if current step is secondLinkAdded', () => {     
      const service = TestBed.inject(LinkedViewService);     
      service.currentStep = LinkedViewStep.secondLinkAdded;
      
      service.setCurrentStep();

      expect(service.currentStep).toEqual(LinkedViewStep.notStarted);
    });
  });

  describe('isLinkingInProgress', () => {
    it('should return true if the current step is firstLinkAdded', () => {     
      const service = TestBed.inject(LinkedViewService);     
      service.currentStep = LinkedViewStep.firstLinkAdded;
      
      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(true);
    });

    it('should return false if the current step is secondLinkAdded', () => {     
      const service = TestBed.inject(LinkedViewService);     
      service.currentStep = LinkedViewStep.secondLinkAdded;
      
      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(false);
    });

    
    it('should return false if the current step is notStarted', () => {     
      const service = TestBed.inject(LinkedViewService);     
      service.currentStep = LinkedViewStep.notStarted;
      
      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(false);
    });

    it('should return false if the current step is null', () => {     
      const service = TestBed.inject(LinkedViewService);     
      service.currentStep = null;
      
      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(false);
    });
  });

  describe('saveLinkedView', () => {
    it('should save the 2 temporary links', () => {     
      const service = TestBed.inject(LinkedViewService);      
      spyOn(stateService,"createLinkedView");
      service.temporaryLinks =  service.temporaryLinks = <any>[
        { linkedViewAnnotationGroup: {id: "1234", drawingId: "draw_1", estimateId: "est_1", annotations: [{top: 189, left: -456}]}, viewport:{a: 123}}, 
        { linkedViewAnnotationGroup: {id: "78910", drawingId: "draw_2",estimateId: "est_2", annotations: [{top: -176, left: 432}]}, viewport:{a: 567}}
      ];
      
      service.saveLinkedView();

      expect(stateService.createLinkedView).toHaveBeenCalledWith(
        jasmine.objectContaining({viewport: {a: 123}, drawingId: "draw_1", estimateJobId: "est_1", top: 189,left: -456 }),
        jasmine.objectContaining({viewport: {a: 567}, drawingId: "draw_2", estimateJobId: "est_2", top: -176,left: 432 })
      );
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from any observables', () => {     
      const service = TestBed.inject(LinkedViewService);      
      spyOn(service.unsubscribe,"next");
      
      service.ngOnDestroy();

      expect(service.unsubscribe.next).toHaveBeenCalledTimes(1);
    });
  });
});
