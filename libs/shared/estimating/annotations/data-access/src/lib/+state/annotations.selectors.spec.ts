import { AnnotationGroup, Annotation, MultiPageRunProperties } from '@hcworkspace/shared/estimating/annotations/model';
import { annotationsQuery } from './annotations.selectors';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { AnnotationsState } from './annotations.reducer';
import { CanvasCommand, COMMAND } from '@hcworkspace/shared/canvas-framework/model';

describe('Annotations Selectors', () => {
  let storeState: { annotations: AnnotationsState };
  beforeEach(() => {
    storeState = {
      annotations: {
        isAnnotationGroupError: true,
        isAnnotationGroupUpdated: true,
        isAnnotationGroupDeleted: true,
        activeCommand: <any>{},
        isAnnotationScaleUpdated: false,
        annotationsSaved: {
          annotationGroupIds: [],
          correlationId: '',
        },
        multiPageRunProperties: null,
        isMultiPageRunPropertiesLoading: false,
        isCloneAndUnlinkAnnotationsComplete: true,
        isCloneAndUnlinkAnnotationsError: false,
        showRenameCurrentDrawingForm: true,
        isDetailsPanelPinned: true,
        showAnnotationDetailsPanel: true,
        isEstimatingFilteringEnabled: false,
        isMeasurementReportInProgress: false,
      } as AnnotationsState,
    };
  });

  describe('Annotation Selectors', () => {
    it('getAnnotationsSaved should return annotationsSaved', () => {
      const annotationsSaved = {
        annotationGroupIds: ['group1-id', 'group2-id'],
        correlationId: 'correlation-id',
      };
      storeState.annotations.annotationsSaved = annotationsSaved;
      const result = annotationsQuery.getAnnotationsSaved(storeState);
      expect(result).toBe(annotationsSaved);
    });

    it('getIsAnnotationGroupUpdatedSuccess() should return isAnnotationGroupUpdated value', () => {
      const result = annotationsQuery.getIsAnnotationGroupUpdated(storeState);
      expect(result).toBe(true);
    });

    it('getIsAnnotationGroupDeletedSuccess() should return isAnnotationGroupDeleted value', () => {
      const result = annotationsQuery.getIsAnnotationGroupDeleted(storeState);
      expect(result).toBe(true);
    });

    it('getDrawingCompareMatrix() should return current drawing compare matrix value', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          currentDrawingCompareMatrix: { a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 },
        },
      };
      const result = annotationsQuery.getDrawingCompareMatrix(storeState);
      expect(result).toEqual({ a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 });
    });

    it('getIsAnnotationGroupError() should return the isAnnotationGroupError value', () => {
      const result = annotationsQuery.getIsAnnotationGroupError(storeState);
      expect(result).toBe(true);
    });

    it('should return the current annotation', () => {
      const mockCurrentAnnotation = <AnnotationGroup>{
        measureType: 'length',
        annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          currentAnnotation: mockCurrentAnnotation,
        },
      };

      const result = annotationsQuery.getCurrentAnnotationGroup(storeState);
      expect(result).toEqual(mockCurrentAnnotation);
    });

    it('should return all annotationGroups', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          annotationGroups: <AnnotationGroup[]>[
            {
              annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
            },
          ],
        },
      };

      const result = annotationsQuery.getAnnotationGroups(storeState);

      expect(result).toBe(storeState.annotations.annotationGroups);
      expect(result.length).toEqual(1);
    });

    it('getIsCloneAndUnlinkAnnotationsComplete() should return isCloneAndUnlinkAnnotationsComplete value', () => {
      const result = annotationsQuery.getIsCloneAndUnlinkAnnotationsComplete(storeState);
      expect(result).toBe(true);
    });

    it('getIsCloneAndUnlinkAnnotationsError() should return isCloneAndUnlinkAnnotationsError value', () => {
      const result = annotationsQuery.getIsCloneAndUnlinkAnnotationsError(storeState);
      expect(result).toBe(false);
    });

    it('getShowRenameCurrentDrawingForm() should return showRenameCurrentDrawingForm value', () => {
      const result = annotationsQuery.getShowRenameCurrentDrawingForm(storeState);
      expect(result).toBe(true);
    });

    it('getIsAnnotationDetailsPanelPinned() should return isAnnotationDetailsPanelPinned value', () => {
      const result = annotationsQuery.getIsAnnotationDetailsPanelPinned(storeState);
      expect(result).toBe(true);
    });

    it('getShowAnnotationDetailsPanel() should return showAnnotationDetailsPanel value', () => {
      const result = annotationsQuery.getShowAnnotationDetailsPanel(storeState);
      expect(result).toBe(true);
    });

    it('getIsEstimatingFilteringEnabled () should return isEstimationFilteringToggled value', () => {
      const result = annotationsQuery.getIsEstimatingFilteringEnabled(storeState);
      expect(result).toBe(false);
    });

    it('getIsMeasurementReportInProgress () should return isMeasurementReportInProgress value', () => {
      const result = annotationsQuery.getIsMeasurementReportInProgress(storeState);
      expect(result).toBe(false);
    });
  });

  it('getActiveCanvasCommand() should return activeCommand', () => {
    const updatedState = storeState;
    const activeCommand = <CanvasCommand>{
      command: COMMAND.cancelRun,
    };
    updatedState.annotations.activeCommand = activeCommand;
    const results = annotationsQuery.getActiveCanvasCommand(updatedState);
    expect(results).toBe(activeCommand);
  });

  it('getIsActiveTakeoff() should return true if the activeCommand is add takeoff', () => {
    const updatedState = storeState;
    updatedState.annotations.activeCommand = <CanvasCommand>{
      command: COMMAND.changeTool,
      name: 'command: add takeoff',
    };
    const result = annotationsQuery.getIsTakeoffActive(updatedState);
    expect(result).toBe(true);
  });

  it('getIsActiveTakeoff() should return false if the activeCommand is not add takeoff', () => {
    const updatedState = storeState;
    updatedState.annotations.activeCommand = <CanvasCommand>{
      command: COMMAND.changeTool,
      name: 'command: NOT ADD TAKEOFF',
    };
    const result = annotationsQuery.getIsTakeoffActive(updatedState);
    expect(result).toBe(false);
  });

  it('getIsActiveTakeoff() should return false if the activeCommand is not set', () => {
    const updatedState = storeState;
    updatedState.annotations.activeCommand = null;
    const result = annotationsQuery.getIsTakeoffActive(updatedState);
    expect(result).toBe(false);
  });

  it('getIsAnnotationScaleUpdated() should return false if the isAnnotationScaleUpdated is false', () => {
    const updatedState = storeState;
    updatedState.annotations.isAnnotationScaleUpdated = false;
    const result = annotationsQuery.getIsAnnotationScaleUpdated(updatedState);
    expect(result).toBe(false);
  });

  describe('Selected Annotations', () => {
    it('should return selected annotation type', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{ type: 'line', length: 25, groupType: 'rect' },
                <Annotation>{ type: 'line', length: 75, groupType: 'rect' },
              ],
            },
            {
              id: 'id-2',
              annotations: [
                <Annotation>{ type: 'line', length: 25, groupType: 'circle' },
                <Annotation>{ type: 'line', length: 75, groupType: 'circle' },
              ],
            },
          ],
        },
      };

      const result = annotationsQuery.getAnnotationGroupType(storeState);
      expect(result).toEqual('circle');
    });

    it('should return null when no groupType available', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-2',
              annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
            },
          ],
        },
      };

      const result = annotationsQuery.getAnnotationGroupType(storeState);

      expect(result).toBeUndefined();
    });

    it('should return null when no annotations available', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: undefined,
        },
      };

      const result = annotationsQuery.getAnnotationGroupType(storeState);

      expect(result).toBeUndefined();
    });
  });

  it('should return annotationDetails', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: <AnnotationGroup[]>[
          {
            id: '123',
            user: { id: 'id', name: 'test' },
          },
        ],
      },
    };

    const result = annotationsQuery.getSelectedAnnotationGroup(storeState);
    expect(result.user).toEqual(storeState.annotations.annotationGroups[0].user);
  });

  it('should return null when no annotationDetails', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: null,
      },
    };
    const result = annotationsQuery.getSelectedAnnotationGroup(storeState);
    expect(result).toBeUndefined();
  });

  it('should return the selected annotation style id', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: <AnnotationGroup[]>[
          {
            id: '123',
            user: { id: 'id', name: 'test' },
            annotations: [{ id: '1', styleId: 'style1' }],
          },
        ],
      },
    };

    const result = annotationsQuery.getSelectedAnnotationStyleId(storeState);
    expect(result).toEqual(storeState.annotations.annotationGroups[0].annotations[0].styleId);
  });

  it('should return undefined if annotation id is null', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: null,
        annotationGroups: <AnnotationGroup[]>[
          {
            id: '123',
            user: { id: 'id', name: 'test' },
            annotations: [],
          },
        ],
      },
    };

    const result = annotationsQuery.getSelectedAnnotationStyleId(storeState);
    expect(result).toEqual(undefined);
  });

  describe('multi page run', () => {
    it('should return multirunproperties of current annotation group', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: null,
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [],
            },
          ],
          multiPageRunProperties: <MultiPageRunProperties>{
            multiPageId: 'test-multi-page-id-2',
            segmentDetail: {
              counted: 10,
              totalCount: 15,
            },
          },
        },
      };

      const expected = <MultiPageRunProperties>{
        multiPageId: 'test-multi-page-id-2',
        segmentDetail: {
          counted: 10,
          totalCount: 15,
        },
      };

      const result = annotationsQuery.getActiveMultiRunProperties(storeState);
      expect(result).toEqual(expected);
    });

    it('should return true when current annotation group is a multirun annotation', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: '123',
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [],
              multiPageId: 'test-multi-page-id-2',
            },
          ],
        },
      };

      const result = annotationsQuery.getIsMultiPageRunAnnotationSelected(storeState);
      expect(result).toEqual(true);
    });

    it('should return false when current annotation group is not a multirun annotation', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: '123',
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [],
            },
          ],
        },
      };

      const result = annotationsQuery.getIsMultiPageRunAnnotationSelected(storeState);
      expect(result).toEqual(false);
    });

    it('should return false when current annotation group is falsy', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: '456',
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [],
            },
          ],
        },
      };

      const result = annotationsQuery.getIsMultiPageRunAnnotationSelected(storeState);
      expect(result).toEqual(false);
    });

    it('should return selected annotation group and multirunproperties', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              multiPageId: 'test-multi-page-id-1',
            },
            {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
            },
          ],
          multiPageRunProperties: <MultiPageRunProperties>{
            multiPageId: 'test-multi-page-id-2',
            segmentDetail: {
              counted: 10,
              totalCount: 15,
            },
          },
        },
      };

      const expected = <any>{
        group: <any>{
          id: 'id-2',
          multiPageId: 'test-multi-page-id-2',
        },
        properties: <any>{
          multiPageId: 'test-multi-page-id-2',
          segmentDetail: {
            counted: 10,
            totalCount: 15,
          },
        },
      };

      const result = annotationsQuery.getSelectedAnnotationGroupWithProperties(storeState);
      expect(result).toEqual(expected);
    });

    it('should return selected annotation group and null for multirunproperties when no results available', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              multiPageId: 'test-multi-page-id-1',
            },
            {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
            },
          ],
          multiPageRunProperties: <MultiPageRunProperties>{
            multiPageId: 'test-multi-page-id-3',
            segmentDetail: {
              counted: 10,
              totalCount: 15,
            },
          },
        },
      };

      const expected = <any>{
        group: <any>{
          id: 'id-2',
          multiPageId: 'test-multi-page-id-2',
        },
        properties: null,
      };

      const result = annotationsQuery.getSelectedAnnotationGroupWithProperties(storeState);
      expect(result).toEqual(expected);
    });

    it('should return null when no annotation is selected', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: null,
          annotationGroups: null,
          multiPageRunProperties: null,
        },
      };

      const expected = <any>{
        group: undefined,
        properties: null,
      };

      const result = annotationsQuery.getSelectedAnnotationGroupWithProperties(storeState);
      expect(result).toEqual(expected);
    });
  });

  it('should return the selected annotation layer id', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: <AnnotationGroup[]>[
          {
            id: '123',
            user: { id: 'id', name: 'test' },
            annotations: [{ id: '1', layerId: 'layer-id' }],
          },
        ],
      },
    };

    const result = annotationsQuery.getSelectedAnnotationLayerId(storeState);
    expect(result).toEqual(storeState.annotations.annotationGroups[0].annotations[0].layerId);
  });

  it('should return the empty string if annotation layer id is null', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: <AnnotationGroup[]>[
          {
            id: '123',
            user: { id: 'id', name: 'test' },
            annotations: [],
          },
        ],
      },
    };

    const result = annotationsQuery.getSelectedAnnotationLayerId(storeState);
    expect(result).toEqual('');
  });

  it('should return the empty string annotation layer id when no selected annotation', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: null,
        annotationGroups: <AnnotationGroup[]>[
          {
            id: '123',
            user: { id: 'id', name: 'test' },
            annotations: [],
          },
        ],
      },
    };

    const result = annotationsQuery.getSelectedAnnotationLayerId(storeState);
    expect(result).toEqual('');
  });

  describe('getCountedValueByAnnotationId', () => {
    it('should return true if selected annotation counted value is true', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.GROUP_TYPE.connectedLine,
                  counted: true,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      const result = annotationsQuery.getCountedValueByAnnotationId(storeState);
      expect(result).toBeTruthy();
    });

    it('should return false if selected annotation counted value is false', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          selectedAnnotationIds: ['id-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-2',
              annotations: [
                <Annotation>{
                  id: 'id-1',
                  type: AnnotationsConstants.GROUP_TYPE.pointGroup,
                  groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
                },
              ],
            },
          ],
        },
      };

      const result = annotationsQuery.getCountedValueByAnnotationId(storeState);
      expect(result).toBeFalsy();
    });

    it('should return undefined when no annotations available for getCountedValueByAnnotationId', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: undefined,
        },
      };

      const result = annotationsQuery.getCountedValueByAnnotationId(storeState);
      expect(result).toBeUndefined();
    });

    it('should return false when annotations do not have counted property', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          selectedAnnotationIds: ['id-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-2',
              annotations: [
                <Annotation>{
                  id: 'id',
                  type: AnnotationsConstants.GROUP_TYPE.pointGroup,
                  groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
                },
              ],
            },
          ],
        },
      };

      const result = annotationsQuery.getCountedValueByAnnotationId(storeState);
      expect(result).toBeFalsy();
    });
  });

  describe('getSelectedCountAnnotations', () => {
    it('should return selectedAnnotation if it is having selected annotation id when grouptype is connectedLine', () => {
      const connectedLineAnnotation = <Annotation>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.circle,
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [connectedLineAnnotation, circleAnnotation],
            },
          ],
        },
      };

      const result = annotationsQuery.getSelectedCountAnnotations(storeState);
      expect(result).toEqual([connectedLineAnnotation]);
    });
    it('should return selectedAnnotation if it is having selected annotation id when grouptype is pointGroup', () => {
      const pointGroupAnnotation = <Annotation>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.circle,
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [pointGroupAnnotation, circleAnnotation],
            },
          ],
        },
      };
      const result = annotationsQuery.getSelectedCountAnnotations(storeState);
      expect(result).toEqual([pointGroupAnnotation]);
    });
    it('should return selectedAnnotation if it is having selected annotation id when grouptype is searchResults', () => {
      const searchResultsAnnotation = <Annotation>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.searchResults,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.circle,
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [searchResultsAnnotation, circleAnnotation],
            },
          ],
        },
      };
      const result = annotationsQuery.getSelectedCountAnnotations(storeState);
      expect(result).toEqual([searchResultsAnnotation]);
    });
    it('should return null when the selected annotation is not undefined', () => {
      const searchResultsAnnotation = <Annotation>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.line,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.searchResults,
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: [],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [searchResultsAnnotation],
            },
          ],
        },
      };
      const result = annotationsQuery.getSelectedCountAnnotations(storeState);
      expect(result).toEqual(null);
    });
  });
  describe('getSelectedPointText', () => {
    it('should return selectedAnnotation if it is having selected annotationid when grouptype is connectedLine', () => {
      const connectedLineAnnotation = <Annotation>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.circle,
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-2'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [connectedLineAnnotation, circleAnnotation],
            },
          ],
        },
      };

      const result = annotationsQuery.getSelectedCircleAnnotations(storeState);
      expect(result).toEqual([circleAnnotation]);
    });
    it('should return selectedAnnotation if it is having selected annotationid when grouptype is pointGroup', () => {
      const pointGroupAnnotation = <Annotation>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.circle,
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [pointGroupAnnotation, circleAnnotation],
            },
          ],
        },
      };
      const result = annotationsQuery.getSelectedCircleAnnotations(storeState);
      expect(result).toEqual([pointGroupAnnotation]);
    });

    it('should return selectedAnnotation if it is having selected annotationid when grouptype is searchResults', () => {
      const searchResultAnnotation = <Annotation>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.searchResults,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.circle,
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [searchResultAnnotation, circleAnnotation],
            },
          ],
        },
      };
      const result = annotationsQuery.getSelectedCircleAnnotations(storeState);
      expect(result).toEqual([searchResultAnnotation]);
    });

    it('should return empty array when group is other than pointgroup and connectedline , ', () => {
      const annotation = <Annotation>{
        id: 'test-2',
        type: AnnotationsConstants.TYPE.circle,
        pointText: 'text',
        groupType: AnnotationsConstants.GROUP_TYPE.stickyNote,
      };
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: undefined,
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [annotation],
            },
          ],
        },
      };
      const result = annotationsQuery.getSelectedCircleAnnotations(storeState);
      expect(result).toEqual([]);
    });
    it('should return empty array when group undefined , ', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: undefined,
            },
          ],

          selectedAnnotationIds: undefined,
        },
      };
      const result = annotationsQuery.getSelectedCircleAnnotations(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getSelectedConnectedLineCircleAnnotation', () => {
    it('should return selectedAnnotation with adder value if it is having selected annotationId when grouptype is connectedLine and type is circle', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.circle,
                  adder: 12,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      const expectedAnnotationsResult = <any>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.circle,
        adder: 12,
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      };
      const result = annotationsQuery.getSelectedConnectedLineCircleAnnotation(storeState);
      expect(result).toEqual(expectedAnnotationsResult);
    });

    it('should not return selectedAnnotation when the selected annotation group is undefined', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationIds: ['test-1'],
        },
      };
      expect(annotationsQuery.getSelectedConnectedLineCircleAnnotation(storeState)).toEqual(undefined);
    });
  });

  describe('getSelectedAnnotationHasAdderOrElevation', () => {
    it('should return adder if the selected annotation is having adder property', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.circle,
                  adder: 12,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationHasAdderOrElevation(storeState)).toEqual('adder');
    });

    it('should return elevation if the selected annotation is having elevation property', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.circle,
                  elevation: 12,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationHasAdderOrElevation(storeState)).toEqual('elevation');
    });

    it('should return null if the selected annotation is undefined', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-3',
                  type: AnnotationsConstants.TYPE.circle,
                  elevation: 12,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationHasAdderOrElevation(storeState)).toEqual(null);
    });
  });

  it('should return null if the selected annotation is not having any properties', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: 'id-1',
        selectedAnnotationIds: ['test-1'],
        annotationGroups: <AnnotationGroup[]>[
          {
            id: 'id-1',
            annotations: [
              <Annotation>{
                id: 'test-1',
                type: AnnotationsConstants.TYPE.circle,
                groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
              },
            ],
          },
        ],
      },
    };

    expect(annotationsQuery.getSelectedAnnotationHasAdderOrElevation(storeState)).toEqual(null);
  });

  it('should return the selected annotation ids', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationIds: ['123', '456'],
      },
    };

    const result = annotationsQuery.getSelectedAnnotationIds(storeState);
    expect(result).toEqual(['123', '456']);
  });

  describe('getSelectedAnnotationsAdderElevation', () => {
    it('should return adder value if the selected annotation is having adder value', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.circle,
                  adder: 12,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationsAdderElevation(storeState)).toEqual([12]);
    });

    it('should return elevation value if the selected annotation is having elevation value', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.circle,
                  adder: null,
                  elevation: 12,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationsAdderElevation(storeState)).toEqual([12]);
    });

    it('should return [] if the selected annotation is undefined', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: [],

          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.line,
                  adder: null,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationsAdderElevation(storeState)).toEqual([]);
    });

    it('should return [] if no group found that matches selected group id', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.circle,
                  adder: 12,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationsAdderElevation(storeState)).toEqual([]);
    });

    it('should return [] if annotation group is not connectedLine and type is not circle', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: '',
                  adder: null,
                  elevation: 12,
                  groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationsAdderElevation(storeState)).toEqual([]);
    });

    it('should return [] if the selected annotation id or group id is undefined or null', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: null,
          selectedAnnotationIds: [],
          annotationGroups: [],
        },
      };

      expect(annotationsQuery.getSelectedAnnotationsAdderElevation(storeState)).toEqual([]);
    });
  });

  describe('getselectedAnnotationSegmentDetails', () => {
    it('should return details if selected annotation is defined and counted value is true', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.line,
                  counted: true,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      const result = annotationsQuery.getselectedAnnotationSegmentDetails(storeState);
      expect(result.annotation).toBeDefined();
      expect(result.includeInLength).toBeFalsy();
    });

    it('should return true if selected annotation is defined but not line type', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationsConstants.TYPE.circle,
                  counted: true,
                  groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
                },
              ],
            },
          ],
        },
      };

      const result = annotationsQuery.getselectedAnnotationSegmentDetails(storeState);
      expect(result.annotation).toBeUndefined();
      expect(result.includeInLength).toBeTruthy();
    });

    it('should return undefined if selected annotation is undefined', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-2',
              annotations: [],
            },
          ],
        },
      };

      const result = annotationsQuery.getselectedAnnotationSegmentDetails(storeState);
      expect(result).toBeUndefined();
    });
  });
});
