import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AnnotationsFacade } from '../+state/annotations.facade';
import { AnnotationsApiService } from './annotations-api.service';

describe('AnnotationsApiService', () => {
  let annotationsFacade: AnnotationsFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      annotationQtyOrLinkChanged$: of({ changedAnnotationGroupIds: ['123'] }),
      annotationGroups$: of(<any>[{ id: '123' }, { id: '456' }]),
      currentAdderOrElevationValue$: of(12345),
    });

    TestBed.configureTestingModule({
      providers: [AnnotationsApiService, { provide: AnnotationsFacade, useValue: annotationsFacade }],
    });
  });

  describe('annotationQtyOrLinkChanged$', () => {
    it('should return the annotations groups that are saved and quantities or linked/unlinked changed status', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.annotationQtyOrLinkChanged$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual({ changedAnnotationGroupIds: ['123'] });
    });
  });

  describe('annotationGroups$', () => {
    it('should return the annotations groups for the current drawing', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.annotationGroups$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual([{ id: '123' }, { id: '456' }]);
    });
  });

  describe('currentAdderOrElevationValue$', () => {
    it('should return the current Adder Or Elevation Value', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.currentAdderOrElevationValue$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(12345);
    });
  });

  describe('updateCurrentAdderOrElevationValue', () => {
    it('should update the current Adder Or Elevation Value', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const updateCurrentAdderOrElevationValueSpy = spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');

      api.updateCurrentAdderOrElevationValue(12345);

      expect(updateCurrentAdderOrElevationValueSpy).toHaveBeenCalledWith(12345);
    });
  });

  describe('setOrderAndSaveAnnotationGroups', () => {
    it('should set the order and save the annotation groups', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const setOrderAndSaveAnnotationGroupsSpy = spyOn(annotationsFacade, 'setOrderAndSaveAnnotationGroups');

      api.setOrderAndSaveAnnotationGroups(['123', '456'], 'back');

      expect(setOrderAndSaveAnnotationGroupsSpy).toHaveBeenCalledWith(['123', '456'], 'back');
    });
  });
});
