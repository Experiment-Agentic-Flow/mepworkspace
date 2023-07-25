import { Scale, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  ConversionResult,
  Drawing,
  DrawingOverlay,
  DrawingsSelection,
  DrawingsSelectionOptions,
  Page,
  UploadRequestResponse,
} from '@hcworkspace/shared/estimating/drawings/model';
import cloneDeep from 'lodash/cloneDeep';
import isEqual from 'lodash/isEqual';
import { DrawingsAction, DrawingsActionTypes } from './drawings.actions';

export const DRAWINGS_FEATURE_KEY = 'drawings';

export interface DrawingsState {
  convertingList: Partial<Drawing>[];
  drawingsList: Drawing[]; // list of Drawings; analogous to a sql normalized table
  previousSelectedIds: string[];
  nextSelectedIds: string[];
  scales: Scale[];
  uoms: UnitOfMeasure[];
  selectedId?: string; // which Drawings record has been selected
  selectedDrawingScaleId?: string; // selected drawing scale
  calibratedDrawingScale?: Scale;
  selectedUoMId?: string;
  loaded: boolean; // has the Drawings list been loaded
  scalesLoaded: boolean;
  uomsLoaded: boolean;
  error?: any; // last none error (if any)
  busy?: boolean;

  // Conversion Serverless
  pendingConversions: UploadRequestResponse[];
  conversionResults: ConversionResult[];

  selectedDrawingIds: string[]; // list of drawings selected in the drawing-list
  idsOfDrawingsWithAnnotations: string[];
  isDrawingSwapComplete: boolean;
  isDrawingSwapError: boolean;
  isLoadDrawingsWithAnnotationsSuccess: boolean;
  activeSort: { sortBy: keyof Drawing; sortOrder: 'asc' | 'desc' };
  drawingsListFilterText: string;

  //Overlays
  drawingOverlayList: DrawingOverlay[];
  currentDrawingsSelection: DrawingsSelection;
}

export const initialState: DrawingsState = {
  convertingList: [],
  drawingsList: [],
  previousSelectedIds: [],
  nextSelectedIds: [],
  loaded: false,
  scales: [],
  uoms: [],
  scalesLoaded: false,
  uomsLoaded: false,
  selectedDrawingScaleId: null,

  // Conversion Serverless
  pendingConversions: [],
  conversionResults: [],

  selectedDrawingIds: [],
  busy: false,
  idsOfDrawingsWithAnnotations: [],
  isDrawingSwapComplete: false,
  isDrawingSwapError: false,
  isLoadDrawingsWithAnnotationsSuccess: false,
  activeSort: { sortBy: 'name', sortOrder: 'asc' },
  drawingsListFilterText: '',

  drawingOverlayList: [],
  currentDrawingsSelection: { type: DrawingsSelectionOptions.all },
};

export function drawingsReducer(state: DrawingsState = initialState, action: DrawingsAction): DrawingsState {
  switch (action.type) {
    case DrawingsActionTypes.EffectsInit: {
      // Remove any converting items when ngrx bootstraps
      // (otherwise stale data may be restored from local storage)
      state = { ...state, busy: false, convertingList: [] };

      // restore initial values for keys that are not already in state
      // (otherwise state restored from local storage may not contain those properties leading to runtime errors)
      Object.keys(initialState).forEach((key) => {
        if (!(key in state)) {
          state[key] = initialState[key];
        }
      });

      break;
    }
    case DrawingsActionTypes.SaveDocumentToConvert: {
      state = {
        ...state,
        convertingList: [
          ...state.convertingList,
          {
            id: action.drawingId,
            name: action.fileName,
            estimateId: action.estimateId,
            isConverting: true,
          },
        ],
      };
      break;
    }
    case DrawingsActionTypes.SaveDocumentToConvertError:
    case DrawingsActionTypes.BeginConversionError: {
      state = {
        ...state,
        convertingList: state.convertingList.filter((drawing) => drawing.id !== action.drawingId),
      };
      break;
    }
    case DrawingsActionTypes.ConvertDrawingSuccess: {
      if (action.convertId === null) {
        // don't know which file was converted so just remove the first one
        const convertingList = [...state.convertingList];
        convertingList.shift();
        state = {
          ...state,
          convertingList,
        };
      } else {
        state = {
          ...state,
          convertingList: state.convertingList.filter((drawing) => drawing.id !== action.convertId),
        };
      }
      break;
    }
    case DrawingsActionTypes.ConvertDrawingError: {
      state = {
        ...state,
        convertingList: state.convertingList.filter((drawing) => drawing.id !== action.convertId),
      };
      break;
    }
    case DrawingsActionTypes.LoadDrawings: {
      const currentEstimateId = state.drawingsList[0]?.estimateId;
      const currentDrawingsSelection =
        action.estimateId !== currentEstimateId
          ? { type: DrawingsSelectionOptions.all as const }
          : state.currentDrawingsSelection;

      state = {
        ...state,
        drawingsList: [],
        selectedDrawingScaleId: null,
        selectedDrawingIds: [],
        loaded: false,
        currentDrawingsSelection,
      };
      break;
    }
    case DrawingsActionTypes.RefreshDrawingsSuccess: {
      const changes = state.idsOfDrawingsWithAnnotations.map((drawingId) => {
        return {
          drawingId,
          changes: [{ property: <keyof Drawing>'hasAnnotations', value: true }],
        };
      });
      const drawingsList = setProperties(action.payload, changes);
      const drawingIds = drawingsList.map((x) => x.id);
      const previousSelectedIds = state.previousSelectedIds.filter((d) => drawingIds.includes(d));
      const nextSelectedIds = state.nextSelectedIds.filter((d) => drawingIds.includes(d));
      const selectedIdExists = drawingsList.find((d) => d.id === state.selectedId);
      const noDrawingId = drawingsList.find((drawing) => drawing.order === 1000000)?.id;
      const selectedId =
        noDrawingId === state.selectedId || !selectedIdExists || !state.selectedId
          ? getDigitalDrawingIdOrDefault(drawingsList)
          : state.selectedId;

      state = {
        ...state,
        drawingsList,
        previousSelectedIds,
        nextSelectedIds,
        selectedId,
        loaded: true,
      };
      break;
    }
    case DrawingsActionTypes.DrawingsLoaded: {
      //filter the drawings that are already added from converting drawings
      const drawingPaths = action.payload.map((drawing) => drawing.imagePath || drawing.pngPath);
      const convertingList = state.convertingList.filter((c) =>
        drawingPaths.every((imgPath) => !imgPath?.includes(c.id))
      );
      const selectedIdExists = action.payload.find((d) => d.id === state.selectedId);
      const noDrawingId = action.payload.find((drawing) => drawing.order === 1000000)?.id;
      const drawingIds = action.payload.map((x) => x.id);
      const selectedId =
        noDrawingId === state.selectedId || !selectedIdExists || !state.selectedId
          ? getDigitalDrawingIdOrDefault(action.payload)
          : state.selectedId;
      const { previousSelectedIds, nextSelectedIds } = getUpdatedSelectedIds(
        state.selectedId,
        selectedId,
        state.previousSelectedIds,
        state.nextSelectedIds
      );
      state = {
        ...state,
        convertingList: convertingList,
        drawingsList: action.payload,
        previousSelectedIds: previousSelectedIds.filter((d) => drawingIds.includes(d)),
        nextSelectedIds: nextSelectedIds.filter((d) => drawingIds.includes(d)),
        selectedId,
        loaded: true,
      };
      break;
    }
    case DrawingsActionTypes.SelectDrawing: {
      const { previousSelectedIds, nextSelectedIds } = getUpdatedSelectedIds(
        state.selectedId,
        action.drawingId,
        state.previousSelectedIds,
        state.nextSelectedIds
      );
      state = {
        ...state,
        selectedId: action.drawingId,
        selectedDrawingScaleId: null,
        previousSelectedIds,
        nextSelectedIds,
      };
      break;
    }
    case DrawingsActionTypes.ClearSelectedDrawing: {
      state = {
        ...state,
        selectedId: null,
        selectedDrawingScaleId: null,
      };
      break;
    }
    case DrawingsActionTypes.ClearDrawings: {
      state = {
        ...state,
        drawingsList: [],
        previousSelectedIds: [],
        nextSelectedIds: [],
        selectedDrawingScaleId: null,
        selectedDrawingIds: [],
        loaded: false,
        selectedId: null,
      };
      break;
    }
    case DrawingsActionTypes.DeleteDrawingSuccess: {
      const drawingsList = state.drawingsList.filter((d) => d.id !== action.drawingId);
      const previousSelectedIds = state.previousSelectedIds.filter((d) => d !== action.drawingId);
      const nextSelectedIds = state.nextSelectedIds.filter((d) => d !== action.drawingId);
      state = {
        ...state,
        drawingsList,
        previousSelectedIds,
        nextSelectedIds,
        selectedId: getDigitalDrawingIdOrDefault(drawingsList),
      };
      break;
    }
    case DrawingsActionTypes.DeleteDrawingsSuccess: {
      const drawingsList = state.drawingsList.filter((d) => !action.drawingIds.includes(d.id));
      const previousSelectedIds = state.previousSelectedIds.filter((d) => !action.drawingIds.includes(d));
      const nextSelectedIds = state.nextSelectedIds.filter((d) => !action.drawingIds.includes(d));
      state = {
        ...state,
        drawingsList,
        previousSelectedIds,
        nextSelectedIds,
        selectedId: getDigitalDrawingIdOrDefault(drawingsList),
      };
      break;
    }
    case DrawingsActionTypes.NextDrawingSuccess:
    case DrawingsActionTypes.PreviousDrawingSuccess: {
      const currentDrawingId = state.selectedId;
      const idToSelect = action.drawingId;
      const { previousSelectedIds, nextSelectedIds } = getUpdatedSelectedIds(
        currentDrawingId,
        idToSelect,
        state.previousSelectedIds,
        state.nextSelectedIds
      );
      state = {
        ...state,
        selectedId: idToSelect,
        previousSelectedIds,
        nextSelectedIds,
      };
      break;
    }
    case DrawingsActionTypes.SelectPreviouslySelectedDrawing: {
      if (state.previousSelectedIds.length === 0) {
        break;
      }

      const nextSelectedIds = [...state.nextSelectedIds, state.selectedId];
      const previousSelectedIds = [...state.previousSelectedIds];
      const selectedId = previousSelectedIds.pop();

      state = {
        ...state,
        selectedId,
        previousSelectedIds,
        nextSelectedIds,
      };
      break;
    }
    case DrawingsActionTypes.SelectNextSelectedDrawing: {
      if (state.nextSelectedIds.length === 0) {
        break;
      }

      const previousSelectedIds = [...state.previousSelectedIds, state.selectedId];
      const nextSelectedIds = [...state.nextSelectedIds];
      const selectedId = nextSelectedIds.pop();

      state = {
        ...state,
        selectedId,
        previousSelectedIds,
        nextSelectedIds,
      };
      break;
    }
    case DrawingsActionTypes.SwapDrawings: {
      state = {
        ...state,
        isDrawingSwapComplete: false,
        isDrawingSwapError: false,
      };
      break;
    }
    case DrawingsActionTypes.SwapDrawingsSuccess: {
      state = {
        ...state,
        isDrawingSwapComplete: true,
      };
      break;
    }
    case DrawingsActionTypes.SwapDrawingsError: {
      state = {
        ...state,
        isDrawingSwapError: true,
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingName: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'name', action.newName),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingNameError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'name', action.oldName),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingStatus: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'status', action.newStatus),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingStatusError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'status', action.oldStatus),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingOrder: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.id, 'order', action.newValue),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingOrderError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.id, 'order', action.oldValue),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingRotation: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'rotation', action.newRotation),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingRotationError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'rotation', action.oldRotation),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingScale: {
      const changes = [
        {
          drawingId: action.drawingId,
          changes: [
            { property: <keyof Drawing>'scale', value: action.newScale },
            { property: <keyof Drawing>'scaleId', value: action.newScale.id },
          ],
        },
      ];
      state = {
        ...state,
        drawingsList: setProperties(state.drawingsList, changes),
      };
      break;
    }

    case DrawingsActionTypes.EditMultipleDrawingsScale: {
      const changes = action.drawingIds.map((drawingId) => {
        return {
          drawingId,
          changes: [
            { property: <keyof Drawing>'scale', value: action.newScale },
            { property: <keyof Drawing>'scaleId', value: action.newScale.id },
          ],
        };
      });
      state = {
        ...state,
        drawingsList: setProperties(state.drawingsList, changes),
        busy: true,
      };
      break;
    }

    case DrawingsActionTypes.EditMultipleDrawingsScaleSuccess:
    case DrawingsActionTypes.EditMultipleDrawingsScaleError: {
      state = {
        ...state,
        busy: false,
      };
      break;
    }

    case DrawingsActionTypes.EditDrawingScaleError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'scaleId', action.oldScaleId),
      };
      break;
    }
    case DrawingsActionTypes.DrawingScalesLoaded: {
      state = {
        ...state,
        scales: action.payload,
        scalesLoaded: true,
      };
      break;
    }
    case DrawingsActionTypes.SelectDrawingScale: {
      state = {
        ...state,
        selectedDrawingScaleId: action.scaleId,
      };
      break;
    }
    case DrawingsActionTypes.SetCalibratedDrawingScale: {
      state = {
        ...state,
        calibratedDrawingScale: action.calibratedScale,
      };
      break;
    }
    case DrawingsActionTypes.CalibratedScaleSaved: {
      const oldScales = state.scales.filter((d) => d.drawingId !== state.selectedId);
      const newScalesList = [...oldScales, action.calibratedScale];
      state = {
        ...state,
        scales: newScalesList,
        selectedDrawingScaleId: action.calibratedScale.id,
      };
      break;
    }
    case DrawingsActionTypes.SaveLegend: {
      const changes = [
        {
          drawingId: action.drawingId,
          changes: [{ property: <keyof Drawing>'legend', value: action.legend }],
        },
      ];
      state = {
        ...state,
        drawingsList: setProperties(state.drawingsList, changes),
      };
      break;
    }
    case DrawingsActionTypes.UnitsOfMeasurementLoaded: {
      state = {
        ...state,
        uoms: action.payload,
        scalesLoaded: true,
      };
      break;
    }
    case DrawingsActionTypes.SelectDrawingIds: {
      state = {
        ...state,
        selectedDrawingIds: action.drawingIds,
      };
      break;
    }
    case DrawingsActionTypes.ClearSelectedDrawingIds: {
      state = {
        ...state,
        selectedDrawingScaleId: null,
        selectedDrawingIds: [],
      };
      break;
    }
    case DrawingsActionTypes.GetDrawingsWithAnnotations: {
      state = {
        ...state,
        isLoadDrawingsWithAnnotationsSuccess: false,
      };
      break;
    }
    case DrawingsActionTypes.GetDrawingsWithAnnotationsSuccess: {
      const idsOfDrawingsWithAnnotations = action.drawingIds;

      const drawingsList: Drawing[] = state.drawingsList.map((drawing) => {
        return {
          ...drawing,
          hasAnnotations: idsOfDrawingsWithAnnotations.includes(drawing.id),
        };
      });

      state = {
        ...state,
        idsOfDrawingsWithAnnotations,
        drawingsList,
        isLoadDrawingsWithAnnotationsSuccess: true,
      };
      break;
    }

    // Conversion Serverless
    case DrawingsActionTypes.RequestUploadDrawingBatch: {
      state = {
        ...state,
        pendingConversions: [],
        conversionResults: [],
      };
      break;
    }

    case DrawingsActionTypes.UploadDrawing: {
      state = {
        ...state,
        pendingConversions: action.response,
      };
      break;
    }

    case DrawingsActionTypes.UploadDrawingSuccess: {
      const results = action.uploadedList;
      const updatedConversions: UploadRequestResponse[] = [];

      results.forEach((file) => {
        for (const prop in state.pendingConversions) {
          if (Object.prototype.hasOwnProperty.call(state.pendingConversions, prop)) {
            if (state.pendingConversions[prop].sharedUploadUrl === file.url) {
              const updated = state.pendingConversions[prop];
              if (file.ok) {
                updated.uploaded = true;
                updatedConversions.push(updated);
              }
            }
          }
        }
      });

      state = {
        ...state,
        pendingConversions: updatedConversions,
      };
      break;
    }

    case DrawingsActionTypes.SetDrawingHasAnnotations: {
      const idsOfDrawingsWithAnnotations = state.idsOfDrawingsWithAnnotations
        ? [...state.idsOfDrawingsWithAnnotations]
        : [];

      if (!idsOfDrawingsWithAnnotations.includes(action.drawingId)) {
        idsOfDrawingsWithAnnotations.push(action.drawingId);

        const drawingsList = state.drawingsList.map((drawing) => {
          return drawing.id === action.drawingId
            ? {
                ...drawing,
                hasAnnotations: true,
              }
            : drawing;
        });

        state = {
          ...state,
          drawingsList,
          idsOfDrawingsWithAnnotations,
        };
      }
      break;
    }

    case DrawingsActionTypes.SetDrawingHasNoAnnotations: {
      if (state.idsOfDrawingsWithAnnotations && state.idsOfDrawingsWithAnnotations.includes(action.drawingId)) {
        const idsOfDrawingsWithAnnotations = state.idsOfDrawingsWithAnnotations.filter(
          (existingId) => existingId !== action.drawingId
        );

        const drawingsList = state.drawingsList.map((drawing) => {
          return drawing.id === action.drawingId
            ? {
                ...drawing,
                hasAnnotations: false,
              }
            : drawing;
        });

        state = {
          ...state,
          drawingsList,
          idsOfDrawingsWithAnnotations,
        };
      }
      break;
    }

    case DrawingsActionTypes.QueryUploadedDrawingsSuccess: {
      const pages: Page[] = action.drawingUploadStatus;
      if (!pages || pages.length === 0) {
        return state;
      }

      const page = pages[0];
      const conversionId = page.conversionId;

      const isConversionDone = pages.length === page.expectedPages;
      const conversionDoneTime = isConversionDone ? getConversionFinishedTime(pages) : undefined;
      const totalConversionSeconds = isConversionDone
        ? getTotalTimeSeconds(new Date(page.uploaded), new Date(conversionDoneTime))
        : -1;

      const conversionResult: ConversionResult = {
        conversionId: page.conversionId,
        converted: isConversionDone,
        drawingId: page.drawingId,
        estimateId: page.estimateId,
        expectedPageCount: page.expectedPages,
        fileName: page.fileName,
        id: page.conversionId,
        modified: conversionDoneTime,
        pageCount: pages.length,
        pages: sortPagesByPageNumber(pages),
        started: page.uploaded,
        storageName: page.storageName,
        totalConversionSeconds: totalConversionSeconds,
        userId: page.userId,
      };

      const conversionResults = cloneDeep(state.conversionResults);
      const index = conversionResults?.findIndex((c) => c.conversionId === conversionId);

      if (index === -1) {
        conversionResults.push(conversionResult);
      } else {
        conversionResults[index] = conversionResult;
      }

      state = {
        ...state,
        conversionResults: conversionResults,
      };
      break;
    }

    case DrawingsActionTypes.SetDrawingsListFilterText: {
      state = {
        ...state,
        drawingsListFilterText: action.text || '',
      };
      break;
    }

    case DrawingsActionTypes.SortDrawings: {
      state = {
        ...state,
        activeSort: {
          sortBy: action.sortName,
          sortOrder: action.sortOrder,
        },
      };
      break;
    }
    case DrawingsActionTypes.SaveDrawingOverlaySuccess: {
      const overlayList = [...state.drawingOverlayList, action.overlay];

      state = {
        ...state,
        drawingOverlayList: overlayList,
      };
      break;
    }
    case DrawingsActionTypes.ReplaceDrawingOverlaySuccess: {
      const overlayList = [...state.drawingOverlayList];

      const filteredArray = overlayList.filter((overlay) => {
        return (
          overlay.initialDrawingId !== action.overlay.initialDrawingId &&
          overlay.revisedDrawingId !== action.overlay.revisedDrawingId
        );
      });

      state = {
        ...state,
        drawingOverlayList: [...filteredArray, action.overlay],
      };
      break;
    }
    case DrawingsActionTypes.UpdateDrawingOverlaySuccess: {
      const overlayList = [...state.drawingOverlayList];
      const id = action.overlay.id;

      // put the new one back in the same spot (so order does not change)
      for (let index = 0; index < overlayList.length; ++index) {
        if (overlayList[index].id === id) {
          overlayList[index] = action.overlay;
          break;
        }
      }

      state = {
        ...state,
        drawingOverlayList: overlayList,
      };
      break;
    }
    case DrawingsActionTypes.GetDrawingOverlaysSuccess: {
      state = {
        ...state,
        drawingOverlayList: action.overlays,
      };
      break;
    }
    case DrawingsActionTypes.SaveAndSwapDrawingOverlaySuccess: {
      state = {
        ...state,
        drawingOverlayList: action.overlays,
      };
      break;
    }
    case DrawingsActionTypes.DeleteDrawingOverlaySuccess: {
      const drawingOverlaysList = state.drawingOverlayList.filter((overlay) => overlay.id !== action.drawingOverlayId);
      state = {
        ...state,
        drawingOverlayList: drawingOverlaysList,
      };
      break;
    }
    case DrawingsActionTypes.GetDrawingOverlaysError: {
      state = {
        ...state,
        drawingOverlayList: [],
      };
      break;
    }
    case DrawingsActionTypes.SetCurrentDrawingsSelection: {
      if (isEqual(state.currentDrawingsSelection, action.currentDrawingsSelection)) {
        break;
      }

      state = {
        ...state,
        currentDrawingsSelection: action.currentDrawingsSelection,
      };
      break;
    }
  }
  return state;
}

function getConversionFinishedTime(pages: Page[]) {
  return pages.map((x) => x.modified).sort((m1, m2) => (m1 < m2 ? 1 : -1))[0];
}

function sortPagesByPageNumber(pages: Page[]) {
  return pages.sort((page1, page2) => (page1.pageNumber > page2.pageNumber ? 1 : -1));
}

function getTotalTimeSeconds(uploaded: Date, finished: Date) {
  return (finished.getTime() - uploaded.getTime()) / 1000;
}

/*This function is used to maintain the stacks for historical previous and next drawings
that the user can go through using the keyboard shortcuts <-Left and Right-> keys
*/
function getUpdatedSelectedIds(
  currentSelectedId: string,
  idToSelect: string,
  previousSelectedIds: string[],
  nextSelectedIds: string[]
) {
  if (currentSelectedId === idToSelect || !idToSelect) {
    return { previousSelectedIds, nextSelectedIds };
  }
  return { previousSelectedIds: [...previousSelectedIds, currentSelectedId], nextSelectedIds: [] };
}

export function getDigitalDrawingIdOrDefault(drawingList: Drawing[]): string {
  const firstDigital = drawingList.find((d) => d.isDigitalDrawing);
  const firstDigitalOrDefault = firstDigital || drawingList[0];
  return firstDigitalOrDefault?.id;
}

//Sets one property on one drawing and returns the updated list.
function setProperty<k extends keyof Drawing>(items: Drawing[], id: string, property: k, value: Drawing[k]) {
  const newItems = [...items];
  const i = newItems.findIndex((d) => d.id === id);
  const newItem = { ...newItems[i] };
  newItem[property] = value;
  newItems[i] = newItem;

  return [...newItems];
}

//Sets one or more properties on one or more drawings and returns the updated list.
function setProperties<k extends keyof Drawing>(
  items: Drawing[],
  changedItems: { drawingId: string; changes: { property: k; value: Drawing[k] }[] }[]
) {
  const itemsClone = [...items];
  changedItems.forEach((changedDrawing) => {
    const i = itemsClone.findIndex((d) => d.id === changedDrawing.drawingId);
    const newItem = { ...itemsClone[i] };
    changedDrawing.changes.forEach((change) => {
      newItem[change.property] = change.value;
    });
    itemsClone[i] = newItem;
  });

  return [...itemsClone];
}
