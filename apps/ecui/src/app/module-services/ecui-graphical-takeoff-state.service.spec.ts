import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { EcuiGraphicalTakeoffStateService } from './ecui-graphical-takeoff-state.service';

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
        EcuiGraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EcuiGraphicalTakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should cancel current takeoff', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'cancelTakeoff');
    const service: EcuiGraphicalTakeoffStateService = TestBed.inject(EcuiGraphicalTakeoffStateService);

    service.cancelCurrentTakeoff();

    expect(annotationsFacade.cancelTakeoff).toHaveBeenCalled();
  });
});
