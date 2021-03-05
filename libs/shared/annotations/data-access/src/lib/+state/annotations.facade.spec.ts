import { TestBed } from '@angular/core/testing';
import { AnnotationGroup} from '@hcworkspace/shared/annotations/data-access';
import { AnnotationsFacade } from './annotations.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { annotationsQuery } from './annotations.selectors';
import * as annotationsActions from './annotations.actions';

describe('AnnotationsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AnnotationsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AnnotationsFacade);
    expect(subject).toBeTruthy();
  });

  describe('annotationsTemplate$', () => {
    it('should return the annotations template', () => {
        const annotationTemplate = {
            "type":"triangle",
            "version":1,
            "originX":"center",
            "originY":"center",
            "left":-240.67,
            "top":-115.68,
            "width":20,
            "height":20,
            "fill":"#A51D25"
          };
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getAnnotationsTemplate) {
          return of(annotationTemplate);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.annotationsTemplate$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(annotationTemplate);
    });
  });

  describe('loadAnnotationsTemplate', () => {
    it('should dispatch an action to load the annotation templates', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.loadAnnotationsTemplate();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.loadAnnotationsTemplate());
    });
  });

  it('should dispatch saveAnnotationsSuccess on persistAnnotation', () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = TestBed.inject(AnnotationsFacade);
    subject.persistAnnotation(<AnnotationGroup> {});
    expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveAnnotationGroupSuccess(<AnnotationGroup> {}));
  })
});
