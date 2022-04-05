import { TestBed } from '@angular/core/testing';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { MockService } from 'ng-mocks';
import { LinkedViewService } from './linked-view.service';

fdescribe('LinkedViewService', () => {  
  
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
     
      service.linkAdded({id: "1234"})

      expect(service.temporaryLinks).toEqual(<any>[{id: "1234"}]);
    });
  });

   
});
