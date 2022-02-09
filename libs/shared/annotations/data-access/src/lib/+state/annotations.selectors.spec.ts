import { AnnotationGroup, Annotation } from '@hcworkspace/shared/annotations/model';
import { annotationsQuery } from './annotations.selectors';
import { CanvasCommand, COMMAND } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';

describe('Annotations Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = {
      annotations: {
        isAnnotationGroupError: true,
        isAnnotationGroupUpdated: true,
        isAnnotationGroupDeleted: true,
        isCanvasRefreshEnabled: true,
        activeCommand: <any>{},
        isAnnotationScaleUpdated: false
      }
    };
  });

  describe('Annotation Selectors', () => {
    it("getIsAnnotationGroupUpdatedSuccess() should return isAnnotationGroupUpdated value", () => {
      const result = annotationsQuery.getIsAnnotationGroupUpdated(storeState);
      expect(result).toBe(true);
    });

    it("getIsAnnotationGroupDeletedSuccess() should return isAnnotationGroupDeleted value", () => {
      const result = annotationsQuery.getIsAnnotationGroupDeleted(storeState);
      expect(result).toBe(true);
    });

    it("getIsAnnotationGroupError() should return the isAnnotationGroupError value", () => {
      const result = annotationsQuery.getIsAnnotationGroupError(storeState);
      expect(result).toBe(true);
    });

    describe('getCurrentLineItemQuantity', () => {
      it('should return undefined if currentAnnotation is null', () => {
        storeState = {
          annotations: {
            ...storeState.annotations,
            currentAnnotation: null,
          },
        };
        const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
        expect(result).toBeUndefined();
      });

      describe('if currentAnnotation is linked to an estimate line item', () => {
        it('should return the quantity for the current count based item', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                estimateLineItemId: 'takeoff-id',
                measureType: 'count',
                annotations: [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }],
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toEqual(2);
        });

        it('should return the quantity for the current length based item only if counted is true', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                estimateLineItemId: 'takeoff-id',
                measureType: 'length',
                annotations: [
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'line', length: 10, counted: null },
                  <Annotation>{ type: 'line', length: 100, counted: false },
                  <Annotation>{ type: 'line', length: 1000, counted: true },
                  <Annotation>{ type: 'line', length: 10000, counted: undefined },
                  <Annotation>{ type: 'line', length: 100000 },
                ],
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toEqual(1001);
        });

        it('should return undefined if currentAnnotation.annotations is not defined', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: {
                estimateLineItemId: 'takeoff-id',
                measureType: 'length',
                annotations: undefined
              }
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);

          expect(result).toBeUndefined();
        });

        it('should return the quantity for the current count based item', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                estimateLineItemId: 'takeoff-id',
                measureType: 'count',
                annotations: [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }],
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toEqual(2);
        });
      });

      describe('if currentAnnotation is NOT linked to an estimate line item', () => {
        it('should return undefined if measureType is length and annotations is null', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                measureType: 'length',
                annotations: null,
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toBeUndefined();
        });

        it('should return undefined even for length based item', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                measureType: 'length',
                annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toEqual(undefined);
        });
      });

      describe('if currentAnnotation is length based with adder values', () => {
        it('should add any adder values to the length', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                estimateLineItemId: 'takeoff-id',
                measureType: 'length',
                annotations: [
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', adder: 1000, counted: true },
                  <Annotation>{ type: 'line', length: 1, counted: true },
                ],
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toEqual(1002);
        });

        it('should not add any length for circles without adder values', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                estimateLineItemId: 'takeoff-id',
                measureType: 'length',
                annotations: [
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', counted: true },
                  <Annotation>{ type: 'line', length: 1, counted: true },
                ],
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toEqual(2);
        });
      });

      describe('if currentAnnotation is length based with elevation values', () => {
        it('should determine changes in elevations between circles and add those values to the length', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                estimateLineItemId: 'takeoff-id',
                measureType: 'length',
                annotations: [
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', elevation: 4.2 }, // 4.2
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', elevation: 10.2 }, // 6
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', elevation: -1 }, // 11.2
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', elevation: -1 }, // no change
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', elevation: 0 }, // 1
                  <Annotation>{ type: 'line', length: 1, counted: true },
                ],
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toEqual(28.4);
        });

        it('should not add any length for circles without elevation values', () => {
          storeState = {
            annotations: {
              ...storeState.annotations,
              currentAnnotation: <AnnotationGroup>{
                estimateLineItemId: 'takeoff-id',
                measureType: 'length',
                annotations: [
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', length: 42, elevation: undefined },
                  <Annotation>{ type: 'line', length: 1, counted: true },
                  <Annotation>{ type: 'circle', length: 43 },
                ],
              },
            },
          };
          const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
          expect(result).toEqual(2);
        });
      });
    });

    it('should return the current annotation', () => {
      const mockCurrentAnnotation = <AnnotationGroup>{
        measureType: 'length',
        annotations: [
          <Annotation>{ type: 'line', length: 25 },
          <Annotation>{ type: 'line', length: 75 }
        ]
      };

      storeState = {
        annotations: {
          ...storeState.annotations,
          currentAnnotation: mockCurrentAnnotation
        }
      };

      const result = annotationsQuery.getCurrentAnnotationGroup(storeState);
      expect(result).toEqual(mockCurrentAnnotation)
    });

    it('should return all annotationGroups', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          annotationGroups: <AnnotationGroup[]>[{
            annotations: [
              <Annotation>{ type: 'line', length: 25 },
              <Annotation>{ type: 'line', length: 75 }
            ]
          }]
        }
      }

      const result = annotationsQuery.getAnnotationGroups(storeState);

      expect(result).toBe(storeState.annotations.annotationGroups)
      expect(result.length).toEqual(1);
    });
  });

  it("getIsCanvasRefreshEnabled() should return isCanvasRefreshEnabled value", () => {
    const result = annotationsQuery.getIsCanvasRefreshEnabled(storeState);
    expect(result).toBe(true);
  });

  it('getActiveCanvasCommand() should return activeCommand', () => {
    const updatedState = storeState;
    const activeCommand = <CanvasCommand>{
      command: COMMAND.cancelRun
    };
    updatedState.annotations.activeCommand = activeCommand;
    const results = annotationsQuery.getActiveCanvasCommand(updatedState);
    expect(results).toBe(activeCommand);
  });

  it('getIsActiveTakeoff() should return true if the activeCommand is add takeoff', () => {
    const updatedState = storeState;
    updatedState.annotations.activeCommand = <CanvasCommand>{ command: COMMAND.changeTool, name: 'command: add takeoff' };
    const result = annotationsQuery.getIsTakeoffActive(updatedState);
    expect(result).toBe(true);
  });

  it('getIsActiveTakeoff() should return false if the activeCommand is not add takeoff', () => {
    const updatedState = storeState;
    updatedState.annotations.activeCommand = <CanvasCommand>{ command: COMMAND.changeTool, name: 'command: NOT ADD TAKEOFF' };
    const result = annotationsQuery.getIsTakeoffActive(updatedState);
    expect(result).toBe(false);
  });

  it('getIsActiveTakeoff() should return false if the activeCommand is not set', () => {
    const updatedState = storeState;
    updatedState.annotations.activeCommand = null
    const result = annotationsQuery.getIsTakeoffActive(updatedState);
    expect(result).toBe(false);
  });

  it('getIsAnnotationScaleUpdated() should return false if the isAnnotationScaleUpdated is false', () => {
    const updatedState = storeState;
    updatedState.isAnnotationScaleUpdated = false;
    const result = annotationsQuery.getIsAnnotationScaleUpdated(updatedState);
    expect(result).toBe(false);
  });

  describe('Selected Annotations', () => {
    it('should return selected annotation type', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ type: 'line', length: 25, groupType: 'rect' },
              <Annotation>{ type: 'line', length: 75, groupType: 'rect' }
            ]
          }, {
            id: 'id-2',
            annotations: [
              <Annotation>{ type: 'line', length: 25, groupType: 'circle' },
              <Annotation>{ type: 'line', length: 75, groupType: 'circle' }
            ]
          }]
        }
      }

      const result = annotationsQuery.getAnnotationType(storeState);
      expect(result).toEqual('circle');
    });

    it('should return null when no groupType available', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-2',
            annotations: [
              <Annotation>{ type: 'line', length: 25 },
              <Annotation>{ type: 'line', length: 75 }
            ]
          }]
        }
      }

      const result = annotationsQuery.getAnnotationType(storeState);

      expect(result).toBeUndefined();
    });

    it('should return null when no annotations available', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: undefined
        }
      }

      const result = annotationsQuery.getAnnotationType(storeState);

      expect(result).toBeUndefined();
    });

  });

  describe('getAnnotationLength', () => {
    it('should return selected annotation length', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15, groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine, counted: true }
            ]
          }, {
            id: 'id-2',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true }
            ]
          }]
        }
      }

      const result = annotationsQuery.getAnnotationLength(storeState);
      expect(result).toEqual(25);
    })

    it('should return null when no groupType available', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10 },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15 }
            ]
          }, {
            id: 'id-2',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15 }
            ]
          }]
        }
      }

      const result = annotationsQuery.getAnnotationLength(storeState);
      expect(result).toBeUndefined();
    })

    it('should return null when no annotations available for  getAnnotationLength', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: undefined
        }
      }

      const result = annotationsQuery.getAnnotationLength(storeState);
      expect(result).toBeUndefined();
    });

    describe('multi page run', () => {

      it('should return selected annotation length', () => {
        storeState = {
          annotations: {
            ...storeState.annotations,
            selectedAnnotationGroupId: 'id-2',
            annotationGroups: <AnnotationGroup[]>[{
              id: 'id-1',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true },
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15, groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine, counted: true }
              ]
            }, {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true },
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true }
              ]
            }],
            multiPageRunProperties: {
              multiPageId: 'test-multi-page-id-2',
              totalLength: 20
            }
          }
        }
  
        const result = annotationsQuery.getAnnotationLength(storeState);
        expect(result).toEqual(20);
      })

      it('should return null when selected annotation length not computed', () => {
        storeState = {
          annotations: {
            ...storeState.annotations,
            selectedAnnotationGroupId: 'id-2',
            annotationGroups: <AnnotationGroup[]>[{
              id: 'id-1',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true },
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15, groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine, counted: true }
              ]
            }, {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true },
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true }
              ]
            }],
            multiPageRunProperties: {
              multiPageId: 'test-multi-page-id-1',
              totalLength: 20
            }
          }
        }
  
        const result = annotationsQuery.getAnnotationLength(storeState);
        expect(result).toBeNull();
      })
      
      it('should return null when selected annotation length not available', () => {
        storeState = {
          annotations: {
            ...storeState.annotations,
            selectedAnnotationGroupId: 'id-2',
            annotationGroups: <AnnotationGroup[]>[{
              id: 'id-1',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true },
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15, groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine, counted: true }
              ]
            }, {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 10, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true },
                <Annotation>{ type: AnnotationsConstants.TYPE.line, length: 15, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true }
              ]
            }],
            multiPageRunProperties: null
          }
        }
  
        const result = annotationsQuery.getAnnotationLength(storeState);
        expect(result).toBeNull();
      })
  
    });
  });

  it('should return annotationDetails', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: <AnnotationGroup[]>[{
          id: '123',
          user: { id: 'id', name: 'test' }
        }]
      }
    }

    const result = annotationsQuery.getSelectedAnnotationGroup(storeState);
    expect(result.user).toEqual(storeState.annotations.annotationGroups[0].user);

  });

  it('should return null when no annotationDetails', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: null
      }
    }
    const result = annotationsQuery.getSelectedAnnotationGroup(storeState);
    expect(result).toBeUndefined();
  });


  it('should return the selected annotation style id', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: <AnnotationGroup[]>[{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: [{ id: '1', styleId: 'style1' }],
        }]
      }
    }

    const result = annotationsQuery.getSelectedAnnotationStyleId(storeState);
    expect(result).toEqual(storeState.annotations.annotationGroups[0].annotations[0].styleId);
  })

  it('should return undefined if annotation id is null', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: null,
        annotationGroups: <AnnotationGroup[]>[{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: []
        }]
      }
    }

    const result = annotationsQuery.getSelectedAnnotationStyleId(storeState);
    expect(result).toEqual(undefined);
  });

  describe('getAnnotationCount', () => {
    it('should return selected annotation count', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup }
            ]
          }, {
            id: 'id-2',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.searchResults }
            ]
          }]
        }
      }

      const result = annotationsQuery.getAnnotationCount(storeState);
      expect(result).toEqual({ counted: 3, totalCount: 3 });
    });

    it('should add an extra point to the count for each elevation change', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, elevation: 0, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, counted: true, elevation: 0, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, elevation: 15, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, counted: true, elevation: 15, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: null, elevation: 5, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, counted: true, elevation: 5, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: null, elevation: 5, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, counted: true, elevation: 5, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, elevation: 5, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
            ]
          }, {
            id: 'id-2',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
            ]
          }]
        }
      }

      const result = annotationsQuery.getAnnotationCount(storeState);
      expect(result).toEqual({ counted: 4, totalCount: 7 });

    });

    it('should return null when no groupType available', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true }
            ]
          }, {
            id: 'id-2',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true }
            ]
          }]
        }
      }

      const result = annotationsQuery.getAnnotationCount(storeState);
      expect(result).toBeUndefined();
    });

    it('should return null when no annotations available for  getAnnotationCount', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: undefined
        }
      }

      const result = annotationsQuery.getAnnotationCount(storeState);
      expect(result).toBeUndefined();
    });

    describe('multi page run', () => {
      it('should return selected annotation count', () => {
        storeState = {
          annotations: {
            ...storeState.annotations,
            selectedAnnotationGroupId: 'id-2',
            annotationGroups: <AnnotationGroup[]>[{
              id: 'id-1',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup }
              ]
            }, {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.searchResults }
              ]
            }],
            multiPageRunProperties: {
              multiPageId: 'test-multi-page-id-2',
              countDetail: {
                counted: 10,
                totalCount: 11
              }
            }
          }
        }
  
        const result = annotationsQuery.getAnnotationCount(storeState);
        expect(result).toEqual({ counted: 10, totalCount: 11 });
      });

      it('should return null selected annotation count is not available', () => {
        storeState = {
          annotations: {
            ...storeState.annotations,
            selectedAnnotationGroupId: 'id-2',
            annotationGroups: <AnnotationGroup[]>[{
              id: 'id-1',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup }
              ]
            }, {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.searchResults }
              ]
            }],
            multiPageRunProperties: null
          }
        }
  
        const result = annotationsQuery.getAnnotationCount(storeState);
        expect(result).toEqual({ counted: null, totalCount: null });
      });

    });
  });

  describe('getSelectedAnnotationSegmentsCount', () => {
    it('should return selected annotation segmentcount', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
            ]
          }, {
            id: 'id-2',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
              <Annotation>{ type: AnnotationsConstants.TYPE.line, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
            ]
          }]
        }
      }

      const result = annotationsQuery.getSelectedAnnotationSegmentsCount(storeState);
      expect(result).toEqual({ countedSegments: 1, totalCount: 1 });

    });

    it('should return undefined when no groupType available', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true }
            ]
          }, {
            id: 'id-2',
            annotations: [
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true },
              <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true }
            ]
          }]
        }
      }

      const result = annotationsQuery.getSelectedAnnotationSegmentsCount(storeState);
      expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
    });

    it('should return undefined when no annotations available for  getSelectedAnnotationSegmentsCount', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: undefined
        }
      }

      const result = annotationsQuery.getSelectedAnnotationSegmentsCount(storeState);
      expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
    });

    describe('multi page run', () => { 
      it('should return selected annotation segmentcount from multirunproperties', () => {
        storeState = {
          annotations: {
            ...storeState.annotations,
            selectedAnnotationGroupId: 'id-2',
            annotationGroups: <AnnotationGroup[]>[{
              id: 'id-1',            
              multiPageId: 'test-multi-page-id-1',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
              ]
            }, {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
              ]
            }],
            multiPageRunProperties: {
              multiPageId: 'test-multi-page-id-2',
              segmentDetail: {
                counted: 10,
                totalCount: 15
              }
            }
          }
        }
  
        const result = annotationsQuery.getSelectedAnnotationSegmentsCount(storeState);
        expect(result).toEqual({ countedSegments: 10, totalCount: 15 });
      });
  
      
      it('should return selected annotation segmentcount from multirunproperties', () => {
        storeState = {
          annotations: {
            ...storeState.annotations,
            selectedAnnotationGroupId: 'id-2',
            annotationGroups: <AnnotationGroup[]>[{
              id: 'id-1',            
              multiPageId: 'test-multi-page-id-1',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
              ]
            }, {
              id: 'id-2',
              multiPageId: 'test-multi-page-id-2',
              annotations: [
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
                <Annotation>{ type: AnnotationsConstants.TYPE.circle, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
              ]
            }],
            multiPageRunProperties: null
          }
        }
  
        const result = annotationsQuery.getSelectedAnnotationSegmentsCount(storeState);
        expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
      });
    });

  });

  it('should return the selected annotation layer id', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: <AnnotationGroup[]>[{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: [{ id: '1', layerId: 'layer-id' }],
        }]
      }
    }

    const result = annotationsQuery.getSelectedAnnotationLayerId(storeState);
    expect(result).toEqual(storeState.annotations.annotationGroups[0].annotations[0].layerId);
  })

  it('should return the empty string if annotation layer id is null', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: '123',
        annotationGroups: <AnnotationGroup[]>[{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: []
        }]
      }
    }

    const result = annotationsQuery.getSelectedAnnotationLayerId(storeState);
    expect(result).toEqual('');
  });

  it('should return the empty string annotation layer id when no selected annotation', () => {
    storeState = {
      annotations: {
        ...storeState.annotations,
        selectedAnnotationGroupId: null,
        annotationGroups: <AnnotationGroup[]>[{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: []
        }]
      }
    }

    const result = annotationsQuery.getSelectedAnnotationLayerId(storeState);
    expect(result).toEqual('');
  })

  describe('getCountedValueByAnnotationId', () => {
    it('should return true if selected annotation counted value is true', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-1',
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-1',
            annotations: [
              <Annotation>{ id: 'test-1', type: AnnotationsConstants.GROUP_TYPE.connectedLine, counted: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine }
            ]
          }]
        }
      }

      const result = annotationsQuery.getCountedValueByAnnotationId(storeState);
      expect(result).toBeTruthy();

    });

    it('should return false if selected annotation counted value is false', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          selectedAnnotationIds: ['id-1'],
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-2',
            annotations: [
              <Annotation>{ id: 'id-1', type: AnnotationsConstants.GROUP_TYPE.pointGroup, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup }
            ]
          }]
        }
      }

      const result = annotationsQuery.getCountedValueByAnnotationId(storeState);
      expect(result).toBeFalsy();
    });

    it('should return undefined when no annotations available for getCountedValueByAnnotationId', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          annotationGroups: undefined
        }
      }

      const result = annotationsQuery.getCountedValueByAnnotationId(storeState);
      expect(result).toBeUndefined();
    });

    it('should return false when annotations do not have counted property', () => {
      storeState = {
        annotations: {
          ...storeState.annotations,
          selectedAnnotationGroupId: 'id-2',
          selectedAnnotationIds: ['id-1'],
          annotationGroups: <AnnotationGroup[]>[{
            id: 'id-2',
            annotations: [
              <Annotation>{ id: 'id', type: AnnotationsConstants.GROUP_TYPE.pointGroup, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup }
            ]
          }]
        }
      }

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
              annotations: undefined
            },
          ],

          selectedAnnotationIds: undefined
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
      }
    }

    const result = annotationsQuery.getSelectedAnnotationIds(storeState);
    expect(result).toEqual(['123', '456']);
  })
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
  })
});
