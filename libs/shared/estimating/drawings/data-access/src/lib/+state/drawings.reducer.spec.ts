import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingsSelectionOptions,
  Legend,
  RunScaleDetectionOption,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import {
  beginConversionError,
  clearDrawings,
  clearSelectedDrawing,
  clearSelectedDrawingIds,
  convertDrawingError,
  convertDrawingSuccess,
  convertDrawings,
  deleteDrawingOverlaySuccess,
  deleteDrawingSuccess,
  deleteDrawingsSuccess,
  dismissFailedConversionSummary,
  drawingsLoaded,
  editDrawingMatrixSuccess,
  editDrawingNameAndNumberError,
  editDrawingNameAndNumberSuccess,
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
  patchDrawing,
  previousDrawingSuccess,
  realignDrawingOverlay,
  realignDrawingOverlayError,
  realignDrawingOverlaySuccess,
  refreshDrawingsSuccess,
  replaceDrawingOverlaySuccess,
  resetDrawingsConverted,
  resetTotalDrawingsToConvert,
  saveAndSwapDrawingOverlaySuccess,
  saveDocumentToConvert,
  saveDocumentToConvertError,
  saveDrawingOverlaySuccess,
  saveLegend,
  scaleChange,
  selectDrawing,
  selectDrawingIds,
  selectNextSelectedDrawing,
  selectPreviouslySelectedDrawing,
  setCurrentDrawingsSelection,
  setDrawingHasAnnotations,
  setDrawingHasNoAnnotations,
  setDrawingsAutoRenameCheckbox,
  setDrawingsListFilterText,
  setRenameDrawingContext,
  setScaleDetectionVerified,
  sortDrawings,
  updateDrawingOverlaySuccess,
} from './drawings.actions';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsState, drawingsReducer, getDigitalDrawingIdOrDefault, initialState } from './drawings.reducer';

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
      it('should set selected drawing id to undefined if no drawings', () => {
        const state = {} as DrawingsState;
        const result = drawingsReducer(state, effectsInit());

        expect(result.selectedId).toBe(undefined);
      });

      it('should set selected drawing id from first active digital drawing', () => {
        const state = {
          drawingsList: [
            { id: '1', isDigitalDrawing: false },
            { id: '2', isDigitalDrawing: true, activeVersionId: '3' },
            { id: '3', isDigitalDrawing: true },
            { id: '4', isDigitalDrawing: true },
          ],
        } as DrawingsState;
        const result = drawingsReducer(state, effectsInit());

        expect(result.selectedId).toBe('3');
      });

      it('should set selected drawing id from first physical drawing if there are no active digital drawings', () => {
        const state = {
          drawingsList: [
            { id: '1', isDigitalDrawing: false },
            { id: '2', isDigitalDrawing: true, activeVersionId: '3' },
            { id: '4', isDigitalDrawing: false },
          ],
        } as DrawingsState;
        const result = drawingsReducer(state, effectsInit());

        expect(result.selectedId).toBe('1');
      });

      it('should set missing properties to initial state, but not ones that already have values', () => {
        const state = {
          // initial active sort would be by numberText and name, expecting this not to be applied
          activeSort: [{ sortBy: 'drawingStatus', sortOrder: 'desc' }],
        } as DrawingsState;

        const result = drawingsReducer(state, effectsInit());

        expect(result.activeSort).toBe(state.activeSort);
        expect(result.activeSort).toEqual([{ sortBy: 'drawingStatus', sortOrder: 'desc' }]);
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
        runTitleBlockExtraction: false,
      };
      const result = drawingsReducer(<any>state, saveDocumentToConvert({ fileName: 'file-name', documentToConvert }));

      expect(result.convertingList).toEqual(
        expect.arrayContaining(<Drawing[]>[
          {
            id: documentToConvert.documentId,
            name: 'file-name',
            estimateId: documentToConvert.estimateId,
            isConverting: true,
          },
        ])
      );
    });

    describe('saveDocumentToConvertError', () => {
      it(`should remove the drawing that failed to convert from the conversion list and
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
            },
          ],
        };

        const result = drawingsReducer(
          <any>state,
          saveDocumentToConvertError({
            error: '',
            drawingId: 'drawing-id-7',
            fileName: 'test',
            estimateId: 'estimate-id',
          })
        );

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: true,
          },
          {
            name: 'drawing-name-7',
            completedSuccessfully: false,
          },
        ]);
        expect(result.convertingList).toEqual([
          <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
        ]);
      });

      it(`should NOT update convertingList nor drawingsConverted if totalDrawingsToConvert is zero`, () => {
        const state = {
          convertingList: [],
          drawingsConverted: [],
          totalDrawingsToConvert: 0,
        };

        const result = drawingsReducer(
          <any>state,
          saveDocumentToConvertError({
            error: '',
            drawingId: 'drawing-id-7',
            fileName: 'test',
            estimateId: 'estimate-id',
          })
        );

        expect(result.drawingsConverted).toEqual([]);
        expect(result.convertingList).toEqual([]);
      });
    });

    describe('beginConversionError', () => {
      it(`should remove the drawing that failed to convert from the conversion list and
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
            },
          ],
        };

        const result = drawingsReducer(<any>state, beginConversionError({ error: '', drawingId: 'drawing-id-7' }));

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: true,
          },
          {
            name: 'drawing-name-7',
            completedSuccessfully: false,
          },
        ]);
        expect(result.convertingList).toEqual([
          <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
        ]);
      });

      it(`should NOT update convertingList nor drawingsConverted if totalDrawingsToConvert is zero`, () => {
        const state = {
          convertingList: [],
          drawingsConverted: [],
          totalDrawingsToConvert: 0,
        };

        const result = drawingsReducer(<any>state, beginConversionError({ error: '', drawingId: 'drawing-id-7' }));

        expect(result.drawingsConverted).toEqual([]);
        expect(result.convertingList).toEqual([]);
      });
    });

    describe('convertDrawingSuccess', () => {
      it(`should remove that drawing from the conversion list and add it to the drawings converted
        list and set completedSuccessfully to true`, () => {
        const state = {
          convertingList: [
            <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
            <Drawing>{ id: 'drawing-id-7', name: 'drawing-name-7', estimateId: 'estimate-id', isConverting: true },
          ],
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
          ],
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
          },
        ]);
        expect(result.convertingList).toEqual([
          <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
        ]);
      });

      it(`should NOT update convertingList nor drawingsConverted if totalDrawingsToConvert is zero`, () => {
        const state = {
          convertingList: [],
          drawingsConverted: [],
          totalDrawingsToConvert: 0,
        };

        const result = drawingsReducer(<any>state, convertDrawingSuccess({ convertId: 'convert-id' }));

        expect(result.drawingsConverted).toEqual([]);
        expect(result.convertingList).toEqual([]);
      });
    });

    describe('convertDrawings', () => {
      it('should set the add to the totalDrawingsToConvert with the value passed in', () => {
        const state = {
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            },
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
          },
        ]);
        expect(result.totalDrawingsToConvert).toEqual(27);
      });
    });

    describe('resetTotalDrawingsToConvert', () => {
      it('should set the totalDrawingsToConvert to 0 if drawing conversion is complete', () => {
        const state = {
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            },
          ],
          totalDrawingsToConvert: 2,
        };

        const result = drawingsReducer(<any>state, resetTotalDrawingsToConvert());

        expect(result.totalDrawingsToConvert).toEqual(0);
      });

      it('should not change the totalDrawingsToConvert if drawing conversion is already in progress', () => {
        const state = {
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            },
          ],
          totalDrawingsToConvert: 22,
        };

        const result = drawingsReducer(<any>state, resetTotalDrawingsToConvert());

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: false,
          },
          {
            name: 'drawing-id-7',
            completedSuccessfully: false,
          },
        ]);
        expect(result.totalDrawingsToConvert).toEqual(22);
      });
    });

    describe('resetDrawingsConverted', () => {
      it('should set the drawingsConverted to an empty array if totalDrawingsToConvert is zero', () => {
        const state = {
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            },
          ],
          totalDrawingsToConvert: 0,
        };

        const result = drawingsReducer(<any>state, resetDrawingsConverted());

        expect(result.drawingsConverted).toEqual([]);
        expect(result.totalDrawingsToConvert).toEqual(0);
      });

      it('should not update drawingsConverted if totalDrawingsToConvert is not zero', () => {
        const state = {
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            },
          ],
          totalDrawingsToConvert: 2,
        };

        const result = drawingsReducer(<any>state, resetDrawingsConverted());

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: false,
          },
          {
            name: 'drawing-id-7',
            completedSuccessfully: false,
          },
        ]);
        expect(result.totalDrawingsToConvert).toEqual(2);
      });
    });

    describe('dismissFailedConversionSummary', () => {
      it('should clear converted drawings summary', () => {
        const state = {
          drawingsConverted: [
            {
              name: 'drawing-1',
              completedSuccessfully: false,
            },
            {
              name: 'drawing-id-7',
              completedSuccessfully: false,
            },
          ],
          totalDrawingsToConvert: 2,
        };
        const result = drawingsReducer(<any>state, dismissFailedConversionSummary());
        expect(result.drawingsConverted).toEqual([]);
        expect(result.totalDrawingsToConvert).toEqual(0);
      });
    });

    describe('drawingsLoaded', () => {
      it('should replace the list of known drawings and update loaded', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
        drawings[0].order = 1000000;
        const action = drawingsLoaded({ drawings: drawings });
        const result: DrawingsState = drawingsReducer(initialState, action);

        expect(result.drawingsList.length).toBe(2);
      });

      it('should filter svg drawings that are already added from conversion list', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
        drawings[0].imagePath = 'domain/drawing-1.svg';
        drawings[1].imagePath = 'domain/drawing-2.svg';
        const state = {
          ...initialState,
          convertingList: [
            <Drawing>{ id: 'drawing-1', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false },
          ],
        };

        const action = drawingsLoaded({ drawings: drawings });
        const result: DrawingsState = drawingsReducer(state, action);

        expect(result.drawingsList.length).toBe(2);
        expect(result.convertingList.length).toEqual(0);
      });

      it('should filter png drawings that are already added from conversion list', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
        drawings[0].imagePath = null;
        drawings[0].pngPath = 'domain/drawing-1.png';
        drawings[1].imagePath = null;
        drawings[1].pngPath = 'domain/drawing-2.png';

        const state = {
          ...initialState,
          convertingList: [
            <Drawing>{ id: 'drawing-1', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false },
          ],
        };

        const action = drawingsLoaded({ drawings: drawings });
        const result = drawingsReducer(state, action);

        expect(result.drawingsList.length).toBe(2);
        expect(result.convertingList.length).toEqual(0);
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
        const state = { ...initialState, selectedId: 'drawing-1' };

        const action = drawingsLoaded({ drawings: drawings });
        const result: DrawingsState = drawingsReducer(state, action);

        expect(result.drawingsList.length).toBe(1);
        expect(result.selectedId).toBe('drawing-1');
      });
    });

    it('refreshDrawingsSuccess - should replace the list of known drawings and filter previous selected ids and next selected ids to include only ids from the drawing list', () => {
      const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];

      const state = {
        ...initialState,
        idsOfDrawingsWithAnnotations: ['drawing-1'],
        nextSelectedIds: ['drawing-2', 'drawing-3'],
        previousSelectedIds: ['drawing-2', 'drawing-3'],
      };

      const action = refreshDrawingsSuccess({ drawings: drawings });
      state.selectedId = drawings[0].id;
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsList.length).toBe(2);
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
      const state = { ...initialState, selectedId: 'drawing-1' };

      const action = refreshDrawingsSuccess({ drawings: drawings });
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsList.length).toBe(1);
      expect(result.selectedId).toBe('drawing-1');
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

    describe('patchDrawing', () => {
      it('should update the drawing with the given changes', () => {
        const drawings = [
          { id: 'drawing-1', name: 'drawing one' },
          { id: 'drawing-2', name: 'drawing two' },
          { id: 'drawing-3', name: 'drawing three' },
        ];

        const result = drawingsReducer(
          { drawingsList: drawings } as DrawingsState,
          patchDrawing({ drawingId: 'drawing-2', patch: { name: 'new name' } })
        );

        expect(result.drawingsList).toEqual([
          { id: 'drawing-1', name: 'drawing one' },
          { id: 'drawing-2', name: 'new name' },
          { id: 'drawing-3', name: 'drawing three' },
        ] as Drawing[]);
      });
    });

    describe('editDrawingNameAndNumberSuccess', () => {
      it('should set correct drawing name and numberText', () => {
        const drawings = [
          { id: 'drawing-1', name: 'drawing one', numberText: 'number one' },
          { id: 'drawing-2', name: 'drawing two', numberText: 'number two' },
          { id: 'drawing-3', name: 'drawing three', numberText: 'number three' },
        ];

        const result = drawingsReducer(
          <DrawingsState>{ drawingsList: drawings },
          editDrawingNameAndNumberSuccess({
            drawingId: 'drawing-2',
            newName: 'new-name',
            newNumberText: 'new-numberText',
          })
        );

        expect(result.drawingsList.length).toBe(3);
        expect(result.drawingsList).toEqual(
          expect.arrayContaining(<Drawing[]>[
            { id: 'drawing-1', name: 'drawing one', numberText: 'number one' },
            { id: 'drawing-2', name: 'new-name', numberText: 'new-numberText' },
            { id: 'drawing-3', name: 'drawing three', numberText: 'number three' },
          ])
        );
      });

      it('should set correct drawing name and numberText when drawing does not have a numberText', () => {
        const drawings = [
          { id: 'drawing-1', name: 'drawing one' },
          { id: 'drawing-2', name: 'drawing two' },
          { id: 'drawing-3', name: 'drawing three' },
        ];

        const result = drawingsReducer(
          <DrawingsState>{ drawingsList: drawings },
          editDrawingNameAndNumberSuccess({
            drawingId: 'drawing-2',
            newName: 'name',
            newNumberText: 'numberText',
          })
        );

        expect(result.drawingsList.length).toBe(3);
        expect(result.drawingsList).toEqual(
          expect.arrayContaining(<Drawing[]>[
            { id: 'drawing-1', name: 'drawing one' },
            { id: 'drawing-2', name: 'name', numberText: 'numberText' },
            { id: 'drawing-3', name: 'drawing three' },
          ])
        );
      });
    });

    describe('editDrawingNameAndNumberError', () => {
      it('should set correct drawing name and numberText', () => {
        const drawings = [
          { id: 'drawing-1', name: 'drawing one', numberText: 'number one' },
          { id: 'drawing-2', name: 'name', numberText: 'numberText' },
          { id: 'drawing-3', name: 'drawing three', numberText: 'number three' },
        ];

        const result = drawingsReducer(
          <DrawingsState>{ drawingsList: drawings },
          editDrawingNameAndNumberError({ drawingId: 'drawing-2', oldName: 'drawing two', oldNumberText: 'number two' })
        );

        expect(result.drawingsList).toEqual(
          expect.arrayContaining(<Drawing[]>[
            { id: 'drawing-1', name: 'drawing one', numberText: 'number one' },
            { id: 'drawing-2', name: 'drawing two', numberText: 'number two' },
            { id: 'drawing-3', name: 'drawing three', numberText: 'number three' },
          ])
        );
      });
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
        expect.arrayContaining(<Drawing[]>[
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
        expect.arrayContaining(<Drawing[]>[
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
        expect.arrayContaining(<Drawing[]>[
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
        expect.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', status: 0 },
          { id: 'drawing-2', status: 1 },
          { id: 'drawing-3', status: 2 },
        ])
      );
    });

    describe('convertDrawingError', () => {
      it(`should remove the drawing that failed to convert from the conversion list and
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
            },
          ],
        };

        const result = drawingsReducer(
          <any>state,
          convertDrawingError({ error: '', convertId: 'drawing-id-7', filename: 'test' })
        );

        expect(result.drawingsConverted).toEqual([
          {
            name: 'drawing-1',
            completedSuccessfully: true,
          },
          {
            name: 'drawing-name-7',
            completedSuccessfully: false,
          },
        ]);
        expect(result.convertingList).toEqual([
          <Drawing>{ id: 'drawing-id-5', name: 'drawing-5', estimateId: 'estimate-id', isConverting: true },
        ]);
      });

      it(`should NOT update convertingList nor drawingsConverted if totalDrawingsToConvert is zero`, () => {
        const state = {
          convertingList: [],
          drawingsConverted: [],
          totalDrawingsToConvert: 0,
        };

        const result = drawingsReducer(
          <any>state,
          convertDrawingError({ error: '', convertId: 'drawing-id-7', filename: 'test' })
        );

        expect(result.drawingsConverted).toEqual([]);
        expect(result.convertingList).toEqual([]);
      });
    });

    describe('loadDrawings', () => {
      it('should not clear drawingsList when estimate is the same', () => {
        const drawings = [
          { id: 'drawing-1', order: 1, rotation: 0 },
          { id: 'drawing-2', order: 2, rotation: 0 },
          { id: 'drawing-3', order: 3, rotation: 0 },
        ];
        const convertingList = [
          <Drawing>{ id: 'drawing-id-2', name: 'drawing-2', estimateId: 'estimate-id', isConverting: true },
        ];
        const state = {
          selectedDrawingScaleId: 'abc',
          drawingsList: drawings,
          estimateId: 'estimate-id',
          totalDrawingsToConvert: 2,
          convertingList: convertingList,
          drawingsConverted: [{ name: 'drawing-1', completedSuccessfully: true }],
        };
        const result = drawingsReducer(<any>state, loadDrawings({ estimateId: 'estimate-id' }));

        expect(result.drawingsList).toEqual(drawings);
        expect(result.selectedDrawingIds).toEqual([]);
        expect(result.totalDrawingsToConvert).toEqual(2);
        expect(result.convertingList).toEqual(convertingList);
        expect(result.drawingsConverted).toEqual([{ name: 'drawing-1', completedSuccessfully: true }]);
      });

      it('should clear drawings to convert when estimate has changed', () => {
        const drawings = [
          { id: 'drawing-1', order: 1, rotation: 0 },
          { id: 'drawing-2', order: 2, rotation: 0 },
          { id: 'drawing-3', order: 3, rotation: 0 },
        ];
        const convertingList = [
          <Drawing>{ id: 'drawing-id-2', name: 'drawing-2', estimateId: 'estimate-id', isConverting: true },
        ];
        const state = {
          selectedDrawingScaleId: 'abc',
          drawingsList: drawings,
          estimateId: 'estimate-id',
          totalDrawingsToConvert: 2,
          convertingList: convertingList,
          drawingsConverted: [{ name: 'drawing-1', completedSuccessfully: true }],
        };
        const result = drawingsReducer(<any>state, loadDrawings({ estimateId: 'estimate-id2' }));

        expect(result.estimateId).toEqual('estimate-id2');
        expect(result.drawingsList).toEqual([]);
        expect(result.selectedDrawingIds).toEqual([]);
        expect(result.totalDrawingsToConvert).toEqual(0);
        expect(result.convertingList).toEqual([]);
        expect(result.drawingsConverted).toEqual([]);
      });
    });

    it('selectDrawing - should set the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: null, selectedDrawingScaleId: 'abc', nextSelectedIds: [], previousSelectedIds: [] };
      const result = drawingsReducer(<any>state, selectDrawing({ drawingId: 'drawing-id' }));
      expect(result.selectedId).toBeTruthy();
    });

    it('selectDrawing - should not change state when the current selected id and id to select are equal', () => {
      const state = { ...initialState, selectedId: 'drawing-1' };
      const result = drawingsReducer(state, selectDrawing({ drawingId: 'drawing-1' }));

      expect(result).toEqual(state);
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
      expect(result.selectedId).toBeFalsy();
    });

    describe('setCurrentDrawingsSelection', () => {
      it('should set selected value of connect folder', () => {
        const state = {
          ...initialState,
          currentDrawingsSelection: { type: DrawingsSelectionOptions.folder, id: 'abc', name: 'abc' },
        };
        const action = setCurrentDrawingsSelection({
          currentDrawingsSelection: { type: DrawingsSelectionOptions.all },
        });
        const result = drawingsReducer(state, action);

        expect(result.currentDrawingsSelection).toEqual({ type: DrawingsSelectionOptions.all });
      });

      it('should return if the value is the same for connected folder', () => {
        const folderValue = { type: DrawingsSelectionOptions.folder, id: 'abc', name: 'abc' };
        const state = {
          ...initialState,
          currentDrawingsSelection: folderValue,
        };
        const action = setCurrentDrawingsSelection({ currentDrawingsSelection: folderValue });
        const result = drawingsReducer(state, action);

        expect(result.currentDrawingsSelection).toEqual(folderValue);
      });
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
      expect(result.selectedDrawingIds).toEqual([]);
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

      const state = {
        ...initialState,
        drawingsList: [
          <any>{ id: '1', hasAnnotations: false },
          <any>{ id: '2', hasAnnotations: false },
          <any>{ id: '3', hasAnnotations: true },
        ],
      };
      const action = getDrawingsWithAnnotationsSuccess({ drawingIds: mockDrawingsWithAnnotations });
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.drawingsList).toEqual(<any>[
        { id: '1', hasAnnotations: true },
        { id: '2', hasAnnotations: true },
        { id: '3', hasAnnotations: false },
      ]);
      expect(result.isLoadDrawingsWithAnnotationsSuccess).toBe(true);
    });

    it('should return the same reference for drawingList if it is not changed', () => {
      const state = {
        ...initialState,
        drawingsList: [
          <any>{ id: '1', hasAnnotations: false },
          <any>{ id: '2', hasAnnotations: false },
          <any>{ id: '3', hasAnnotations: false },
        ],
      };

      const action = getDrawingsWithAnnotationsSuccess({ drawingIds: [] });
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsList).toBe(state.drawingsList);
    });
  });

  describe('sortDrawings', () => {
    it('should set activeSort in state ', () => {
      const action = sortDrawings({ sortOptions: [{ sortBy: 'scale', sortOrder: 'asc' }] });
      const state: DrawingsState = <DrawingsState>{
        activeSort: undefined,
      };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.activeSort[0].sortBy).toBe('scale');
      expect(result.activeSort[0].sortOrder).toBe('asc');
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

  describe('DrawingCommands.syncScaleChange', () => {
    it('should update both scale and scaleId properties via DrawingCommands.syncScaleChange', () => {
      const drawings = [
        { id: 'drawing-1', scale: { id: 'oldScaleId', name: 'Old Scale' }, scaleId: 'oldScaleId' },
        { id: 'drawing-2', scale: { id: 'otherScaleId', name: 'Other Scale' }, scaleId: 'otherScaleId' },
      ] as Drawing[];

      const newScale = { id: 'newScaleId', name: 'New Scale' } as Scale;
      const state = { drawingsList: drawings } as DrawingsState;

      const result = drawingsReducer(state, DrawingCommands.syncScaleChange({ drawingId: 'drawing-1', newScale }));

      expect(result.drawingsList[0].scaleId).toBe('newScaleId');
      expect(result.drawingsList[0].scale).toEqual(newScale);

      expect(result.drawingsList[1].scaleId).toBe('otherScaleId');
      expect(result.drawingsList[1].scale).toEqual({ id: 'otherScaleId', name: 'Other Scale' });
    });
  });
  describe('scaleChange', () => {
    it('should update scale, scaleId and previousScale', () => {
      const previousScale = { id: 'oldScaleId', name: 'Old Scale' } as Scale;
      const activeDrawing = { id: 'drawing-1', scale: previousScale, scaleId: 'oldScaleId' } as Drawing;
      const drawings = [
        activeDrawing,
        { id: 'drawing-2', scale: { id: 'otherScaleId', name: 'Other Scale' }, scaleId: 'otherScaleId' },
      ] as Drawing[];

      const scaleMultiplier = 2;
      const newScale = { id: 'newScaleId', name: 'New Scale' } as Scale;
      const state = { drawingsList: drawings } as DrawingsState;

      const result = drawingsReducer(state, scaleChange({ newScale, drawing: activeDrawing, scaleMultiplier }));

      expect(result.drawingsList[0].scaleId).toBe(newScale.id);
      expect(result.drawingsList[0].scale).toEqual(newScale);
      expect(result.previousScale).toEqual(previousScale);

      expect(result.drawingsList[1].scaleId).toBe('otherScaleId');
      expect(result.drawingsList[1].scale).toEqual({ id: 'otherScaleId', name: 'Other Scale' });
    });
  });

  describe('DrawingCommands.revertScaleChange', () => {
    it('should update scale, scaleId with the values from previous scale from state', () => {
      const previousScale = { id: 'oldScaleId', name: 'Old Scale' } as Scale;
      const activeDrawing = { id: 'drawing-1', scale: previousScale, scaleId: 'oldScaleId' } as Drawing;
      const drawings = [
        activeDrawing,
        { id: 'drawing-2', scale: { id: 'otherScaleId', name: 'Other Scale' }, scaleId: 'otherScaleId' },
      ] as Drawing[];

      const state = { drawingsList: drawings, previousScale: previousScale } as DrawingsState;

      const result = drawingsReducer(state, DrawingCommands.revertScaleChange({ drawingId: activeDrawing.id }));

      expect(result.drawingsList[0].scaleId).toBe(previousScale.id);
      expect(result.drawingsList[0].scale).toEqual(previousScale);
      expect(result.previousScale).toEqual(null);

      expect(result.drawingsList[1].scaleId).toBe('otherScaleId');
      expect(result.drawingsList[1].scale).toEqual({ id: 'otherScaleId', name: 'Other Scale' });
    });
  });

  describe('setDrawingsAutoRenameCheckbox', () => {
    it('should set the autoRenameDrawingsCheckbox value in state', () => {
      const state: DrawingsState = <DrawingsState>{ isAutoRenameEnabled: false };
      const result = drawingsReducer(state, setDrawingsAutoRenameCheckbox({ isAutoRenameEnabled: true }));

      expect(result.isAutoRenameEnabled).toBe(true);
    });
  });

  describe('DrawingCommands.syncScaleChange (direct command)', () => {
    it('should update both scale and scaleId properties directly', () => {
      const drawings = [
        { id: 'drawing-1', scale: { id: 'oldScaleId', name: 'Old Scale' }, scaleId: 'oldScaleId' },
        { id: 'drawing-2', scale: { id: 'otherScaleId', name: 'Other Scale' }, scaleId: 'otherScaleId' },
      ] as Drawing[];

      const newScale = { id: 'newScaleId', name: 'New Scale' } as Scale;
      const state = { drawingsList: drawings } as DrawingsState;

      const result = drawingsReducer(state, DrawingCommands.syncScaleChange({ drawingId: 'drawing-1', newScale }));

      expect(result.drawingsList[0].scaleId).toBe('newScaleId');
      expect(result.drawingsList[0].scale).toEqual(newScale);

      expect(result.drawingsList[1].scaleId).toBe('otherScaleId');
      expect(result.drawingsList[1].scale).toEqual({ id: 'otherScaleId', name: 'Other Scale' });
    });
  });

  describe('TextSearchActions', () => {
    describe('searchDrawing', () => {
      it('should set status to loading and store drawingId and query', () => {
        // Arrange
        const { TextSearchActions } = require('./text-search.actions');
        const state = { ...initialState };

        // Act
        const result = drawingsReducer(state, TextSearchActions.searchDrawing({ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', query: 'pipe' }));

        // Assert
        expect(result.textSearch.status).toBe('loading');
        expect(result.textSearch.drawingId).toBe('drawing-1');
        expect(result.textSearch.query).toBe('pipe');
        expect(result.textSearch.matches).toEqual([]);
        expect(result.textSearch.error).toBeNull();
      });
    });

    describe('searchDrawingSuccess', () => {
      it('should set status to success and store matches', () => {
        // Arrange
        const { TextSearchActions } = require('./text-search.actions');
        const matches = [{ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', boundingBox: [10, 20, 100, 40] as [number, number, number, number] }];
        const state = { ...initialState, textSearch: { ...initialState.textSearch, status: 'loading' as const, drawingId: 'drawing-1', query: 'pipe' } };

        // Act
        const result = drawingsReducer(state, TextSearchActions.searchDrawingSuccess({ drawingId: 'drawing-1', matches }));

        // Assert
        expect(result.textSearch.status).toBe('success');
        expect(result.textSearch.matches).toEqual(matches);
        expect(result.textSearch.error).toBeNull();
      });
    });

    describe('searchDrawingFailure', () => {
      it('should set status to failure, clear matches, and store error', () => {
        // Arrange
        const { TextSearchActions } = require('./text-search.actions');
        const error = new Error('network error');
        const state = { ...initialState, textSearch: { ...initialState.textSearch, status: 'loading' as const } };

        // Act
        const result = drawingsReducer(state, TextSearchActions.searchDrawingFailure({ error }));

        // Assert
        expect(result.textSearch.status).toBe('failure');
        expect(result.textSearch.matches).toEqual([]);
        expect(result.textSearch.error).toBe(error);
      });
    });

    describe('clearTextSearch', () => {
      it('should reset textSearch to idle initial state', () => {
        // Arrange
        const { TextSearchActions } = require('./text-search.actions');
        const matches = [{ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', boundingBox: [10, 20, 100, 40] as [number, number, number, number] }];
        const state = { ...initialState, textSearch: { status: 'success' as const, drawingId: 'drawing-1', query: 'pipe', matches, error: null } };

        // Act
        const result = drawingsReducer(state, TextSearchActions.clearTextSearch());

        // Assert
        expect(result.textSearch.status).toBe('idle');
        expect(result.textSearch.drawingId).toBeNull();
        expect(result.textSearch.query).toBeNull();
        expect(result.textSearch.matches).toEqual([]);
        expect(result.textSearch.error).toBeNull();
      });
    });
  });

  describe('AllDrawingsTextSearchActions', () => {
    describe('countAllDrawings', () => {
      it('should set countStatus to loading and store estimateId and query', () => {
        // Arrange
        const { AllDrawingsTextSearchActions } = require('./text-search.actions');
        const state = { ...initialState };

        // Act
        const result = drawingsReducer(state, AllDrawingsTextSearchActions.countAllDrawings({ estimateId: 'estimate-1', query: 'duct' }));

        // Assert
        expect(result.allDrawingsTextSearch.countStatus).toBe('loading');
        expect(result.allDrawingsTextSearch.estimateId).toBe('estimate-1');
        expect(result.allDrawingsTextSearch.query).toBe('duct');
        expect(result.allDrawingsTextSearch.counts).toEqual([]);
        expect(result.allDrawingsTextSearch.error).toBeNull();
      });
    });

    describe('countAllDrawingsSuccess', () => {
      it('should set countStatus to success and store counts', () => {
        // Arrange
        const { AllDrawingsTextSearchActions } = require('./text-search.actions');
        const counts = [{ drawingId: 'drawing-1', count: 5 }];
        const state = { ...initialState, allDrawingsTextSearch: { ...initialState.allDrawingsTextSearch, countStatus: 'loading' as const } };

        // Act
        const result = drawingsReducer(state, AllDrawingsTextSearchActions.countAllDrawingsSuccess({ counts }));

        // Assert
        expect(result.allDrawingsTextSearch.countStatus).toBe('success');
        expect(result.allDrawingsTextSearch.counts).toEqual(counts);
        expect(result.allDrawingsTextSearch.error).toBeNull();
      });
    });

    describe('countAllDrawingsFailure', () => {
      it('should set countStatus to failure, clear counts, and store error', () => {
        // Arrange
        const { AllDrawingsTextSearchActions } = require('./text-search.actions');
        const error = new Error('timeout');
        const state = { ...initialState, allDrawingsTextSearch: { ...initialState.allDrawingsTextSearch, countStatus: 'loading' as const } };

        // Act
        const result = drawingsReducer(state, AllDrawingsTextSearchActions.countAllDrawingsFailure({ error }));

        // Assert
        expect(result.allDrawingsTextSearch.countStatus).toBe('failure');
        expect(result.allDrawingsTextSearch.counts).toEqual([]);
        expect(result.allDrawingsTextSearch.error).toBe(error);
      });
    });

    describe('searchAllDrawings', () => {
      it('should set searchStatus to loading and store estimateId and query', () => {
        // Arrange
        const { AllDrawingsTextSearchActions } = require('./text-search.actions');
        const state = { ...initialState };

        // Act
        const result = drawingsReducer(state, AllDrawingsTextSearchActions.searchAllDrawings({ estimateId: 'estimate-1', query: 'valve' }));

        // Assert
        expect(result.allDrawingsTextSearch.searchStatus).toBe('loading');
        expect(result.allDrawingsTextSearch.estimateId).toBe('estimate-1');
        expect(result.allDrawingsTextSearch.query).toBe('valve');
        expect(result.allDrawingsTextSearch.results).toEqual([]);
        expect(result.allDrawingsTextSearch.error).toBeNull();
      });
    });

    describe('searchAllDrawingsSuccess', () => {
      it('should set searchStatus to success and store results', () => {
        // Arrange
        const { AllDrawingsTextSearchActions } = require('./text-search.actions');
        const results = [{ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', boundingBox: [10, 20, 100, 40] as [number, number, number, number] }];
        const state = { ...initialState, allDrawingsTextSearch: { ...initialState.allDrawingsTextSearch, searchStatus: 'loading' as const } };

        // Act
        const result = drawingsReducer(state, AllDrawingsTextSearchActions.searchAllDrawingsSuccess({ results }));

        // Assert
        expect(result.allDrawingsTextSearch.searchStatus).toBe('success');
        expect(result.allDrawingsTextSearch.results).toEqual(results);
        expect(result.allDrawingsTextSearch.error).toBeNull();
      });
    });

    describe('searchAllDrawingsFailure', () => {
      it('should set searchStatus to failure, clear results, and store error', () => {
        // Arrange
        const { AllDrawingsTextSearchActions } = require('./text-search.actions');
        const error = new Error('server error');
        const state = { ...initialState, allDrawingsTextSearch: { ...initialState.allDrawingsTextSearch, searchStatus: 'loading' as const } };

        // Act
        const result = drawingsReducer(state, AllDrawingsTextSearchActions.searchAllDrawingsFailure({ error }));

        // Assert
        expect(result.allDrawingsTextSearch.searchStatus).toBe('failure');
        expect(result.allDrawingsTextSearch.results).toEqual([]);
        expect(result.allDrawingsTextSearch.error).toBe(error);
      });
    });

    describe('clearAllDrawingsTextSearch', () => {
      it('should reset allDrawingsTextSearch to idle initial state', () => {
        // Arrange
        const { AllDrawingsTextSearchActions } = require('./text-search.actions');
        const state = {
          ...initialState,
          allDrawingsTextSearch: {
            countStatus: 'success' as const,
            searchStatus: 'success' as const,
            query: 'valve',
            estimateId: 'estimate-1',
            counts: [{ drawingId: 'drawing-1', count: 3 }],
            results: [{ drawingId: 'drawing-1', fileKey: 'path/to/drawing.png', boundingBox: [10, 20, 100, 40] as [number, number, number, number] }],
            error: null,
          },
        };

        // Act
        const result = drawingsReducer(state, AllDrawingsTextSearchActions.clearAllDrawingsTextSearch());

        // Assert
        expect(result.allDrawingsTextSearch.countStatus).toBe('idle');
        expect(result.allDrawingsTextSearch.searchStatus).toBe('idle');
        expect(result.allDrawingsTextSearch.query).toBeNull();
        expect(result.allDrawingsTextSearch.estimateId).toBeNull();
        expect(result.allDrawingsTextSearch.counts).toEqual([]);
        expect(result.allDrawingsTextSearch.results).toEqual([]);
        expect(result.allDrawingsTextSearch.error).toBeNull();
      });
    });
  });
});
