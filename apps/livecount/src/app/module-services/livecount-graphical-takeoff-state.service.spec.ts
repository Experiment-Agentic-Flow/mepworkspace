import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { LiveCountGraphicalTakeoffStateService } from './livecount-graphical-takeoff-state.service';

import { TranslocoTestingModule } from '@ngneat/transloco';

describe('GraphicalTakeoffStateService', () => {
  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  beforeEach(() => {
    
    const annotationsFacade = {
      cancelTakeoff() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        LiveCountGraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LiveCountGraphicalTakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should cancel current takeoff', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'cancelTakeoff');
    const service: LiveCountGraphicalTakeoffStateService = TestBed.inject(LiveCountGraphicalTakeoffStateService);

    service.cancelCurrentTakeoff();

    expect(annotationsFacade.cancelTakeoff).toHaveBeenCalled();
  });
});
