import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  Legend,
  RunScaleDetectionOption,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import {
  beginConversionError,
  calibratedScaleSaved,
  clearDrawings,
  clearSelectedDrawing,
  clearSelectedDrawingIds,
  convertDrawingError,
  convertDrawingSuccess,
  convertDrawings,
  createDrawingVersion,
  createDrawingVersionError,
  createDrawingVersionSuccess,
  deleteDrawingOverlaySuccess,
  deleteDrawingSuccess,
  deleteDrawingsSuccess,
  drawingsLoaded,
  editDrawingMatrixSuccess,
  editDrawingName,
  editDrawingNameError,
  editDrawingOrder,
  editDrawingOrderError,
  editDrawingRotation,
  editDrawingRotationError,
  editDrawingScale,
  editDrawingScaleError,
  editDrawingStatus,
  editDrawingStatusError,
  editDrawingVersionText,
  editDrawingVersionTextError,
  editMultipleDrawingsScale,
  editMultipleDrawingsScaleError,
  editMultipleDrawingsScaleSuccess,
  effectsInit,
  getDrawingOverlaysError,
  getDrawingOverlaysSuccess,
  getDrawingsWithAnnotations,
  getDrawingsWithAnnotationsSuccess,
  loadDrawings,
  nextDrawingSuccess,
  previousDrawingSuccess,
  realignDrawingOverlay,
  realignDrawingOverlayError,
  realignDrawingOverlaySuccess,
  refreshDrawingsSuccess,
  replaceDrawingOverlaySuccess,
  resetConvertDrawings,
  saveAndSwapDrawingOverlaySuccess,
  saveDocumentToConvert,
  saveDocumentToConvertError,
  saveDrawingOverlaySuccess,
  saveLegend,
  selectDrawing,
  selectDrawingIds,
  selectNextSelectedDrawing,
  selectPreviouslySelectedDrawing,
  setDrawingHasAnnotations,
  setDrawingHasNoAnnotations,
  setDrawingsListFilterText,
  setRenameDrawingContext,
  setScaleDetectionVerified,
  sortDrawings,
  updateDrawingOverlaySuccess,
} from './drawings.actions';
import { DrawingsState, drawingsReducer, getDigitalDrawingIdOrDefault, initialState } from './drawings.reducer';
import exp from 'constants';

describe('Drawings Reducer', () => {
  function createDrawings(id: string, name = '', scale = undefined) {
    return {
      id: id,
      name: name,
      scale: scale,
      scaleId: scale?.id,
    } as Drawing;
  }

  describe('initialState', () => {
    it('activeSort should be defined', () => {
      expect(initialState.activeSort).toBeDefined();
    });
  });

  describe('valid Drawings actions ', () => {
    describe('effectsInit', () => {
      it('should remove the drawing conversion list', () => {
        const state = { convertingList: [{}] } as DrawingsState;
        const result = drawingsReducer(state, effectsInit());

        expect(result.convertingList).toEqual([]);
      });

      it('should reset busy', () => {
        const state = { busy: true } as DrawingsState;
        const result = drawingsReducer(state, effectsInit());

        expect(result.busy).toBe(false);
      });

      it('should set missing properties to initial state, but not ones that already have values', () => {
        const state = {
          // initial active sort would be by name, expecting this not to be applied
          activeSort: { sortBy: 'drawingStatus', sortOrder: 'desc' },
        } as DrawingsState;

        const result = drawingsReducer(state, effectsInit());

        expect(result.activeSort).toBe(state.activeSort);
        expect(result.activeSort).toEqual({ sortBy: 'drawingStatus', sortOrder: 'desc' });
      });
    });

    it('saveDocumentToConvert - should add a drawing flagged as converting to the drawing conversion list', () => {
      const state = { convertingList: [] };
      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'document-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
        runScaleDetectionOption: RunScaleDetectionOption.No,
      };
      const result = drawingsReducer(<any>state, saveDocumentToConvert({ fileName: 'file-name', documentToConvert }));

      expect(result.convertingList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          {
            id: documentToConvert.documentId,
            name: 'file-name',
            estimateId: documentToConvert.estimateId,
            isConverting: true,
          },
        ])
      );
    });

    it('saveDocumentToConvertError - should remove the drawing from the conversion list', () => {
      const state = {
        convertingList: [
          <Drawing>{ id: 'not-drawing-id', name: 'not-drawing-name', estimateId: 'estimate-id', isConverting: true },
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
        ],
      };

      const result = drawingsReducer(
        <any>state,
        saveDocumentToConvertError({
          error: 'err',
          fileName: 'file-name',
          estimateId: 'estimate-id',
          drawingId: 'drawing-id',
        })
      );
      expect(result.convertingList).toEqual([
        <Drawing>{ id: 'not-drawing-id', name: 'not-drawing-name', estimateId: 'estimate-id', isConverting: true },
      ]);
    });

    it('beginConversionError - should remove the drawing from the conversion list', () => {
      const state = {
        convertingList: [
          <Drawing>{ id: 'not-drawing-id', name: 'not-drawing-name', estimateId: 'estimate-id', isConverting: true },
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
        ],
      };

      const result = drawingsReducer(<any>state, beginConversionError({ error: 'err', drawingId: 'drawing-id' }));
      expect(result.convertingList).toEqual([
        <Drawing>{ id: 'not-drawing-id', name: 'not-drawing-name', estimateId: 'estimate-id', isConverting: true },
      ]);
    });

    describe('convertDrawingSuccess', () => {
      it(`if convertId is null, should remove the first drawing from the conversion list and 
        add it to the drawings converted list and set completedSuccessfully to true`, () => {
        const state = {
          convertingList: [
            <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
            <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
          ],
          drawingsConverted: [
          {
            name: 'drawing-1',
            completedSuccessfully: false,
          }]
        };

        const result = drawingsReducer(<any>state, convertDrawingSuccess({ convertId: null }));

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: false,
          },
          {
            name: 'drawing-5',
            completedSuccessfully: true,
          }

        ]);
        expect(result.convertingList).toEqual([
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
        ]);
      });

      it(`if convertId is not null, should remove that drawing from the conversion list and 
        add it to the drawings converted list and set completedSuccessfully to true`, () => {
          const state = {
            convertingList: [
              <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
              <Drawing>{ id: 'drawing-id-7', name: 'drawing-name-7', estimateId: 'estimate-id', isConverting: true },
            ],
            drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            }]
          };
  
          const result = drawingsReducer(<any>state, convertDrawingSuccess({ convertId: 'drawing-id-7' }));
  
          expect(result.drawingsConverted).toEqual([
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-name-7',
              completedSuccessfully: true,
            }
  
          ]);
          expect(result.convertingList).toEqual([
            <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
          ]);
      });
    });

    describe('convertDrawings', () => {
      it('should set the totalDrawingsToConvert to value passed in and drawings converted to an empty array if drawing conversion is not already in progress', () => {
        const state = {         
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            }
  
          ],
          totalDrawingsToConvert: 2,
        };

        const result = drawingsReducer(<any>state, convertDrawings({ totalDrawingsToConvert: 22 }));

        expect(result.drawingsConverted).toEqual([]);
        expect(result.totalDrawingsToConvert).toEqual(22);
      });

      it('should set the add to the totalDrawingsToConvert with the value passed in and not update drawingsConverted if drawing conversion is already in progress', () => {
        const state = {         
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            }
  
          ],
          totalDrawingsToConvert: 22,
        };

        const result = drawingsReducer(<any>state, convertDrawings({ totalDrawingsToConvert: 5 }));

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: false,
          },
          {
            name: 'drawing-id-7',
            completedSuccessfully: false,
          }

        ]);
        expect(result.totalDrawingsToConvert).toEqual(27);
      });
    });

    describe('resetConvertDrawings', () => {
      it('should set the totalDrawingsToConvert to an empty array and drawings converted to 0 if drawing conversion is not already in progress', () => {
        const state = {         
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            }
  
          ],
          totalDrawingsToConvert: 2,
        };

        const result = drawingsReducer(<any>state, resetConvertDrawings());

        expect(result.drawingsConverted).toEqual([]);
        expect(result.totalDrawingsToConvert).toEqual(0);
      });

      it('should not change the totalDrawingsToConvert and not update drawingsConverted if drawing conversion is already in progress', () => {
        const state = {         
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            }
  
          ],
          totalDrawingsToConvert: 22,
        };

        const result = drawingsReducer(<any>state, resetConvertDrawings());

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: false,
          },
          {
            name: 'drawing-id-7',
            completedSuccessfully: false,
          }

        ]);
        expect(result.totalDrawingsToConvert).toEqual(22);
      });
    });

    describe('drawingsLoaded', () => {
      it('should replace the list of known drawings and update loaded', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
        drawings[0].order = 1000000;
        const action = drawingsLoaded({ drawings: drawings });
        const result: DrawingsState = drawingsReducer(initialState, action);

        expect(result.drawingsList.length).toBe(2);
        expect(result.loaded).toBe(true);
      });

      it('should filter svg drawings that are already added from conversion list', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
        drawings[0].imagePath = 'domain/drawing-1.svg';
        drawings[1].imagePath = 'domain/drawing-2.svg';
        initialState.convertingList = [
          <Drawing>{ id: 'drawing-1', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false },
        ];

        const action = drawingsLoaded({ drawings: drawings });
        const result: DrawingsState = drawingsReducer(initialState, action);

        expect(result.drawingsList.length).toBe(2);
        expect(result.convertingList.length).toEqual(0);
        expect(result.loaded).toBe(true);
      });

      it('should filter png drawings that are already added from conversion list', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
        drawings[0].imagePath = null;
        drawings[0].pngPath = 'domain/drawing-1.png';
        drawings[1].imagePath = null;
        drawings[1].pngPath = 'domain/drawing-2.png';
        initialState.convertingList = [
          <Drawing>{ id: 'drawing-1', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false },
        ];

        const action = drawingsLoaded({ drawings: drawings });
        const result = drawingsReducer(initialState, action);

        expect(result.drawingsList.length).toBe(2);
        expect(result.convertingList.length).toEqual(0);
        expect(result.loaded).toBe(true);
      });

      it('should filter previous selected ids and next selected ids that are already from the drawings list', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2'), createDrawings('drawing-3')];
        drawings[0].imagePath = 'drawing-1.svg';
        drawings[1].imagePath = 'drawing-2.svg';
        drawings[2].imagePath = 'drawing-3.svg';

        const convertingList = [
          <Drawing>{ id: 'drawing-1', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false },
        ];
        const nextSelectedIds = ['drawing-3', 'drawing-4', 'drawing-5'];
        const previousSelectedIds = ['drawing-3', 'drawing-4', 'drawing-5'];
        const state = {
          selectedId: 'drawing-1',
          convertingList,
          drawingsList: drawings,
          nextSelectedIds,
          previousSelectedIds,
        } as DrawingsState;

        const action = drawingsLoaded({ drawings: drawings });
        const result: DrawingsState = drawingsReducer(state, action);

        expect(result.nextSelectedIds).toEqual(['drawing-3']);
        expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
        expect(result.previousSelectedIds).toEqual(['drawing-3']);
        expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
      });

      it('should add current id to the previous selected ids if the current selected id and id to select are not equal', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2'), createDrawings('drawing-3')];
        drawings[0].imagePath = 'drawing-1.svg';
        drawings[1].imagePath = 'drawing-2.svg';
        drawings[2].imagePath = 'drawing-3.svg';
        const convertingList = [
          <Drawing>{ id: 'drawing-1', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false },
        ];
        const nextSelectedIds = ['drawing-3', 'drawing-4', 'drawing-5'];
        const previousSelectedIds = ['drawing-3', 'drawing-4', 'drawing-5'];
        const state = {
          selectedId: 'drawing-2',
          convertingList,
          drawingsList: drawings,
          nextSelectedIds,
          previousSelectedIds,
        } as DrawingsState;

        const action = drawingsLoaded({ drawings: drawings });
        const result: DrawingsState = drawingsReducer(state, action);

        expect(result.selectedId).toEqual('drawing-2');
        expect(result.nextSelectedIds.length).toBe(1);
        expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
        expect(result.previousSelectedIds).toEqual(['drawing-3']);
        expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
      });

      it('should add the last selected drawing id to selectedId', () => {
        const drawings = [createDrawings('drawing-1')];
        drawings[0].imagePath = 'drawing-1.svg';
        drawings[0].order = 1000000;
        initialState.selectedId = 'drawing-1';

        const action = drawingsLoaded({ drawings: drawings });
        const result: DrawingsState = drawingsReducer(initialState, action);

        expect(result.drawingsList.length).toBe(1);
        expect(result.selectedId).toBe('drawing-1');
        expect(result.loaded).toBe(true);
      });
    });

    it('refreshDrawingsSuccess - should replace the list of known drawings and filter previous selected ids and next selected ids to include only ids from the drawing list', () => {
      const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
      initialState.idsOfDrawingsWithAnnotations = ['drawing-1'];
      initialState.nextSelectedIds = ['drawing-2', 'drawing-3'];
      initialState.previousSelectedIds = ['drawing-2', 'drawing-3'];

      const action = refreshDrawingsSuccess({ drawings: drawings });
      const state = { ...initialState };
      state.selectedId = drawings[0].id;
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsList.length).toBe(2);
      expect(result.loaded).toBe(true);
      expect(result.selectedId).toBe(drawings[0].id);
      expect(result.nextSelectedIds).toEqual(['drawing-2']);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds).toEqual(['drawing-2']);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
    });

    it('refreshDrawingsSuccess - should add drawing id to selectedId', () => {
      const drawings = [createDrawings('drawing-1')];
      drawings[0].imagePath = 'drawing-1.svg';
      drawings[0].order = 1000000;
      initialState.selectedId = 'drawing-1';

      const action = refreshDrawingsSuccess({ drawings: drawings });
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.drawingsList.length).toBe(1);
      expect(result.selectedId).toBe('drawing-1');
      expect(result.loaded).toBe(true);
    });

    it('deleteDrawingSuccess - should delete the drawing from state', () => {
      const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2'), createDrawings('drawing-3')];
      const nextSelectedIds = ['drawing-1', 'drawing-2', 'drawing-3'];
      const previousSelectedIds = ['drawing-1', 'drawing-2', 'drawing-3'];
      const state: DrawingsState = <DrawingsState>{ drawingsList: drawings, nextSelectedIds, previousSelectedIds };

      const action = deleteDrawingSuccess({ drawingId: 'drawing-2' });
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsList.filter((d) => d.id === 'drawing-2')).toEqual([]);
      expect(result.nextSelectedIds.filter((d) => d === 'drawing-2')).toEqual([]);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds.filter((d) => d === 'drawing-2')).toEqual([]);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
    });

    it('deleteDrawingsSuccess - should delete the drawings from state', () => {
      const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2'), createDrawings('drawing-3')];
      const nextSelectedIds = ['drawing-1', 'drawing-2', 'drawing-3'];
      const previousSelectedIds = ['drawing-1', 'drawing-2', 'drawing-3'];
      const state: DrawingsState = <DrawingsState>{ drawingsList: drawings, nextSelectedIds, previousSelectedIds };

      const action = deleteDrawingsSuccess({ drawingIds: ['drawing-2'] });
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsList.filter((d) => d.id === 'drawing-2')).toEqual([]);
      expect(result.nextSelectedIds.filter((d) => d === 'drawing-2')).toEqual([]);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds.filter((d) => d === 'drawing-2')).toEqual([]);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
    });

    it('nextDrawingSuccess - should set the next drawing as the selected drawing', () => {
      const drawingsList = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ] as Drawing[];
      const state = {
        selectedId: 'drawing-1',
        drawingsList,
        nextSelectedIds: [],
        previousSelectedIds: [],
      } as DrawingsState;

      const result = drawingsReducer(state, nextDrawingSuccess({ drawingId: 'drawing-2' }));

      expect(result.selectedId).toEqual('drawing-2');
    });

    it('nextDrawingSuccess - should clear the nextSelectedIds and add previous drawingId to previousSelectedIds', () => {
      const drawingsList = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ] as Drawing[];
      const state = {
        selectedId: 'drawing-1',
        drawingsList,
        nextSelectedIds: ['drawing-2', 'drawing-3'],
        previousSelectedIds: [],
      } as DrawingsState;

      const result = drawingsReducer(<any>state, nextDrawingSuccess({ drawingId: 'drawing-2' }));

      expect(result.nextSelectedIds).toEqual([]);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds).toEqual(['drawing-1']);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
      expect(result.selectedId).toEqual('drawing-2');
    });

    it('previousDrawingSuccess - should set the previous drawing as the selected drawing', () => {
      const drawingsList = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ] as Drawing[];
      const state = {
        selectedId: 'drawing-2',
        drawingsList,
        nextSelectedIds: [],
        previousSelectedIds: [],
      } as DrawingsState;

      const result = drawingsReducer(state, previousDrawingSuccess({ drawingId: 'drawing-1' }));

      expect(result.selectedId).toEqual('drawing-1');
    });

    it('should clear the nextSelectedIds and add previous drawingId to previousSelectedIds', () => {
      const drawingsList = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ] as Drawing[];
      const state = {
        selectedId: 'drawing-1',
        drawingsList,
        nextSelectedIds: ['drawing-2', 'drawing-3'],
        previousSelectedIds: [],
      } as DrawingsState;

      const result = drawingsReducer(<any>state, previousDrawingSuccess({ drawingId: 'drawing-2' }));

      expect(result.nextSelectedIds).toEqual([]);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds).toEqual(['drawing-1']);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
      expect(result.selectedId).toEqual('drawing-2');
    });

    describe('selectPreviouslySelectedDrawing', () => {
      it('should add current drawingId to nextSelectedIds and remove it from previousSelectedIds', () => {
        const state = {
          selectedId: 'drawing-4',
          nextSelectedIds: [],
          previousSelectedIds: ['drawing-1', 'drawing-2', 'drawing-3'],
        } as DrawingsState;

        const result = drawingsReducer(<any>state, selectPreviouslySelectedDrawing());

        expect(result.nextSelectedIds).toEqual(['drawing-4']);
        expect(result.previousSelectedIds).toEqual(['drawing-1', 'drawing-2']);
        expect(result.selectedId).toEqual('drawing-3');
      });

      it('should return current drawingId if previousSelectedIds is empty', () => {
        const state = { selectedId: 'drawing-1', nextSelectedIds: [], previousSelectedIds: [] } as DrawingsState;

        const result = drawingsReducer(<any>state, selectPreviouslySelectedDrawing());

        expect(result.selectedId).toEqual('drawing-1');
      });
    });

    describe('selectNextSelectedDrawing', () => {
      it('should add current drawingId to previousSelectedIds and remove it from nextSelectedIds', () => {
        const state = {
          selectedId: 'drawing-4',
          nextSelectedIds: ['drawing-1', 'drawing-2', 'drawing-3'],
          previousSelectedIds: [],
        } as DrawingsState;

        const result = drawingsReducer(<any>state, selectNextSelectedDrawing());

        expect(result.nextSelectedIds).toEqual(['drawing-1', 'drawing-2']);
        expect(result.previousSelectedIds).toEqual(['drawing-4']);
        expect(result.selectedId).toEqual('drawing-3');
      });

      it('should return current drawingId if nextSelectedIds is empty', () => {
        const state = { selectedId: 'drawing-1', nextSelectedIds: [], previousSelectedIds: [] } as DrawingsState;

        const result = drawingsReducer(<any>state, selectNextSelectedDrawing());

        expect(result.selectedId).toEqual('drawing-1');
      });
    });

    it('editDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'drawing two' },
        { id: 'drawing-3', name: 'drawing three' },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        editDrawingName({ drawingId: 'drawing-2', newName: 'name', oldName: 'drawing two' })
      );

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', name: 'drawing one' },
          { id: 'drawing-2', name: 'name' },
          { id: 'drawing-3', name: 'drawing three' },
        ])
      );
    });

    it('RevertDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'name' },
        { id: 'drawing-3', name: 'drawing three' },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        editDrawingNameError({ drawingId: 'drawing-2', oldName: 'drawing two' })
      );

      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', name: 'drawing one' },
          { id: 'drawing-2', name: 'drawing two' },
          { id: 'drawing-3', name: 'drawing three' },
        ])
      );
    });

    it('editDrawingVersionText - should set correct drawing versionText', () => {
      const drawings = [
        { id: 'drawing-1', versionText: 'drawing one' },
        { id: 'drawing-2', versionText: 'drawing two' },
        { id: 'drawing-3', versionText: 'drawing three' },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        editDrawingVersionText({ drawingId: 'drawing-2', newVersionText: 'versionText', oldVersionText: 'drawing two' })
      );

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', versionText: 'drawing one' },
          { id: 'drawing-2', versionText: 'versionText' },
          { id: 'drawing-3', versionText: 'drawing three' },
        ])
      );
    });

    it('RevertDrawingVersionText - should set correct drawing versionText', () => {
      const drawings = [
        { id: 'drawing-1', versionText: 'drawing one' },
        { id: 'drawing-2', versionText: 'versionText' },
        { id: 'drawing-3', versionText: 'drawing three' },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        editDrawingVersionTextError({ drawingId: 'drawing-2', oldVersionText: 'drawing two' })
      );

      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', versionText: 'drawing one' },
          { id: 'drawing-2', versionText: 'drawing two' },
          { id: 'drawing-3', versionText: 'drawing three' },
        ])
      );
    });

    it('editDrawingStatus - should set correct drawing status', () => {
      const drawings = [
        { id: 'drawing-1', status: 0 },
        { id: 'drawing-2', status: 1 },
        { id: 'drawing-3', status: 2 },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        editDrawingStatus({
          drawingId: 'drawing-2',
          newStatus: 1, // TODO: drawing-2 already has status 1, should this be 2?
          oldStatus: 2,
        })
      );

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', status: 0 },
          { id: 'drawing-2', status: 1 },
          { id: 'drawing-3', status: 2 },
        ])
      );
    });

    it('RevertDrawingStatus - should set correct drawing status', () => {
      const drawings = [
        { id: 'drawing-1', status: 0 },
        { id: 'drawing-2', status: 1 },
        { id: 'drawing-3', status: 2 },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        editDrawingStatusError({
          drawingId: 'drawing-2',
          oldStatus: 1, // TODO: drawing-2 already has status 1, should this be 2?
        })
      );

      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', status: 0 },
          { id: 'drawing-2', status: 1 },
          { id: 'drawing-3', status: 2 },
        ])
      );
    });

    it('editDrawingOrder - should set drawing order to the specified order, for the correct drawing', () => {
      const drawings = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        editDrawingOrder({ id: 'drawing-2', newValue: 0.5, oldValue: 2 })
      );

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', order: 1 },
          { id: 'drawing-2', order: 0.5 },
          { id: 'drawing-3', order: 3 },
        ])
      );
    });

    describe('convertDrawingError', () => {
      it(`if convertId is not null, should remove that drawing from the conversion list and 
        add it to the drawings converted list and set completedSuccessfully to false`, () => {
          const state = {
            convertingList: [
              <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
              <Drawing>{ id: 'drawing-id-7', name: 'drawing-name-7', estimateId: 'estimate-id', isConverting: true },
            ],
            drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: true,
            }]
          };

          const result = drawingsReducer(<any>state, convertDrawingError({error: "", convertId: 'drawing-id-7',filename: "test" }));

          expect(result.drawingsConverted).toEqual([
            {
              name: 'drawing-1',
              completedSuccessfully: true,
            },
            {
              name: 'drawing-name-7',
              completedSuccessfully: false,
            }
          ]);
          expect(result.convertingList).toEqual([
            <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
          ]);
      });

      it(`if convertId is null, should remove the first drawing from the conversion list and 
        add it to the drawings converted list and set completedSuccessfully to false`, () => {
        const state = {
          convertingList: [
            <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
            <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
          ],
          drawingsConverted: [
          {
            name: 'drawing-1',
            completedSuccessfully: true,
          }]
        };

        const result = drawingsReducer(<any>state, convertDrawingError({error: "", convertId: null, filename: "test" }));

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: true,
          },
          {
            name: 'drawing-5',
            completedSuccessfully: false,
          }

        ]);
        expect(result.convertingList).toEqual([
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
        ]);
      });
    });
    
  

    describe('loadDrawings', () => {
      it('should clear the selected scale id ', () => {
        const drawings = [
          { id: 'drawing-1', order: 1, rotation: 0 },
          { id: 'drawing-2', order: 2, rotation: 0 },
          { id: 'drawing-3', order: 3, rotation: 0 },
        ];
        const state = { selectedDrawingScaleId: 'abc', drawingsList: drawings };
        const result = drawingsReducer(<any>state, loadDrawings({ estimateId: 'estimate-id' }));
        expect(result.selectedDrawingScaleId).toBeFalsy();
        expect(result.selectedDrawingIds).toEqual([]);
      });
    });

    it('selectDrawing - should set the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: null, selectedDrawingScaleId: 'abc', nextSelectedIds: [], previousSelectedIds: [] };
      const result = drawingsReducer(<any>state, selectDrawing({ drawingId: 'drawing-id' }));
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedId).toBeTruthy();
    });

    it('selectDrawing - should not change state when the current selected id and id to select are equal', () => {
      initialState.selectedId = 'drawing-1';
      const result = drawingsReducer(initialState, selectDrawing({ drawingId: 'drawing-1' }));

      expect(result).toEqual(initialState);
    });

    it('selectDrawing - should clear the nextSelectedIds and add previous drawingId to previousSelectedIds', () => {
      const state = { selectedId: 'drawing-1', nextSelectedIds: ['drawing-2', 'drawing-3'], previousSelectedIds: [] };
      const result = drawingsReducer(<any>state, selectDrawing({ drawingId: 'drawing-4' }));
      expect(result.nextSelectedIds).toEqual([]);
      expect(result.previousSelectedIds).toEqual(['drawing-1']);
      expect(result.selectedId).toEqual('drawing-4');
    });

    it('clearSelectedDrawing - should clear the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: 'abc', selectedDrawingScaleId: 'abc' };
      const result = drawingsReducer(<any>state, clearSelectedDrawing());
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedId).toBeFalsy();
    });

    it('clearDrawings - should clear the drawings list, previous selected ids, next selected ids, selected scale id, selected drawing id and set loaded to false, selectedId to null ', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 },
      ];

      const state = {
        drawingList: drawings,
        selectedDrawingScaleId: 'abc',
        selectedDrawingIds: ['123', 'abc'],
        previousSelectedIds: ['drawing-1', 'drawing-2', 'drawing-3'],
        nextSelectedIds: ['drawing-1', 'drawing-2', 'drawing-3'],
        loaded: true,
        selectedId: 'abc',
      };

      const result = drawingsReducer(<any>state, clearDrawings());

      expect(result.drawingsList).toEqual([]);
      expect(result.nextSelectedIds).toEqual([]);
      expect(result.previousSelectedIds).toEqual([]);
      expect(result.selectedDrawingScaleId).toBeNull();
      expect(result.selectedDrawingIds).toEqual([]);
      expect(result.loaded).toBeFalsy();
      expect(result.selectedId).toBeNull();
    });

    it('editDrawingRotation - should set rotation to rotation', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 },
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(
        <any>state,
        editDrawingRotation({ drawingId: 'drawing-1', newRotation: 180, oldRotation: 0 })
      );
      expect(result.drawingsList[0].rotation).toBe(180);
    });

    it('editDrawingRotationError - should set rotation to old rotation', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 180 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 },
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, editDrawingRotationError({ drawingId: 'drawing-1', oldRotation: 0 }));
      expect(result.drawingsList[0].rotation).toBe(0);
    });

    it('editDrawingScale - should set scale to scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'a' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' },
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(
        <any>state,
        editDrawingScale({ drawingId: 'drawing-1', newScale: <Scale>{ id: 'b' }, oldScaleId: 'a' })
      );
      expect(result.drawingsList[0].scaleId).toBe('b');
    });

    it('editDrawingScaleError - should set scale to old scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'b' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' },
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, editDrawingScaleError({ drawingId: 'drawing-1', oldScaleId: 'a' }));
      expect(result.drawingsList[0].scaleId).toBe('a');
    });

    it('setScaleDetectionVerified - should set verified scale', () => {
      const drawings = [{ id: 'drawing-1', isScaleDetectionVerified: false }];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, setScaleDetectionVerified({ drawingId: 'drawing-1', status: true }));
      expect(result.drawingsList[0].isScaleDetectionVerified).toBe(true);
    });

    it('editMultipleDrawingsScale - should set the scale on multiple drawings', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'a' },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' },
      ];

      const state = { drawingsList: drawings, busy: false };

      const expected = <any>{
        drawingsList: [
          { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'a', scale: { id: 'a', name: 'a' } },
          { id: 'drawing-2', order: 2, rotation: 0 },
          { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a', scale: { id: 'a', name: 'a' } },
        ],
        busy: true,
      };

      const result = drawingsReducer(
        <any>state,
        editMultipleDrawingsScale({ drawingIds: ['drawing-1', 'drawing-3'], newScale: <Scale>{ id: 'a', name: 'a' } })
      );

      expect(result).toEqual(expected);
    });

    it('editMultipleDrawingsScaleSuccess - should set the busy flag to false', () => {
      const state = { busy: true };
      const result = drawingsReducer(<any>state, editMultipleDrawingsScaleSuccess());

      expect(result).toEqual(<any>{ busy: false });
    });

    it('editMultipleDrawingsScaleError - should set the busy flag to false', () => {
      const state = { busy: true };
      const result = drawingsReducer(<any>state, editMultipleDrawingsScaleError());

      expect(result).toEqual(<any>{ busy: false });
    });

    it('editDrawingMatrixSuccess - should set transformMatrix to matrix', () => {
      const drawings = [
        { id: 'drawing-1', transformMatrix: <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 } },
        { id: 'drawing-2', transformMatrix: <TransformMatrix>{ a: 2, b: 2, c: 3, d: 4, tx: 5, ty: 6 } },
        { id: 'drawing-3', transformMatrix: <TransformMatrix>{ a: 3, b: 2, c: 3, d: 4, tx: 5, ty: 6 } },
      ];

      const matrix = <TransformMatrix>{ a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };

      const state = { drawingsList: drawings };
      const result = drawingsReducer(
        <any>state,
        editDrawingMatrixSuccess({ drawingId: 'drawing-1', matrix: { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 } })
      );
      expect(result.drawingsList[0].transformMatrix).toEqual(matrix);
    });

    it('RevertDrawingOrder - should set the drawing order to the specified previous value, for the correct drawing', () => {
      const drawings = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 0.5 },
        { id: 'drawing-3', order: 3 },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        editDrawingOrderError({ id: 'drawing-2', oldValue: 2 })
      );

      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', order: 1 },
          { id: 'drawing-2', order: 2 },
          { id: 'drawing-3', order: 3 },
        ])
      );
    });

    it('calibratedScaleSaved - should add the scale to the list of scales', () => {
      const expected1 = 'ghi';
      const expected2 = 'def';
      const currentScales = [{ drawingId: 'abc' }, { drawingId: expected2 }, { drawingId: 'mno' }];
      const newScale = <any>{ id: expected1, drawingId: expected1 };
      const state = {
        scales: currentScales,
        selectedId: expected2,
        selectedDrawingScaleId: 'jkl',
      };
      const action = calibratedScaleSaved({ calibratedScale: newScale });
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.scales.length).toEqual(3);
      expect(result.selectedDrawingScaleId).toEqual(expected1);
      expect(result.scales.some((scale) => scale.drawingId === expected2)).toEqual(false);
    });

    it('saveLegend - should set legend on drawing', () => {
      const drawingsList = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'a' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' },
      ] as Drawing[];
      const state = { drawingsList } as DrawingsState;

      const result = drawingsReducer(state, saveLegend({ drawingId: 'drawing-1', legend: { active: true } as Legend }));

      expect(result.drawingsList[0]).toEqual({
        id: 'drawing-1',
        order: 1,
        rotation: 0,
        scaleId: 'a',
        legend: { active: true },
      } as Drawing);
      expect(result.drawingsList[0]).not.toBe(drawingsList[0]);
      expect(result.drawingsList[1]).toBe(drawingsList[1]);
      expect(result.drawingsList[2]).toBe(drawingsList[2]);
    });

    it('selectDrawingIds - should set the selectedDrawingIds', () => {
      const drawingIds: string[] = ['drawing-id-1', 'drawing-id-2'];
      const action = selectDrawingIds({ drawingIds });
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.selectedDrawingIds.length).toBe(2);
    });

    describe('setDrawingHasAnnotations', () => {
      it('should set hasAnnotations to true for drawing specified by action.drawingId', () => {
        const state = {
          drawingsList: [
            { id: 'other-drawingId', hasAnnotations: false },
            { id: 'another-drawingId', hasAnnotations: true },
            { id: 'test-drawingId', hasAnnotations: false },
          ] as Drawing[],
          idsOfDrawingsWithAnnotations: ['another-drawingId'],
        } as DrawingsState;

        const result = drawingsReducer(state, setDrawingHasAnnotations({ drawingId: 'test-drawingId' }));

        expect(result.drawingsList).toEqual([
          { id: 'other-drawingId', hasAnnotations: false },
          { id: 'another-drawingId', hasAnnotations: true },
          { id: 'test-drawingId', hasAnnotations: true },
        ] as Drawing[]);
        expect(result.idsOfDrawingsWithAnnotations).toEqual(['another-drawingId', 'test-drawingId']);
      });

      it('should should do nothing if drawing specified by action.drawingId already set hasAnnotations to true', () => {
        const state = {
          drawingsList: [
            { id: 'other-drawingId', hasAnnotations: false },
            { id: 'another-drawingId', hasAnnotations: true },
            { id: 'test-drawingId', hasAnnotations: true },
          ] as Drawing[],
          idsOfDrawingsWithAnnotations: ['another-drawingId', 'test-drawingId'],
        } as DrawingsState;

        const result = drawingsReducer(state, setDrawingHasAnnotations({ drawingId: 'test-drawingId' }));

        expect(result).toBe(state);
      });
    });

    describe('setDrawingHasNoAnnotations', () => {
      it('should set hasAnnotations to false for drawing specified by action.drawingId', () => {
        const state = {
          drawingsList: [
            { id: 'other-drawingId', hasAnnotations: false },
            { id: 'another-drawingId', hasAnnotations: true },
            { id: 'test-drawingId', hasAnnotations: true },
          ] as Drawing[],
          idsOfDrawingsWithAnnotations: ['another-drawingId', 'test-drawingId'],
        } as DrawingsState;

        const result = drawingsReducer(state, setDrawingHasNoAnnotations({ drawingId: 'test-drawingId' }));

        expect(result.drawingsList).toEqual([
          { id: 'other-drawingId', hasAnnotations: false },
          { id: 'another-drawingId', hasAnnotations: true },
          { id: 'test-drawingId', hasAnnotations: false },
        ] as Drawing[]);
        expect(result.idsOfDrawingsWithAnnotations).toEqual(['another-drawingId']);
      });

      it('should should do nothing if drawing specified by action.drawingId already set hasAnnotations to false', () => {
        const state = {
          drawingsList: [
            { id: 'other-drawingId', hasAnnotations: false },
            { id: 'another-drawingId', hasAnnotations: true },
            { id: 'test-drawingId', hasAnnotations: false },
          ] as Drawing[],
          idsOfDrawingsWithAnnotations: ['another-drawingId'],
        } as DrawingsState;

        const result = drawingsReducer(state, setDrawingHasNoAnnotations({ drawingId: 'test-drawingId' }));

        expect(result).toBe(state);
      });
    });
  });

  it('clearSelectedDrawingIds - should clear the selected drawing Ids and clear selectedDrawingScaleId', () => {
    const state = { selectedDrawingIds: 'abc', selectedDrawingScaleId: 'abc' };
    const result = drawingsReducer(<any>state, clearSelectedDrawingIds());
    expect(result.selectedDrawingScaleId).toBeFalsy();
    expect(result.selectedId).toBeFalsy();
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = drawingsReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('getFirstOrPreferredDrawingId()', () => {
    it('should return the drawing Id of the first digital drawing', () => {
      const mockDrawingList = [
        { id: 'No-drawingId', isDigitalDrawing: false, order: 1000000 },
        { id: 'drawing-1', isDigitalDrawing: true, order: 1 },
        { id: 'drawing-2', isDigitalDrawing: true, order: 2 },
      ] as Drawing[];
      const result = getDigitalDrawingIdOrDefault(mockDrawingList);
      expect(result).toEqual('drawing-1');
    });

    it("should return the drawing Id of 'No Drawing' if no digital drawing is present", () => {
      const mockDrawingList = [{ id: 'No-drawingId', isDigitalDrawing: false, order: 1000000 }] as Drawing[];
      const result = getDigitalDrawingIdOrDefault(mockDrawingList);
      expect(result).toEqual('No-drawingId');
    });

    it('should return undefined if there are no drawings', () => {
      const result = getDigitalDrawingIdOrDefault([]);
      expect(result).toBe(undefined);
    });
  });

  describe('getDrawingsWithAnnotations', () => {
    it('should set isLoadDrawingsWithAnnotationsSuccess to false', () => {
      const state: DrawingsState = <DrawingsState>{ isLoadDrawingsWithAnnotationsSuccess: true };
      const action = getDrawingsWithAnnotations({ estimateId: 'foo42' });

      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isLoadDrawingsWithAnnotationsSuccess).toBe(false);
    });
  });

  describe('getDrawingsWithAnnotationsSuccess', () => {
    it('should set drawingsWithAnnotations in state if getDrawingsWithAnnotationsSuccess action is executed', () => {
      const mockDrawingsWithAnnotations: string[] = ['1', '2'];
      initialState.drawingsList = [
        <any>{ id: '1', hasAnnotations: false },
        <any>{ id: '2', hasAnnotations: false },
        <any>{ id: '3', hasAnnotations: true },
      ];
      const action = getDrawingsWithAnnotationsSuccess({ drawingIds: mockDrawingsWithAnnotations });
      const result: DrawingsState = drawingsReducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.drawingsList).toEqual(<any>[
        { id: '1', hasAnnotations: true },
        { id: '2', hasAnnotations: true },
        { id: '3', hasAnnotations: false },
      ]);
      expect(result.isLoadDrawingsWithAnnotationsSuccess).toBe(true);
    });

    it('should return the same reference for drawingList if it is not changed', () => {
      initialState.drawingsList = [
        <any>{ id: '1', hasAnnotations: false },
        <any>{ id: '2', hasAnnotations: false },
        <any>{ id: '3', hasAnnotations: false },
      ];

      const action = getDrawingsWithAnnotationsSuccess({ drawingIds: [] });
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.drawingsList).toBe(initialState.drawingsList);
    });
  });

  describe('createDrawingVersionSuccess', () => {
    it('should set isDrawingSwapComplete to be true', () => {
      const state: DrawingsState = <DrawingsState>{ isDrawingSwapComplete: false };
      const action = createDrawingVersionSuccess({
        activeVersionId: 'a',
        inactiveVersionId: 'b',
      });

      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDrawingSwapComplete).toBe(true);
    });
  });

  describe('createDrawingVersionError', () => {
    it('should set isDrawingSwapError to be true', () => {
      const state: DrawingsState = <DrawingsState>{ isDrawingSwapError: false };
      const action = createDrawingVersionError();

      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDrawingSwapError).toBe(true);
    });
  });

  describe('createDrawingVersion', () => {
    it('should set isDrawingSwapComplete and isDrawingSwapError to false', () => {
      const originalDrawingId = 'originalId';
      const revisedDrawingId = 'revisedId';
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const state: DrawingsState = <DrawingsState>{ isDrawingSwapComplete: true, isDrawingSwapError: true };
      const action = createDrawingVersion({
        originalDrawingId,
        revisedDrawingId,
        revisedDrawingMatrix: transformMatrix,
      });

      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDrawingSwapComplete).toBe(false);
      expect(result.isDrawingSwapError).toBe(false);
    });
  });

  describe('sortDrawings', () => {
    it('should set activeSort in state ', () => {
      const action = sortDrawings({ sortName: 'scale', sortOrder: 'asc' });
      const state: DrawingsState = <DrawingsState>{
        activeSort: undefined,
      };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.activeSort.sortBy).toBe('scale');
      expect(result.activeSort.sortOrder).toBe('asc');
    });
  });

  describe('setDrawingsListFilterText', () => {
    it('should set drawingsListFilterText in state', () => {
      const action = setDrawingsListFilterText({ text: 'searchText' });
      const state: DrawingsState = <DrawingsState>{ drawingsListFilterText: 'initialText' };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsListFilterText).toEqual('searchText');
    });

    it('should set drawingsListFilterText in state with empty string if undefined text', () => {
      const action = setDrawingsListFilterText(undefined);
      const state: DrawingsState = <DrawingsState>{ drawingsListFilterText: 'initialText' };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsListFilterText).toEqual('');
    });
  });

  describe('setRenameDrawingContext', () => {
    it('should set renameContext in state', () => {
      const action = setRenameDrawingContext({ context: 'chooseManualOrAuto' });
      const state: DrawingsState = <DrawingsState>{ renameContext: 'none' };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.renameContext).toEqual('chooseManualOrAuto');
    });
  });

  describe('saveDrawingOverlaySuccess', () => {
    it('should add item to drawingOverlayList in state', () => {
      const action = saveDrawingOverlaySuccess({ overlay: { name: 'Test' } as DrawingOverlay });
      const state: DrawingsState = <DrawingsState>{ drawingOverlayList: [] };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual([{ name: 'Test' } as DrawingOverlay]);
    });
  });

  describe('saveAndSwapDrawingOverlaySuccess', () => {
    it('should set the list of overlays for the estimate', () => {
      const action = saveAndSwapDrawingOverlaySuccess({ overlays: <any>[{ id: '789456' }, { id: '56781' }] });
      const state: DrawingsState = <DrawingsState>{ drawingOverlayList: [{ id: '12345' }] };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual(<any>[{ id: '789456' }, { id: '56781' }]);
    });
  });

  describe('getDrawingOverlaysSuccess', () => {
    it('should populate drawingOverlayList in state', () => {
      const mockOverlays = [{ name: 'fake' } as DrawingOverlay, { name: 'fake-2' } as DrawingOverlay];

      const action = getDrawingOverlaysSuccess({ overlays: mockOverlays });
      const state: DrawingsState = <DrawingsState>{ drawingOverlayList: [] };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual(mockOverlays);
    });
  });

  describe('getDrawingOverlaysError', () => {
    it('should clear the drawingOverlayList in state', () => {
      const action = getDrawingOverlaysError({ error: '' });
      const state: DrawingsState = <DrawingsState>{
        drawingOverlayList: [{ name: 'fake' } as DrawingOverlay, { name: 'fake-2' } as DrawingOverlay],
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual([]);
    });
  });

  describe('replaceDrawingOverlaySuccess', () => {
    it('should replace the overlay that has the same initial and revised drawing ida overlay from state', () => {
      const action = replaceDrawingOverlaySuccess({
        overlay: {
          id: '789',
          name: 'fake_new',
          initialDrawingId: 'DRAW_1',
          revisedDrawingId: 'DRAW_2',
        } as DrawingOverlay,
      });
      const state: DrawingsState = <DrawingsState>{
        drawingOverlayList: [
          { id: '123', name: 'fake', initialDrawingId: 'DRAW_1', revisedDrawingId: 'DRAW_2' } as DrawingOverlay,
          { id: '456', name: 'fake-2' } as DrawingOverlay,
        ],
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual([
        { id: '456', name: 'fake-2' } as DrawingOverlay,
        { id: '789', name: 'fake_new', initialDrawingId: 'DRAW_1', revisedDrawingId: 'DRAW_2' } as DrawingOverlay,
      ]);
    });
  });

  describe('updateDrawingOverlaySuccess', () => {
    it('should update the overlay that has the same id overlay from state', () => {
      const action = updateDrawingOverlaySuccess({
        overlay: {
          id: '789',
          name: 'fake_new',
          initialDrawingId: 'DRAW_1',
          revisedDrawingId: 'DRAW_2',
        } as DrawingOverlay,
      });
      const state: DrawingsState = <DrawingsState>{
        drawingOverlayList: [
          { id: '789', name: 'fake', initialDrawingId: 'DRAW_1', revisedDrawingId: 'DRAW_2' } as DrawingOverlay,
          { id: '456', name: 'fake-2' } as DrawingOverlay,
        ],
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual([
        { id: '789', name: 'fake_new', initialDrawingId: 'DRAW_1', revisedDrawingId: 'DRAW_2' } as DrawingOverlay,
        { id: '456', name: 'fake-2' } as DrawingOverlay,
      ]);
    });
  });

  describe('deleteDrawingOverlaySuccess', () => {
    it('should remove the deleted overlay from state', () => {
      const action = deleteDrawingOverlaySuccess({ drawingOverlayId: '456' });
      const state: DrawingsState = <DrawingsState>{
        drawingOverlayList: [
          { id: '123', name: 'fake' } as DrawingOverlay,
          { id: '456', name: 'fake-2' } as DrawingOverlay,
        ],
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual([<any>{ id: '123', name: 'fake' }]);
    });
  });

  describe('realignDrawingOverlay', () => {
    it('should set drawingsRealigned to false from state', () => {
      const action = realignDrawingOverlay({
        overlay: {
          id: '789',
          name: 'fake_new',
          initialDrawingId: 'DRAW_1',
          revisedDrawingId: 'DRAW_2',
        } as DrawingOverlay,
      });
      const state: DrawingsState = <DrawingsState>{
        drawingsRealigned: true,
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsRealigned).toEqual(false);
    });
  });

  describe('realignDrawingOverlayError', () => {
    it('should set drawingsRealigned to false from state', () => {
      const action = realignDrawingOverlayError({ error: 'err' });
      const state: DrawingsState = <DrawingsState>{
        drawingsRealigned: true,
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsRealigned).toEqual(false);
    });
  });

  describe('realignDrawingOverlaySuccess', () => {
    it('should set drawingsRealigned to true from state', () => {
      const action = realignDrawingOverlaySuccess({
        overlay: {
          id: '789',
          name: 'fake_new',
          initialDrawingId: 'DRAW_1',
          revisedDrawingId: 'DRAW_2',
        } as DrawingOverlay,
      });
      const state: DrawingsState = <DrawingsState>{
        drawingsRealigned: false,
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsRealigned).toEqual(true);
    });
  });
});
