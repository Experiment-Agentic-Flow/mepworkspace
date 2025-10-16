import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { StylesFacade } from '../+state/styles.facade';
import { AnnotationStylesApiService } from './annotation-styles-api.service';

describe('AnnotationStylesApiService', () => {
  let stylesFacade: StylesFacade;

  beforeEach(() => {
    stylesFacade = MockService(StylesFacade, {
      activeStyle: signal(undefined),
      loadJobStyles: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [AnnotationStylesApiService, { provide: StylesFacade, useValue: stylesFacade }],
    });
  });

  describe('activeLayerId', () => {
    it('should provide active layer id from facade', () => {
      const subject = TestBed.inject(AnnotationStylesApiService);
      expect(subject.activeStyle).toBe(stylesFacade.activeStyle);
    });
  });

  describe('loadJobStyles', () => {
    it('should call loadJobStyles on facade', () => {
      const subject = TestBed.inject(AnnotationStylesApiService);
      subject.loadJobStyles('jobId', 'industry' as any);

      expect(stylesFacade.loadJobStyles).toHaveBeenCalledWith('jobId', 'industry' as any);
    });
  });
});
