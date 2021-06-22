import { DrawingsLoaded, EditDrawingName, EditDrawingNameError, ConvertDrawing, ConvertDrawingSuccess, DeleteDrawing, LoadDrawings, EffectsInit, EditDrawingOrder, EditDrawingOrderError, ConvertDrawingError, SelectDrawing, ClearSelectedDrawing, EditDrawingRotation, EditDrawingRotationError, EditDrawingScale, EditDrawingScaleError, DrawingScalesLoaded, SelectDrawingScale, SetCalibratedDrawingScale, CalibratedScaleSaved, UnitsOfMeasurementLoaded, SelectDrawingIds, ClearSelectedDrawingIds, RequestUploadDrawingBatch, UploadDrawing, UploadDrawingSuccess, QueryUploadedDrawingsSuccess } from './drawings.actions';
import {
  DrawingsState,
  initialState,
  drawingsReducer,
} from './drawings.reducer';
import { Drawing } from '../models/drawing-model';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Page } from '../models/conversion-result';



describe('Drawings Reducer', () => {
  let createDrawings;

  beforeEach(() => {
    createDrawings = (id: string, name = ''): Drawing => (<any>{
      id: id,
      name: name
    });

    const mockStateService: StateService = {
      selectedEstimateId$: of('estimate-id-1')
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useFactory: () => mockStateService }
      ]
    });
  });

  describe('valid Drawings actions ', () => {
    it('EffectsInit - should remove the drawing conversion list', () => {
      const state = { convertingList: [{}] }
      const result = drawingsReducer(<any>state, new EffectsInit());

      expect(result.convertingList).toEqual([]);
    });

    it('ConvertDrawing - should add a drawing flagged as converting to the drawing conversion list', () => {
      const state = { convertingList: [] }
      const result = drawingsReducer(<any>state, new ConvertDrawing('drawing-id', 'drawing-name', 'estimate-id', 'user-id'));

      expect(result.convertingList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true }
      ]));
    });

    it('DrawingConvertSuccess - should remove the drawing from the conversion list', () => {
      const state = {
        convertingList: [
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false }
        ]
      };

      const result = drawingsReducer(<any>state, new ConvertDrawingSuccess('drawing-id'));
      expect(result.convertingList).toEqual([]);
    });

    it('DrawingsLoaded - should replace the list of known drawings and update loaded', () => {
      const drawings = [
        createDrawings('drawing-1'),
        createDrawings('drawing-2')
      ];
      const action = new DrawingsLoaded(drawings);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.drawingsList.length).toBe(2);
      expect(result.loaded).toBe(true);
    });

    it('DeleteDrawing - should delete the drawing from state', () => {

      const drawings = [
        createDrawings('drawing-1'),
        createDrawings('drawing-2'),
        createDrawings('drawing-3')
      ];

      const state: DrawingsState = <DrawingsState>{ drawingsList: drawings };
      const action = new DeleteDrawing('drawing-2');
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.drawingsList.filter(d => d.id === 'drawing-2')).toEqual([]);
    });

    it('EditDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'drawing two' },
        { id: 'drawing-3', name: 'drawing three' }
      ];

      const result = drawingsReducer(<DrawingsState>{ drawingsList: drawings }, new EditDrawingName('drawing-2', 'new name', 'drawing two'));

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'new name' },
        { id: 'drawing-3', name: 'drawing three' }
      ]));
    });

    it('RevertDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'new name' },
        { id: 'drawing-3', name: 'drawing three' }
      ];

      const result = drawingsReducer(<DrawingsState>{ drawingsList: drawings }, new EditDrawingNameError('drawing-2', 'drawing two'));

      expect(result.drawingsList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'drawing two' },
        { id: 'drawing-3', name: 'drawing three' }
      ]));
    });

    it('EditDrawingOrder - should set drawing order to the specified new order, for the correct drawing', () => {
      const drawings = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 }
      ];

      const result = drawingsReducer(<DrawingsState>{ drawingsList: drawings }, new EditDrawingOrder('drawing-2', 0.5, 2));

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 0.5 },
        { id: 'drawing-3', order: 3 }
      ]));
    });

    it('ConvertDrawingError - should remove the drawing from the conversion list', () => {
      const state = {
        convertingList: [
          <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false }
        ]
      };

      const result = drawingsReducer(<any>state, new ConvertDrawingError('error', 'drawing-id'));
      expect(result.convertingList).toEqual([]);
    });

    it('LoadDrawings - should clear the selected scale id ', () => {
      const state = { selectedDrawingScaleId: 'abc' };
      const result = drawingsReducer(<any>state, new LoadDrawings('estimate-id'));
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedDrawingIds).toEqual([]);
    });

    it('SelectDrawing - should set the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: null, selectedDrawingScaleId: 'abc' };
      const result = drawingsReducer(<any>state, new SelectDrawing('drawing-id'));
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedId).toBeTruthy();
    });

    it('ClearSelectedDrawing - should clear the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: 'abc', selectedDrawingScaleId: 'abc' };
      const result = drawingsReducer(<any>state, new ClearSelectedDrawing());
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedId).toBeFalsy();
    });

    it('EditDrawingRotation - should set rotation to new rotation', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 }
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, new EditDrawingRotation('drawing-1', 180, 0));
      expect(result.drawingsList[0].rotation).toBe(180);
    });

    it('EditDrawingRotationError - should set rotation to old rotation', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 180 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 }
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, new EditDrawingRotationError('drawing-1', 0));
      expect(result.drawingsList[0].rotation).toBe(0);
    });

    it('EditDrawingScale - should set scale to new scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'a' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' }
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, new EditDrawingScale('drawing-1', { id: 'b' }, 'a'));
      expect(result.drawingsList[0].scaleId).toBe('b');
    });

    it('EditDrawingScaleError - should set scale to old scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'b' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' }
      ];

      const state = { drawingsList: drawings };
      const result = drawingsReducer(<any>state, new EditDrawingScaleError('drawing-1', 'a'));
      expect(result.drawingsList[0].scaleId).toBe('a');
    });

    it('RevertDrawingOrder - should set the drawing order to the specified previous value, for the correct drawing', () => {
      const drawings = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 0.5 },
        { id: 'drawing-3', order: 3 }
      ];

      const result = drawingsReducer(<DrawingsState>{ drawingsList: drawings }, new EditDrawingOrderError('drawing-2', 2));

      expect(result.drawingsList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 }
      ]));
    });

    it('DrawingScalesLoaded - should replace the scales and update scales loaded', () => {
      const scales = [{ id: 'abc' }, { id: 'def' }];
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
      const action = new SetCalibratedDrawingScale({ id: expected });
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
        selectedDrawingScaleId: 'jkl'
      };
      const action = new CalibratedScaleSaved(newScale);
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.scales.length).toEqual(3);
      expect(result.selectedDrawingScaleId).toEqual(expected1);
      expect(result.scales.some(scale => scale.drawingId === expected2)).toEqual(false);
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

    it('RequestUploadDrawingBatch - should set pendingConversions & conversionResults as null', () => {
      const uploadRequest = {
        convertTo: "png",
        files: [new File([], "dummy-filename")],
        estimateId: "dummy-estimateId"
      };

      const state = {
        pendingConversions: [],
        conversionResults: [],
      };

      const result = drawingsReducer(<any>state, new RequestUploadDrawingBatch(uploadRequest));
      expect(result.pendingConversions).toEqual(null);
      expect(result.conversionResults).toEqual(null);
    });

    it('UploadDrawing - should set pendingConversions as the response', () => {
      const response = {
        conversionId: "dummy-conversionId",
        metadata: null,
        sharedUploadUrl: "dummy-sharedUploadUrl",
        uploaded: true,
        converted: false
      };
      const files = [new File([], "dummy-filename")];

      const state = {
        pendingConversions: [],
        conversionResults: [],
      };

      const action = new UploadDrawing([response], files);
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.pendingConversions).toEqual([response]);
    });

    describe("UploadDrawingSuccess", () => {
      it('UploadDrawingSuccess - should not update pendingConversions with the response if the upload url differs', () => {
        const initialList = [{
          conversionId: "dummy-conversionId",
          metadata: null,
          sharedUploadUrl: "dummy-sharedUploadUrl",
          uploaded: false,
          converted: false
        }];

        const updatedList = [{
          url: "different-dummy-sharedUploadUrl",
          ok: true
        }];

        const expected = [{
          conversionId: "dummy-conversionId",
          metadata: null,
          sharedUploadUrl: "different-dummy-sharedUploadUrl",
          uploaded: true,
          converted: false
        }]

        const state = {
          pendingConversions: initialList,
          conversionResults: [],
        };

        const action = new UploadDrawingSuccess(updatedList);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.pendingConversions).not.toEqual(expected);
      });

      it('UploadDrawingSuccess - should not update pendingConversions with the response if file.ok is false', () => {
        const initialList = [{
          conversionId: "dummy-conversionId",
          metadata: null,
          sharedUploadUrl: "dummy-sharedUploadUrl",
          uploaded: false,
          converted: false
        }];

        const updatedList = [{
          url: "dummy-sharedUploadUrl",
          ok: false
        }];

        const expected = [{
          conversionId: "dummy-conversionId",
          metadata: null,
          sharedUploadUrl: "different-dummy-sharedUploadUrl",
          uploaded: true,
          converted: false
        }]

        const state = {
          pendingConversions: initialList,
          conversionResults: [],
        };

        const action = new UploadDrawingSuccess(updatedList);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.pendingConversions).not.toEqual(expected);
      });

      it('UploadDrawingSuccess - should update pendingConversions with the response', () => {
        const initialList = [{
          conversionId: "dummy-conversionId",
          metadata: null,
          sharedUploadUrl: "dummy-sharedUploadUrl",
          uploaded: false,
          converted: false
        }];

        const updatedList = [{
          url: "dummy-sharedUploadUrl",
          ok: true
        }];

        const expected = [{
          conversionId: "dummy-conversionId",
          metadata: null,
          sharedUploadUrl: "dummy-sharedUploadUrl",
          uploaded: true,
          converted: false
        }]

        const state = {
          pendingConversions: initialList,
          conversionResults: [],
        };

        const action = new UploadDrawingSuccess(updatedList);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.pendingConversions).toEqual(expected);
      });
    })

    describe("QueryUploadedDrawingsSuccess", () => {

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
        const page: Page = {
          conversionId: "dummy-conversionId",
          converted: true,
          drawingId: "",
          estimateId: "dummy-estimateId",
          expectedPages: 2,
          id: "",
          uploaded: new Date(),
          modified: new Date(),
          pageNumber: 1,
          storageName: "",
          userId: "",
          fileName: ""
        }

        const expected = [{
          conversionId: page.conversionId,
          converted: false,
          drawingId: page.drawingId,
          estimateId: page.estimateId,
          expectedPageCount: page.expectedPages,
          fileName: page.fileName,
          id: page.conversionId,
          modified: undefined,
          pageCount: 1,
          pages: [page],
          started: page.uploaded,
          storageName: page.storageName,
          totalConversionSeconds: -1,
          userId: page.userId
        }]

        const state = {
          pendingConversions: [],
          conversionResults: null,
        };

        const action = new QueryUploadedDrawingsSuccess([page]);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.conversionResults).toEqual(expected);
      });

      it('QueryUploadedDrawingsSuccess - should update conversionResults with the response - all pages converted', () => {
        const page: Page = {
          conversionId: "dummy-conversionId",
          converted: true,
          drawingId: "",
          estimateId: "dummy-estimateId",
          expectedPages: 1,
          id: "",
          uploaded: new Date(Date.now()),
          modified: new Date(Date.now() + 5 * 1000),
          pageNumber: 1,
          storageName: "",
          userId: "",
          fileName: ""
        }

        const expected = [{
          conversionId: page.conversionId,
          converted: true,
          drawingId: page.drawingId,
          estimateId: page.estimateId,
          expectedPageCount: page.expectedPages,
          fileName: page.fileName,
          id: page.conversionId,
          modified: page.modified,
          pageCount: 1,
          pages: [page],
          started: page.uploaded,
          storageName: page.storageName,
          totalConversionSeconds: 5,
          userId: page.userId
        }]

        const state = {
          pendingConversions: [],
          conversionResults: [],
        };

        const action = new QueryUploadedDrawingsSuccess([page]);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.conversionResults).toEqual(expected);
      });

      it('QueryUploadedDrawingsSuccess - should update conversionResults with the response by updating existing record', () => {
        const page: Page = {
          conversionId: "dummy-conversionId",
          converted: true,
          drawingId: "",
          estimateId: "dummy-estimateId",
          expectedPages: 1,
          id: "",
          uploaded: new Date(Date.now()),
          modified: new Date(Date.now() + 5 * 1000),
          pageNumber: 1,
          storageName: "",
          userId: "",
          fileName: ""
        }

        const expected = [{
          conversionId: page.conversionId,
          converted: true,
          drawingId: page.drawingId,
          estimateId: page.estimateId,
          expectedPageCount: page.expectedPages,
          fileName: page.fileName,
          id: page.conversionId,
          modified: page.modified,
          pageCount: 1,
          pages: [page],
          started: page.uploaded,
          storageName: page.storageName,
          totalConversionSeconds: 5,
          userId: page.userId
        }]

        const state = {
          pendingConversions: [],
          conversionResults: [{
            conversionId: page.conversionId,
            converted: false,
            drawingId: page.drawingId,
            estimateId: page.estimateId,
            expectedPageCount: page.expectedPages,
            fileName: page.fileName,
            id: page.conversionId,
            modified: page.modified,
            pageCount: 1,
            pages: [page],
            started: page.uploaded,
            storageName: page.storageName,
            totalConversionSeconds: -1,
            userId: page.userId
          }],
        };

        const action = new QueryUploadedDrawingsSuccess([page]);
        const result: DrawingsState = drawingsReducer(<any>state, action);

        expect(result.conversionResults).toEqual(expected);
      });
    })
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
});
