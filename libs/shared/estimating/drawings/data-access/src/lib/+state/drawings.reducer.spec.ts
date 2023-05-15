import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay, Legend, Page } from '@hcworkspace/shared/estimating/drawings/model';
import {
  BeginConversionError,
  CalibratedScaleSaved,
  ClearDrawings,
  ClearSelectedDrawing,
  ClearSelectedDrawingIds,
  ConvertDrawingError,
  ConvertDrawingSuccess,
  DeleteDrawingOverlaySuccess,
  DeleteDrawingsSuccess,
  DeleteDrawingSuccess,
  DownloadDrawingOverlay,
  DownloadDrawingOverlayError,
  DownloadDrawingOverlaySuccess,
  DownloadDrawings,
  DownloadDrawingsError,
  DownloadDrawingsSuccess,
  DownloadDrawingWithAnnotations,
  DownloadDrawingWithAnnotationsError,
  DownloadDrawingWithAnnotationsSuccess,
  DownloadMultipleDrawingOverlays,
  DownloadMultipleDrawingOverlaysError,
  DownloadMultipleDrawingOverlaysSuccess,
  DrawingScalesLoaded,
  DrawingsLoaded,
  EditDrawingName,
  EditDrawingNameError,
  EditDrawingOrder,
  EditDrawingOrderError,
  EditDrawingRotation,
  EditDrawingRotationError,
  EditDrawingScale,
  EditDrawingScaleError,
  EditDrawingStatus,
  EditDrawingStatusError,
  EditMultipleDrawingsScale,
  EditMultipleDrawingsScaleError,
  EditMultipleDrawingsScaleSuccess,
  EffectsInit,
  GetDrawingOverlaysError,
  GetDrawingOverlaysSuccess,
  GetDrawingsWithAnnotations,
  GetDrawingsWithAnnotationsSuccess,
  LoadDrawings,
  NextDrawingSuccess,
  PreviousDrawingSuccess,
  QueryUploadedDrawingsSuccess,
  RefreshDrawingsSuccess,
  ReplaceDrawingOverlaySuccess,
  UpdateDrawingOverlaySuccess,
  RequestUploadDrawingBatch,
  SaveAndSwapDrawingOverlaySuccess,
  SaveDocumentToConvert,
  SaveDocumentToConvertError,
  SaveDrawingOverlaySuccess,
  SaveLegend,
  SelectDrawing,
  SelectDrawingIds,
  SelectDrawingScale,
  SelectNextSelectedDrawing,
  SelectPreviouslySelectedDrawing,
  SetCalibratedDrawingScale,
  SetDrawingHasAnnotations,
  SetDrawingHasNoAnnotations,
  SetDrawingsListFilterText,
  SortDrawings,
  SwapDrawings,
  SwapDrawingsError,
  SwapDrawingsSuccess,
  UnitsOfMeasurementLoaded,
  UploadDrawing,
  UploadDrawingSuccess,
} from './drawings.actions';
import { drawingsReducer, DrawingsState, getDigitalDrawingIdOrDefault, initialState } from './drawings.reducer';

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
    it('EffectsInit - should remove the drawing conversion list', () => {
      const state = { convertingList: [{}] };
      const result = drawingsReducer(<any>state, new EffectsInit());

      expect(result.convertingList).toEqual([]);
    });

    it('EffectsInit - should reset busy', () => {
      const state = { busy: true };
      const result = drawingsReducer(<any>state, new EffectsInit());

      expect(result.busy).toBe(false);
    });

    it('SaveDocumentToConvert - should add a drawing flagged as converting to the drawing conversion list', () => {
      const state = { convertingList: [] };
      const result = drawingsReducer(<any>state, new SaveDocumentToConvert('file-name', 'estimate-id', 'drawing-id'));

      expect(result.convertingList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-id', name: 'file-name', estimateId: 'estimate-id', isConverting: true },
        ])
      );
    });

    it('SaveDocumentToConvertError - should remove the drawing from the conversion list', () => {
      const state = {
        convertingList: [
          <Drawing>{ id: 'not-drawing-id', name: 'not-drawing-name', estimateId: 'estimate-id', isConverting: true },
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
        ],
      };

      const result = drawingsReducer(
        <any>state,
        new SaveDocumentToConvertError('err', 'file-name', 'estimate-id', 'drawing-id')
      );
      expect(result.convertingList).toEqual([
        <Drawing>{ id: 'not-drawing-id', name: 'not-drawing-name', estimateId: 'estimate-id', isConverting: true },
      ]);
    });

    it('BeginConversionError - should remove the drawing from the conversion list', () => {
      const state = {
        convertingList: [
          <Drawing>{ id: 'not-drawing-id', name: 'not-drawing-name', estimateId: 'estimate-id', isConverting: true },
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
        ],
      };

      const result = drawingsReducer(<any>state, new BeginConversionError('err', 'drawing-id'));
      expect(result.convertingList).toEqual([
        <Drawing>{ id: 'not-drawing-id', name: 'not-drawing-name', estimateId: 'estimate-id', isConverting: true },
      ]);
    });

    describe('ConvertDrawingSuccess', () => {
      it('if convertId is null, should remove the first drawing from the conversion list', () => {
        const state = {
          convertingList: [
            <Drawing>{ id: 'not-drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
            <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
          ],
        };

        const result = drawingsReducer(<any>state, new ConvertDrawingSuccess(null));
        expect(result.convertingList).toEqual([
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
        ]);
      });

      it('if convertId is not null, should remove the drawing from the conversion list', () => {
        const state = {
          convertingList: [
            <Drawing>{ id: 'not-drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
            <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
          ],
        };

        const result = drawingsReducer(<any>state, new ConvertDrawingSuccess('drawing-id'));
        expect(result.convertingList).toEqual([
          <Drawing>{ id: 'not-drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true },
        ]);
      });
    });

    describe('DrawingsLoaded', () => {
      it('should replace the list of known drawings and update loaded', () => {
        const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
        drawings[0].order = 1000000;
        const action = new DrawingsLoaded(drawings);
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

        const action = new DrawingsLoaded(drawings);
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

        const action = new DrawingsLoaded(drawings);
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

        const action = new DrawingsLoaded(drawings);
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

        const action = new DrawingsLoaded(drawings);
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

        const action = new DrawingsLoaded(drawings);
        const result: DrawingsState = drawingsReducer(initialState, action);

        expect(result.drawingsList.length).toBe(1);
        expect(result.selectedId).toBe('drawing-1');
        expect(result.loaded).toBe(true);
      });
    });

    it('RefreshDrawingsSuccess - should replace the list of known drawings and filter previous selected ids and next selected ids to include only ids from the drawing list', () => {
      const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2')];
      initialState.idsOfDrawingsWithAnnotations = ['drawing-1'];
      initialState.nextSelectedIds = ['drawing-2', 'drawing-3'];
      initialState.previousSelectedIds = ['drawing-2', 'drawing-3'];

      const action = new RefreshDrawingsSuccess(drawings);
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

    it('RefreshDrawingsSuccess - should add drawing id to selectedId', () => {
      const drawings = [createDrawings('drawing-1')];
      drawings[0].imagePath = 'drawing-1.svg';
      drawings[0].order = 1000000;
      initialState.selectedId = 'drawing-1';

      const action = new RefreshDrawingsSuccess(drawings);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.drawingsList.length).toBe(1);
      expect(result.selectedId).toBe('drawing-1');
      expect(result.loaded).toBe(true);
    });

    it('DeleteDrawingSuccess - should delete the drawing from state', () => {
      const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2'), createDrawings('drawing-3')];
      const nextSelectedIds = ['drawing-1', 'drawing-2', 'drawing-3'];
      const previousSelectedIds = ['drawing-1', 'drawing-2', 'drawing-3'];
      const state: DrawingsState = <DrawingsState>{ drawingsList: drawings, nextSelectedIds, previousSelectedIds };

      const action = new DeleteDrawingSuccess('drawing-2');
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsList.filter((d) => d.id === 'drawing-2')).toEqual([]);
      expect(result.nextSelectedIds.filter((d) => d === 'drawing-2')).toEqual([]);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds.filter((d) => d === 'drawing-2')).toEqual([]);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
    });

    it('DeleteDrawingsSuccess - should delete the drawings from state', () => {
      const drawings = [createDrawings('drawing-1'), createDrawings('drawing-2'), createDrawings('drawing-3')];
      const nextSelectedIds = ['drawing-1', 'drawing-2', 'drawing-3'];
      const previousSelectedIds = ['drawing-1', 'drawing-2', 'drawing-3'];
      const state: DrawingsState = <DrawingsState>{ drawingsList: drawings, nextSelectedIds, previousSelectedIds };

      const action = new DeleteDrawingsSuccess(['drawing-2']);
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsList.filter((d) => d.id === 'drawing-2')).toEqual([]);
      expect(result.nextSelectedIds.filter((d) => d === 'drawing-2')).toEqual([]);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds.filter((d) => d === 'drawing-2')).toEqual([]);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
    });

    it('NextDrawingSuccess - should set the next drawing as the selected drawing', () => {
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

      const result = drawingsReducer(state, new NextDrawingSuccess('drawing-2'));

      expect(result.selectedId).toEqual('drawing-2');
    });

    it('NextDrawingSuccess - should clear the nextSelectedIds and add previous drawingId to previousSelectedIds', () => {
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

      const result = drawingsReducer(<any>state, new NextDrawingSuccess('drawing-2'));

      expect(result.nextSelectedIds).toEqual([]);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds).toEqual(['drawing-1']);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
      expect(result.selectedId).toEqual('drawing-2');
    });

    it('PreviousDrawingSuccess - should set the previous drawing as the selected drawing', () => {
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

      const result = drawingsReducer(state, new PreviousDrawingSuccess('drawing-1'));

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

      const result = drawingsReducer(<any>state, new PreviousDrawingSuccess('drawing-2'));

      expect(result.nextSelectedIds).toEqual([]);
      expect(result.nextSelectedIds).not.toEqual(state.nextSelectedIds);
      expect(result.previousSelectedIds).toEqual(['drawing-1']);
      expect(result.previousSelectedIds).not.toEqual(state.previousSelectedIds);
      expect(result.selectedId).toEqual('drawing-2');
    });

    describe('SelectPreviouslySelectedDrawing', () => {
      it('should add current drawingId to nextSelectedIds and remove it from previousSelectedIds', () => {
        const state = {
          selectedId: 'drawing-4',
          nextSelectedIds: [],
          previousSelectedIds: ['drawing-1', 'drawing-2', 'drawing-3'],
        } as DrawingsState;

        const result = drawingsReducer(<any>state, new SelectPreviouslySelectedDrawing());

        expect(result.nextSelectedIds).toEqual(['drawing-4']);
        expect(result.previousSelectedIds).toEqual(['drawing-1', 'drawing-2']);
        expect(result.selectedId).toEqual('drawing-3');
      });

      it('should return current drawingId if previousSelectedIds is empty', () => {
        const state = { selectedId: 'drawing-1', nextSelectedIds: [], previousSelectedIds: [] } as DrawingsState;

        const result = drawingsReducer(<any>state, new SelectPreviouslySelectedDrawing());

        expect(result.selectedId).toEqual('drawing-1');
      });
    });

    describe('SelectNextSelectedDrawing', () => {
      it('should add current drawingId to previousSelectedIds and remove it from nextSelectedIds', () => {
        const state = {
          selectedId: 'drawing-4',
          nextSelectedIds: ['drawing-1', 'drawing-2', 'drawing-3'],
          previousSelectedIds: [],
        } as DrawingsState;

        const result = drawingsReducer(<any>state, new SelectNextSelectedDrawing());

        expect(result.nextSelectedIds).toEqual(['drawing-1', 'drawing-2']);
        expect(result.previousSelectedIds).toEqual(['drawing-4']);
        expect(result.selectedId).toEqual('drawing-3');
      });

      it('should return current drawingId if nextSelectedIds is empty', () => {
        const state = { selectedId: 'drawing-1', nextSelectedIds: [], previousSelectedIds: [] } as DrawingsState;

        const result = drawingsReducer(<any>state, new SelectNextSelectedDrawing());

        expect(result.selectedId).toEqual('drawing-1');
      });
    });

    it('EditDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'drawing two' },
        { id: 'drawing-3', name: 'drawing three' },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        new EditDrawingName('drawing-2', 'new name', 'drawing two')
      );

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', name: 'drawing one' },
          { id: 'drawing-2', name: 'new name' },
          { id: 'drawing-3', name: 'drawing three' },
        ])
      );
    });

    it('RevertDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'new name' },
        { id: 'drawing-3', name: 'drawing three' },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        new EditDrawingNameError('drawing-2', 'drawing two')
      );

      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', name: 'drawing one' },
          { id: 'drawing-2', name: 'drawing two' },
          { id: 'drawing-3', name: 'drawing three' },
        ])
      );
    });

    it('EditDrawingStatus - should set correct drawing status', () => {
      const drawings = [
        { id: 'drawing-1', status: 0 },
        { id: 'drawing-2', status: 1 },
        { id: 'drawing-3', status: 2 },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        new EditDrawingStatus('drawing-2', 1, 2)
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
        new EditDrawingStatusError('drawing-2', 1)
      );

      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', status: 0 },
          { id: 'drawing-2', status: 1 },
          { id: 'drawing-3', status: 2 },
        ])
      );
    });

    it('EditDrawingOrder - should set drawing order to the specified new order, for the correct drawing', () => {
      const drawings = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        new EditDrawingOrder('drawing-2', 0.5, 2)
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

    it('ConvertDrawingError - should remove the drawing from the conversion list', () => {
      const state = {
        convertingList: [
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false },
        ],
      };

      const result = drawingsReducer(<any>state, new ConvertDrawingError('error', 'drawing-id', 'filename.pdf'));
      expect(result.convertingList).toEqual([]);
    });

    it('LoadDrawings - should clear the selected scale id ', () => {
      const state = { selectedDrawingScaleId: 'abc' };
      const result = drawingsReducer(<any>state, new LoadDrawings('estimate-id'));
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedDrawingIds).toEqual([]);
    });

    it('SelectDrawing - should set the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: null, selectedDrawingScaleId: 'abc', nextSelectedIds: [], previousSelectedIds: [] };
      const result = drawingsReducer(<any>state, new SelectDrawing('drawing-id'));
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedId).toBeTruthy();
    });

    it('SelectDrawing - should not change state when the current selected id and id to select are equal', () => {
      initialState.selectedId = 'drawing-1';
      const result = drawingsReducer(initialState, new SelectDrawing('drawing-1'));

      expect(result).toEqual(initialState);
    });

    it('SelectDrawing - should clear the nextSelectedIds and add previous drawingId to previousSelectedIds', () => {
      const state = { selectedId: 'drawing-1', nextSelectedIds: ['drawing-2', 'drawing-3'], previousSelectedIds: [] };
      const result = drawingsReducer(<any>state, new SelectDrawing('drawing-4'));
      expect(result.nextSelectedIds).toEqual([]);
      expect(result.previousSelectedIds).toEqual(['drawing-1']);
      expect(result.selectedId).toEqual('drawing-4');
    });

    it('ClearSelectedDrawing - should clear the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: 'abc', selectedDrawingScaleId: 'abc' };
      const result = drawingsReducer(<any>state, new ClearSelectedDrawing());
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedId).toBeFalsy();
    });

    it('ClearDrawings - should clear the drawings list, previous selected ids, next selected ids, selected scale id, selected drawing id and set loaded to false, selectedId to null ', () => {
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

      const result = drawingsReducer(<any>state, new ClearDrawings());

      expect(result.drawingsList).toEqual([]);
      expect(result.nextSelectedIds).toEqual([]);
      expect(result.previousSelectedIds).toEqual([]);
      expect(result.selectedDrawingScaleId).toBeNull();
      expect(result.selectedDrawingIds).toEqual([]);
      expect(result.loaded).toBeFalsy();
      expect(result.selectedId).toBeNull();
    });

    it('EditDrawingRotation - should set rotation to new rotation', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 },
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, new EditDrawingRotation('drawing-1', 180, 0));
      expect(result.drawingsList[0].rotation).toBe(180);
    });

    it('EditDrawingRotationError - should set rotation to old rotation', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 180 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 },
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, new EditDrawingRotationError('drawing-1', 0));
      expect(result.drawingsList[0].rotation).toBe(0);
    });

    it('EditDrawingScale - should set scale to new scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'a' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' },
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, new EditDrawingScale('drawing-1', <Scale>{ id: 'b' }, 'a'));
      expect(result.drawingsList[0].scaleId).toBe('b');
    });

    it('EditDrawingScaleError - should set scale to old scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'b' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' },
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, new EditDrawingScaleError('drawing-1', 'a'));
      expect(result.drawingsList[0].scaleId).toBe('a');
    });

    it('EditMultipleDrawingsScale - should set the scale on multiple drawings', () => {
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
        new EditMultipleDrawingsScale(['drawing-1', 'drawing-3'], <Scale>{ id: 'a', name: 'a' })
      );

      expect(result).toEqual(expected);
    });

    it('EditMultipleDrawingsScaleSuccess - should set the busy flag to false', () => {
      const state = { busy: true };
      const result = drawingsReducer(<any>state, new EditMultipleDrawingsScaleSuccess());

      expect(result).toEqual(<any>{ busy: false });
    });

    it('EditMultipleDrawingsScaleError - should set the busy flag to false', () => {
      const state = { busy: true };
      const result = drawingsReducer(<any>state, new EditMultipleDrawingsScaleError());

      expect(result).toEqual(<any>{ busy: false });
    });

    it('RevertDrawingOrder - should set the drawing order to the specified previous value, for the correct drawing', () => {
      const drawings = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 0.5 },
        { id: 'drawing-3', order: 3 },
      ];

      const result = drawingsReducer(
        <DrawingsState>{ drawingsList: drawings },
        new EditDrawingOrderError('drawing-2', 2)
      );

      expect(result.drawingsList).toEqual(
        jasmine.arrayContaining(<Drawing[]>[
          { id: 'drawing-1', order: 1 },
          { id: 'drawing-2', order: 2 },
          { id: 'drawing-3', order: 3 },
        ])
      );
    });

    it('DrawingScalesLoaded - should replace the scales and update scales loaded', () => {
      const scales = <Scale[]>[{ id: 'abc' }, { id: 'def' }];
      const action = new DrawingScalesLoaded(scales);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.scales.length).toBe(2);
      expect(result.scalesLoaded).toBe(true);
    });

    it('SelectDrawingScale - should set the selected drawing scale ID', () => {
      const expected = 'def';
      const state = { selectedDrawingScaleId: 'abc' };
      const action = new SelectDrawingScale(expected);
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.selectedDrawingScaleId).toEqual(expected);
    });

    it('SetCalibratedDrawingScale - should set the calibrated scale', () => {
      const expected = 'def';
      const state = { calibratedDrawingScale: { id: 'abc' } };
      const action = new SetCalibratedDrawingScale(<Scale>{ id: expected });
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.calibratedDrawingScale.id).toEqual(expected);
    });

    it('CalibratedScaleSaved - should add the scale to the list of scales', () => {
      const expected1 = 'ghi';
      const expected2 = 'def';
      const currentScales = [{ drawingId: 'abc' }, { drawingId: expected2 }, { drawingId: 'mno' }];
      const newScale = <any>{ id: expected1, drawingId: expected1 };
      const state = {
        scales: currentScales,
        selectedId: expected2,
        selectedDrawingScaleId: 'jkl',
      };
      const action = new CalibratedScaleSaved(newScale);
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.scales.length).toEqual(3);
      expect(result.selectedDrawingScaleId).toEqual(expected1);
      expect(result.scales.some((scale) => scale.drawingId === expected2)).toEqual(false);
    });

    it('SaveLegend - should set legend on drawing', () => {
      const drawingsList = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'a' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' },
      ] as Drawing[];
      const state = { drawingsList } as DrawingsState;

      const result = drawingsReducer(state, new SaveLegend('drawing-1', { active: true } as Legend));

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

    it('UnitsOfMeasurementLoaded - should set the UOMS and update scales loaded', () => {
      const uoms: any = [{ id: 'abc' }, { id: 'abc' }];
      const action = new UnitsOfMeasurementLoaded(uoms);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.uoms.length).toBe(2);
      expect(result.scalesLoaded).toBe(true);
    });

    it('SelectDrawingIds - should set the selectedDrawingIds', () => {
      const drawingIds: string[] = ['drawing-id-1', 'drawing-id-2'];
      const action = new SelectDrawingIds(drawingIds);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.selectedDrawingIds.length).toBe(2);
    });

    it('RequestUploadDrawingBatch - should set pendingConversions & conversionResults as empty', () => {
      const uploadRequest = {
        convertTo: 'png',
        files: [new File([], 'dummy-filename')],
        estimateId: 'dummy-estimateId',
      };

      const state = {
        pendingConversions: [],
        conversionResults: [],
      };

      const result = drawingsReducer(<any>state, new RequestUploadDrawingBatch(uploadRequest));
      expect(result.pendingConversions).toEqual([]);
      expect(result.conversionResults).toEqual([]);
    });

    it('UploadDrawing - should set pendingConversions as the response', () => {
      const response = {
        conversionId: 'dummy-conversionId',
        metadata: null,
        sharedUploadUrl: 'dummy-sharedUploadUrl',
        uploaded: true,
        converted: false,
      };
      const files = [new File([], 'dummy-filename')];

      const state = {
        pendingConversions: [],
        conversionResults: [],
      };

      const action = new UploadDrawing([response], files);
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.pendingConversions).toEqual([response]);
    });

    describe('UploadDrawingSuccess', () => {
      it('UploadDrawingSuccess - should not update pendingConversions with the response if the upload url differs', () => {
        const initialList = [
          {
            conversionId: 'dummy-conversionId',
            metadata: null,
            sharedUploadUrl: 'dummy-sharedUploadUrl',
            uploaded: false,
            converted: false,
          },
        ];

        const updatedList = [
          {
            url: 'different-dummy-sharedUploadUrl',
            ok: true,
          },
        ];

        const expected = [
          {
            conversionId: 'dummy-conversionId',
            metadata: null,
            sharedUploadUrl: 'different-dummy-sharedUploadUrl',
            uploaded: true,
            converted: false,
          },
        ];

        const state = {
          pendingConversions: initialList,
          conversionResults: [],
        };

        const action = new UploadDrawingSuccess(updatedList);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.pendingConversions).not.toEqual(expected);
      });

      it('UploadDrawingSuccess - should not update pendingConversions with the response if file.ok is false', () => {
        const initialList = [
          {
            conversionId: 'dummy-conversionId',
            metadata: null,
            sharedUploadUrl: 'dummy-sharedUploadUrl',
            uploaded: false,
            converted: false,
          },
        ];

        const updatedList = [
          {
            url: 'dummy-sharedUploadUrl',
            ok: false,
          },
        ];

        const expected = [
          {
            conversionId: 'dummy-conversionId',
            metadata: null,
            sharedUploadUrl: 'different-dummy-sharedUploadUrl',
            uploaded: true,
            converted: false,
          },
        ];

        const state = {
          pendingConversions: initialList,
          conversionResults: [],
        };

        const action = new UploadDrawingSuccess(updatedList);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.pendingConversions).not.toEqual(expected);
      });

      it('UploadDrawingSuccess - should update pendingConversions with the response', () => {
        const initialList = [
          {
            conversionId: 'dummy-conversionId',
            metadata: null,
            sharedUploadUrl: 'dummy-sharedUploadUrl',
            uploaded: false,
            converted: false,
          },
        ];

        const updatedList = [
          {
            url: 'dummy-sharedUploadUrl',
            ok: true,
          },
        ];

        const expected = [
          {
            conversionId: 'dummy-conversionId',
            metadata: null,
            sharedUploadUrl: 'dummy-sharedUploadUrl',
            uploaded: true,
            converted: false,
          },
        ];

        const state = {
          pendingConversions: initialList,
          conversionResults: [],
        };

        const action = new UploadDrawingSuccess(updatedList);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.pendingConversions).toEqual(expected);
      });
    });

    describe('SetDrawingHasAnnotations', () => {
      it('should set hasAnnotations to true for drawing specified by action.drawingId', () => {
        const state = {
          drawingsList: [
            { id: 'other-drawingId', hasAnnotations: false },
            { id: 'another-drawingId', hasAnnotations: true },
            { id: 'test-drawingId', hasAnnotations: false },
          ] as Drawing[],
          idsOfDrawingsWithAnnotations: ['another-drawingId'],
        } as DrawingsState;

        const result = drawingsReducer(state, new SetDrawingHasAnnotations('test-drawingId'));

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

        const result = drawingsReducer(state, new SetDrawingHasAnnotations('test-drawingId'));

        expect(result).toBe(state);
      });
    });

    describe('SetDrawingHasNoAnnotations', () => {
      it('should set hasAnnotations to false for drawing specified by action.drawingId', () => {
        const state = {
          drawingsList: [
            { id: 'other-drawingId', hasAnnotations: false },
            { id: 'another-drawingId', hasAnnotations: true },
            { id: 'test-drawingId', hasAnnotations: true },
          ] as Drawing[],
          idsOfDrawingsWithAnnotations: ['another-drawingId', 'test-drawingId'],
        } as DrawingsState;

        const result = drawingsReducer(state, new SetDrawingHasNoAnnotations('test-drawingId'));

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

        const result = drawingsReducer(state, new SetDrawingHasNoAnnotations('test-drawingId'));

        expect(result).toBe(state);
      });
    });

    describe('QueryUploadedDrawingsSuccess', () => {
      const now = Date.now();

      const page1: Page = {
        conversionId: 'dummy-conversionId',
        converted: true,
        drawingId: '',
        estimateId: 'dummy-estimateId',
        expectedPages: 2,
        id: '',
        uploaded: new Date(now),
        modified: new Date(now + 5 * 1000),
        pageNumber: 1,
        storageName: '',
        userId: '',
        fileName: '',
      };

      const page2: Page = {
        conversionId: 'dummy-conversionId',
        converted: true,
        drawingId: '',
        estimateId: 'dummy-estimateId',
        expectedPages: 2,
        id: '',
        uploaded: new Date(now),
        modified: new Date(now + 5 * 1000),
        pageNumber: 2,
        storageName: '',
        userId: '',
        fileName: '',
      };

      const expectedConversionResultPages = {
        conversionId: page1.conversionId,
        converted: true,
        drawingId: page1.drawingId,
        estimateId: page1.estimateId,
        expectedPageCount: page1.expectedPages,
        fileName: page1.fileName,
        id: page1.conversionId,
        modified: page1.modified,
        pageCount: 2,
        pages: [page1, page2],
        started: page1.uploaded,
        storageName: page1.storageName,
        totalConversionSeconds: 5,
        userId: page1.userId,
      };

      it('QueryUploadedDrawingsSuccess - should exit if the action response is null', () => {
        const state = {
          pendingConversions: [],
          conversionResults: [],
        };

        const action = new QueryUploadedDrawingsSuccess(null);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.conversionResults).toEqual(state.conversionResults);
      });

      it('QueryUploadedDrawingsSuccess - should exit if the action response is empty', () => {
        const state = {
          pendingConversions: [],
          conversionResults: [],
        };

        const action = new QueryUploadedDrawingsSuccess([]);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.conversionResults).toEqual(state.conversionResults);
      });

      it('QueryUploadedDrawingsSuccess - should update conversionResults with the response - pages partially converted', () => {
        const expected = [
          {
            conversionId: page1.conversionId,
            converted: false,
            drawingId: page1.drawingId,
            estimateId: page1.estimateId,
            expectedPageCount: page1.expectedPages,
            fileName: page1.fileName,
            id: page1.conversionId,
            modified: undefined,
            pageCount: 1,
            pages: [page1],
            started: page1.uploaded,
            storageName: page1.storageName,
            totalConversionSeconds: -1,
            userId: page1.userId,
          },
        ];

        const state = {
          pendingConversions: [],
          conversionResults: [],
        };

        const action = new QueryUploadedDrawingsSuccess([page1]);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.conversionResults).toEqual(expected);
      });

      it('QueryUploadedDrawingsSuccess - should update conversionResults with the response - all pages converted', () => {
        const expected = [expectedConversionResultPages];

        const state = {
          pendingConversions: [],
          conversionResults: [],
        };

        const action = new QueryUploadedDrawingsSuccess([page1, page2]);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.conversionResults).toEqual(expected);
      });

      it('QueryUploadedDrawingsSuccess - should update conversionResults with the response by updating existing record', () => {
        const expected = [expectedConversionResultPages];

        const state = {
          pendingConversions: [],
          conversionResults: [
            {
              conversionId: page1.conversionId,
              converted: false,
              drawingId: page1.drawingId,
              estimateId: page1.estimateId,
              expectedPageCount: page1.expectedPages,
              fileName: page1.fileName,
              id: page1.conversionId,
              modified: page1.modified,
              pageCount: 1,
              pages: [page1, page2],
              started: page1.uploaded,
              storageName: page1.storageName,
              totalConversionSeconds: -1,
              userId: page1.userId,
            },
          ],
        };

        const action = new QueryUploadedDrawingsSuccess([page2, page1]);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.conversionResults).toEqual(expected);
      });
    });
  });

  it('ClearSelectedDrawingIds - should clear the selected drawing Ids and clear selectedDrawingScaleId', () => {
    const state = { selectedDrawingIds: 'abc', selectedDrawingScaleId: 'abc' };
    const result = drawingsReducer(<any>state, new ClearSelectedDrawingIds());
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
      const action = new GetDrawingsWithAnnotations('foo42');

      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isLoadDrawingsWithAnnotationsSuccess).toBe(false);
    });
  });

  describe('getDrawingsWithAnnotationsSuccess', () => {
    it('should set drawingsWithAnnotations in state if getDrawingsWithAnnotationsSuccess action is executed', () => {
      const mockdrawingsWithAnnotations: string[] = ['1', '2'];
      initialState.drawingsList = [
        <any>{ id: '1', hasAnnotations: false },
        <any>{ id: '2', hasAnnotations: false },
        <any>{ id: '3', hasAnnotations: true },
      ];
      const action = new GetDrawingsWithAnnotationsSuccess(mockdrawingsWithAnnotations);
      const result: DrawingsState = drawingsReducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.drawingsList).toEqual(<any>[
        { id: '1', hasAnnotations: true },
        { id: '2', hasAnnotations: true },
        { id: '3', hasAnnotations: false },
      ]);
      expect(result.isLoadDrawingsWithAnnotationsSuccess).toBe(true);
    });
  });

  describe('SwapDrawingsSuccess', () => {
    it('should set isDrawingSwapComplete to be true', () => {
      const state: DrawingsState = <DrawingsState>{ isDrawingSwapComplete: false };
      const action = new SwapDrawingsSuccess();

      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDrawingSwapComplete).toBe(true);
    });
  });

  describe('SwapDrawingsError', () => {
    it('should set isDrawingSwapError to be true', () => {
      const state: DrawingsState = <DrawingsState>{ isDrawingSwapError: false };
      const action = new SwapDrawingsError();

      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDrawingSwapError).toBe(true);
    });
  });

  describe('SwapDrawings', () => {
    it('should set isDrawingSwapComplete and isDrawingSwapError to false', () => {
      const originalDrawingId = 'originalId';
      const revisedDrawingId = 'revisedId';
      const newOriginalName = 'origname_OLD';
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const state: DrawingsState = <DrawingsState>{ isDrawingSwapComplete: true, isDrawingSwapError: true };
      const action = new SwapDrawings(originalDrawingId, revisedDrawingId, newOriginalName, transformMatrix);

      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDrawingSwapComplete).toBe(false);
      expect(result.isDrawingSwapError).toBe(false);
    });
  });

  describe('SortDrawings', () => {
    it('should set activeSort in state ', () => {
      const action = new SortDrawings('scale', 'asc');
      const state: DrawingsState = <DrawingsState>{
        activeSort: undefined,
      };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.activeSort.sortBy).toBe('scale');
      expect(result.activeSort.sortOrder).toBe('asc');
    });
  });

  describe('downloadDrawings', () => {
    it('should set busy to true', () => {
      const drawingIds = ['drawing-1'];
      const action = new DownloadDrawings(drawingIds);
      const state: DrawingsState = <DrawingsState>{ busy: false };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.busy).toBe(true);
    });
  });

  describe('downloadDrawingsSuccess', () => {
    it('should set busy to false', () => {
      const action = new DownloadDrawingsSuccess();
      const state: DrawingsState = <DrawingsState>{ busy: true };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.busy).toBe(false);
    });
  });

  describe('downloadDrawingsError', () => {
    it('should set busy to false', () => {
      const action = new DownloadDrawingsError();
      const state: DrawingsState = <DrawingsState>{ busy: true };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.busy).toBe(false);
    });
  });

  describe('downloadDrawingWithAnnotations', () => {
    it('should set busy to true', () => {
      const action = new DownloadDrawingWithAnnotations('drawing-id', [
        { id: 'annotation-group-id' } as AnnotationGroup,
      ]);
      const state: DrawingsState = <DrawingsState>{ busy: false };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.busy).toBe(true);
    });
  });

  describe('downloadDrawingWithAnnotationsSuccess', () => {
    it('should set busy to false', () => {
      const action = new DownloadDrawingWithAnnotationsSuccess();
      const state: DrawingsState = <DrawingsState>{ busy: true };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.busy).toBe(false);
    });
  });

  describe('downloadDrawingWithAnnotationsError', () => {
    it('should set busy to false', () => {
      const action = new DownloadDrawingWithAnnotationsError();
      const state: DrawingsState = <DrawingsState>{ busy: true };
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.busy).toBe(false);
    });
  });

  describe('SetDrawingsListFilterText', () => {
    it('should set drawingsListFilterText in state', () => {
      const action = new SetDrawingsListFilterText('searchText');
      const state: DrawingsState = <DrawingsState>{ drawingsListFilterText: 'initialText' };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsListFilterText).toEqual('searchText');
    });

    it('should set drawingsListFilterText in state with empty string if undefined text', () => {
      const action = new SetDrawingsListFilterText(undefined);
      const state: DrawingsState = <DrawingsState>{ drawingsListFilterText: 'initialText' };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingsListFilterText).toEqual('');
    });
  });

  describe('SaveDrawingOverlaySuccess', () => {
    it('should add item to drawingOverlayList in state', () => {
      const action = new SaveDrawingOverlaySuccess({ name: 'Test' } as DrawingOverlay);
      const state: DrawingsState = <DrawingsState>{ drawingOverlayList: [] };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual([{ name: 'Test' } as DrawingOverlay]);
    });
  });

  describe('SaveAndSwapDrawingOverlaySuccess', () => {
    it('should set the list of overlays for the estimate', () => {
      const action = new SaveAndSwapDrawingOverlaySuccess(<any>[{ id: '789456' },{ id: '56781' }]);
      const state: DrawingsState = <DrawingsState>{ drawingOverlayList: [{id: "12345"}] };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual(<any>[{ id: '789456' },{ id: '56781' }]);
    });
  });

  describe('GetDrawingOverlaysSuccess', () => {
    it('should populate drawingOverlayList in state', () => {
      const mockOverlays = [{ name: 'fake' } as DrawingOverlay, { name: 'fake-2' } as DrawingOverlay];

      const action = new GetDrawingOverlaysSuccess(mockOverlays);
      const state: DrawingsState = <DrawingsState>{ drawingOverlayList: [] };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual(mockOverlays);
    });
  });

  describe('GetDrawingOverlaysError', () => {
    it('should clear the drawingOverlayList in state', () => {
      const action = new GetDrawingOverlaysError('');
      const state: DrawingsState = <DrawingsState>{
        drawingOverlayList: [{ name: 'fake' } as DrawingOverlay, { name: 'fake-2' } as DrawingOverlay],
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual([]);
    });
  });

  describe('ReplaceDrawingOverlaySuccess', () => {
    it('should replace the overlay that has the same initial and revised drawing ida overlay from state', () => {
      const action = new ReplaceDrawingOverlaySuccess( { id: '789', name: 'fake_new', initialDrawingId: "DRAW_1", revisedDrawingId: "DRAW_2" } as DrawingOverlay);
      const state: DrawingsState = <DrawingsState>{
        drawingOverlayList: [
          { id: '123', name: 'fake', initialDrawingId: "DRAW_1", revisedDrawingId: "DRAW_2" } as DrawingOverlay,
          { id: '456', name: 'fake-2' } as DrawingOverlay,
        ],
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual( [
        { id: '456', name: 'fake-2' } as DrawingOverlay,
        { id: '789', name: 'fake_new', initialDrawingId: "DRAW_1", revisedDrawingId: "DRAW_2" } as DrawingOverlay,
      ]);
    });
  });

  describe('UpdateDrawingOverlaySuccess', () => {
    it('should update the overlay that has the same id overlay from state', () => {
      const action = new UpdateDrawingOverlaySuccess( { id: '789', name: 'fake_new', initialDrawingId: "DRAW_1", revisedDrawingId: "DRAW_2" } as DrawingOverlay);
      const state: DrawingsState = <DrawingsState>{
        drawingOverlayList: [
          { id: '789', name: 'fake', initialDrawingId: "DRAW_1", revisedDrawingId: "DRAW_2" } as DrawingOverlay,
          { id: '456', name: 'fake-2' } as DrawingOverlay,
        ],
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.drawingOverlayList).toEqual( [
        { id: '789', name: 'fake_new', initialDrawingId: "DRAW_1", revisedDrawingId: "DRAW_2" } as DrawingOverlay,
        { id: '456', name: 'fake-2' } as DrawingOverlay,
      ]);
    });
  });

  describe('DeleteDrawingOverlaySuccess', () => {
    it('should remove the deleted overlay from state', () => {
      const action = new DeleteDrawingOverlaySuccess('456');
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

  describe('DownloadDrawingOverlay', () => {
    it('should set isDownloadDrawingOverlayInProgress to true ', () => {
      const action = new DownloadDrawingOverlay(null);
      const state: DrawingsState = <DrawingsState>{
        isDownloadDrawingOverlayInProgress: false
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDownloadDrawingOverlayInProgress).toBe(true);
    });
  });

  describe('DownloadDrawingOverlaySuccess', () => {
    it('should set isDownloadDrawingOverlayInProgress to false ', () => {
      const action = new DownloadDrawingOverlaySuccess();
      const state: DrawingsState = <DrawingsState>{
        isDownloadDrawingOverlayInProgress: true
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDownloadDrawingOverlayInProgress).toBe(false);
    });
  });

  describe('DownloadDrawingOverlayError', () => {
    it('should set isDownloadDrawingOverlayInProgress to false ', () => {
      const action = new DownloadDrawingOverlayError(null);
      const state: DrawingsState = <DrawingsState>{
        isDownloadDrawingOverlayInProgress: true
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDownloadDrawingOverlayInProgress).toBe(false);
    });
  });

  describe('DownloadMultipleDrawingOverlays', () => {
    it('should set isDownloadDrawingOverlayInProgress to true ', () => {
      const action = new DownloadMultipleDrawingOverlays(null);
      const state: DrawingsState = <DrawingsState>{
        isDownloadDrawingOverlayInProgress: false
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDownloadDrawingOverlayInProgress).toBe(true);
    });
  });

  describe('DownloadMultipleDrawingOverlaysSuccess', () => {
    it('should set isDownloadDrawingOverlayInProgress to false ', () => {
      const action = new DownloadMultipleDrawingOverlaysSuccess();
      const state: DrawingsState = <DrawingsState>{
        isDownloadDrawingOverlayInProgress: true
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDownloadDrawingOverlayInProgress).toBe(false);
    });
  });

  describe('DownloadMultipleDrawingOverlaysError', () => {
    it('should set isDownloadDrawingOverlayInProgress to false ', () => {
      const action = new DownloadMultipleDrawingOverlaysError(null);
      const state: DrawingsState = <DrawingsState>{
        isDownloadDrawingOverlayInProgress: true
      };
      const result: DrawingsState = drawingsReducer(state, action);

      expect(result.isDownloadDrawingOverlayInProgress).toBe(false);
    });
  });
});
