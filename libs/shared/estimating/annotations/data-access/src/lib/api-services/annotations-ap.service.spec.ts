import { TestBed } from '@angular/core/testing';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AnnotationsFacade } from '../+state/annotations.facade';
import { AnnotationsApiService } from './annotations-api.service';

describe('AnnotationsApiService', () => {
  let annotationsFacade: AnnotationsFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
        annotationQtyOrLinkChanged$: of({ changedAnnotationGroupIds: [] }),
    });

    TestBed.configureTestingModule({
      providers: [AnnotationsApiService, { provide: AnnotationsFacade, useValue: annotationsFacade }],
    });
  });

  describe('annotationQtyOrLinkChanged$', () => {
    it('should be annotationQtyOrLinkChanged$ from AutocountFacade', () => {
      const api = TestBed.inject(AnnotationsApiService);
      expect(api.annotationQtyOrLinkChanged$).toBe(annotationsFacade.annotationQtyOrLinkChanged$);
    });
  });
});