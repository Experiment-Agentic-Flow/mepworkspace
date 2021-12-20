import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationsFacade } from './annotations.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { annotationsQuery } from './annotations.selectors';
import * as annotationsActions from './annotations.actions';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';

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
        "type": "triangle",
        "version": 1,
        "originX": "center",
        "originY": "center",
        "left": -240.67,
        "top": -115.68,
        "width": 20,
        "height": 20,
        "fill": "#A51D25"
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

  describe('createAnnotationGroup', () => {
    it('should dispatch an action to create the annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.createAnnotationGroup(null);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.createAnnotationGroup(null));
    });

    it('should dispatch an action to create the annotation group with group id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.createAnnotationGroup(<any>{});
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateCurrentAnnotationGroup', () => {
    it('should dispatch an action to update the current annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateCurrentAnnotationGroup(null);

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.updateCurrentAnnotationGroup(null));
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should dispatch an action to update an annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateAnnotationGroup(<any>{ id: "12345" });

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.updateAnnotationGroup(<any>{ id: "12345" }));
    });
  });

  describe('cancelTakeoff', () => {
    it('should dispatch an action to cancel the takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.cancelTakeoff();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.cancelTakeoff());
    });
  });

  describe('resetCurrentTakeoff', () => {
    it('should dispatch an action to reset the takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.resetCurrentTakeoff();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.resetCurrentTakeoff());
    });
  });

  describe('loadAnnotationsForDrawing', () => {
    it('should dispatch an action to load the annotations for a drawing', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.loadAnnotationsForDrawing(null);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.loadDrawingAnnotations(null));
    });
  });

  describe('deleteAnnotationGroupByEstimateLineItemId', () => {
    it('should dispatch an action to delete the annotations for an estimate line item', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.deleteAnnotationGroupByEstimateLineItemId("123456");

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.deleteAnnotationGroupByEstimateLineItemId("123456"));
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should dispatch an action to delete the annotations group by its id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.deleteAnnotationGroupById("123456");

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.deleteAnnotationGroupById("123456"));
    });
  });

  it('should dispatch saveAnnotationsSuccess on persistAnnotation', () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = TestBed.inject(AnnotationsFacade);
    subject.persistAnnotation(<AnnotationGroup>{});
    expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveAnnotationGroupSuccess(<AnnotationGroup>{}));
  });

  describe('saveNonTakeoffAnnotations', () => {
    it('should dispatch an action to save a non-takeoff annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: "test" };

      subject.saveNonTakeoffAnnotations(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveNonTakeoffAnnotations(expected));
    });
  });

  describe('saveAnnotationGroups', () => {
    it('should dispatch an action to save a split annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: "test" };

      subject.saveAnnotationGroups(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveAnnotationGroups(expected));
    });
  });

  describe('toggleCanvasRefresh', () => {
    it('should dispatch an action to change the canvas refresh behavior', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.toggleCanvasRefresh(true);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.toggleCanvasRefresh(true));
    });
  });

  describe('setActiveCanvasCommand', () => {
    it('setActiveCanvasCommand should dispatch a setActiveCanvasCommand action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const command: CanvasCommand = <any>{ id: '1', name: 'test Command' };
      facade.setActiveCanvasCommand(command);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setActiveCanvasCommand(command));
    });
  })

  describe('clearActiveCanvasCommand', () => {
    it('clearActiveCanvasCommand should dispath a clearActiveCanvasCommand action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.clearActiveCanvasCommand();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.clearActiveCanvasCommand());
    })
  })

  describe('updateAnnotationsScale', () => {
    it('updateAnnotationsScale should dispatch a updateAnnotationScale action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;
      const facade = TestBed.inject(AnnotationsFacade);
      facade.updateAnnotationsScale(mockDrawingId, mockMultiplier);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier));
    })
  })


  describe('isAnnotationScaleUpdated$', () => {
    it('should return the true', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getIsAnnotationScaleUpdated) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.isAnnotationScaleUpdated$.subscribe((result) => emits.push(result));
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('annotationType$', () => {
    it('should return current annotation Type', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getAnnotationType) {
          return of('test-type');
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.annotationType$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual('test-type');
    });
  });

  describe('annotationLength$', () => {
    it('should return current annotation length', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getAnnotationLength) {
          return of(25.12);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.annotationLength$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(25.12);
    });
  });

  describe('annotationCount$', () => {
    it('should return current annotation count', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getAnnotationCount) {
          return of({ counted: 2, totalCount: 2 });
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.annotationCount$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual({ counted: 2, totalCount: 2 });
    });
  });

  describe('annotationSegmentsCount$', () => {
    it('should return current annotation segments count', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getSelectedAnnotationSegmentsCount) {
          return of({ countedSegments: 2, totalCount: 2 });
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedAnnotationSegmentsCount$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual({ countedSegments: 2, totalCount: 2 });
    });
  });


  describe('annotationDetails$', () => {
    it('should return current annotation', () => {
      const groupDetail = <AnnotationGroup>{
        id: 'id-2',
        annotations: [
          <Annotation>{ type: 'line', length: 25 },
          <Annotation>{ type: 'line', length: 75 }
        ]
      };
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getSelectedAnnotationGroup) {
          return of(groupDetail);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedAnnotationGroup$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(groupDetail);
    });
  });

  describe('setSelectedAnnotation', () => {
    it('should dispatch a setSelectedAnnotation action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.setSelectedAnnotationGroup('123');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setSelectedAnnotation('123'));
    })
  });

  describe('clearSelectedAnnotation', () => {
    it('clearSelectedAnnotation should dispatch a clearSelectedAnnotation action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.clearSelectedAnnotationGroup();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.clearSelectedAnnotation());
    })
  });

  describe('setSelectedCountAnnotations', () => {
    it('should dispatch a setSelectedCountAnnotations action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const annotation = <any>[{ id: 'test', pointText: 'text' }]
      facade.setSelectedCountAnnotations(annotation);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setSelectedCountAnnotations(annotation));
    })
  });

  describe('clearSelectedCountAnnotations', () => {
    it('clearSelectedCountAnnotations should dispatch a clearSelectedCountAnnotations action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.clearSelectedCountAnnotations();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.clearSelectedCountAnnotations());
    })
  });

  describe('selectedAnnotationStyleChanged', () => {
    it('should dispatch a annotationStyleChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.selectedAnnotationStyleChanged('id-1');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationStyleChanged('id-1'));
    })
  });

  describe('setSelectedAnnotationId', () => {
    it('should dispatch a setSelectedAnnotationId action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.setSelectedAnnotationId('123');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setSelectedAnnotationId('123'));
    })
  });

  describe('clearSelectedAnnotationId', () => {
    it('clearSelectedAnnotationId should dispatch a clearSelectedAnnotationId action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.clearSelectedAnnotationId();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.clearSelectedAnnotationId());
    })
  });

  describe('includeInCount', () => {
    it('includeInCount should dispatch a includeInCount action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.includeInCount(true);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.includeInCount(true));
    })
  });

  describe('selectedAnnotationWorkspaceLabelChanged', () => {
    it('should dispatch a annotationWorkspaceLabelChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const label = 'workspace test';

      facade.selectedAnnotationWorkspaceLabelChanged(label);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationWorkspaceLabelChanged(label));
    });
  });

  describe('selectedAnnotationWorkspaceDetailScaleChanged', () => {
    it('should dispatch a annotationWorkspaceDetailScaleChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const detailScale = { id: '1', name: '1: 100' };

      facade.selectedAnnotationWorkspaceDetailScaleChanged(<any>detailScale);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        annotationsActions.annotationWorkspaceDetailScaleChanged(<any>detailScale)
      );
    });
  });

  describe('selectedAnnotationNoteTextChanged', () => {
    it('should dispatch a annotationNoteTextChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const text = 'test';

      facade.selectedAnnotationNoteTextChanged(text);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationNoteTextChanged(text));
    });
  });

  it('selectedAnnotationLayerId$ should return the layerId of the selected annotation provided by selector from store', () => {
    const expectedLayerId = 'layerId';
    const storeStub = TestBed.inject(Store);
    spyOn(storeStub, 'select').and.callFake((selector) => {
      if (selector === annotationsQuery.getSelectedAnnotationLayerId) {
        return of(expectedLayerId);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(AnnotationsFacade);
    const emits = [];
    subject.selectedAnnotationLayerId$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedLayerId);
  });

  describe('selectedAnnotationLayerChanged', () => {
    it('should dispatch a annotationLayerChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.selectedAnnotationLayerChanged('id-1');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationLayerChanged('id-1'));
    })
  });

  describe('selectedAnnotationAdderElevationChanged', () => {
    it('should dispatch a annotationAdderElevationValueChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const value = 12;

      facade.selectedAnnotationAdderElevationChanged(value);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationAdderElevationValueChanged(value));
    });
  });

  describe('selectedConnectedLineCircleAnnotations$', () => {
    it('should return selected connected line and circle annotations', () => {
      const groupDetail = <AnnotationGroup>{
        id: 'id-1',
        annotations: [
          <Annotation>{ type: 'circle' },
          <Annotation>{ type: 'circle' }
        ]
      };
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getSelectedConnectedLineCircleAnnotations) {
          return of(groupDetail);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedConnectedLineCircleAnnotations$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(groupDetail);
    });
  });

  describe('selectedAnnotationIsAdder$', () => {
    it('should return selected annotations is having adder value', () => {
      const groupDetail = <AnnotationGroup>{
        id: 'id-1',
        annotations: [
          <Annotation>{ type: 'circle', adder: 12 },
          <Annotation>{ type: 'circle', adder: null }
        ]
      };
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getSelectedAnnotationIsAdder) {
          return of(groupDetail);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedAnnotationIsAdder$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(groupDetail);
    });
  });

  describe('selectedAnnotationAdderElevation$', () => {
    it('should return selected annotations adder or elevation value', () => {
      const groupDetail = <AnnotationGroup>{
        id: 'id-1',
        annotations: [
          <Annotation>{ type: 'circle', adder: 12 },
          <Annotation>{ type: 'circle', elevation: 11 }
        ]
      };
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getSelectedAnnotationAdderElevation) {
          return of(groupDetail);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedAnnotationAdderElevation$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(groupDetail);
    });
  });
});
