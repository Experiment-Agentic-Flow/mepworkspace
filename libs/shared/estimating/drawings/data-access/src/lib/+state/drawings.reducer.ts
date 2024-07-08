import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import isEqual from 'lodash/isEqual';
import { DrawingsAction, DrawingsActionTypes } from './drawings.actions';

export const DRAWINGS_FEATURE_KEY = 'drawings';

export interface DrawingsState {
  convertingList: Partial<Drawing>[];
  drawingsList: Drawing[]; // list of Drawings; analogous to a sql normalized table
  previousSelectedIds: string[];
  nextSelectedIds: string[];
  scales: Scale[];
  selectedId?: string; // which Drawings record has been selected
  selectedDrawingScaleId?: string; // selected drawing scale
  calibratedDrawingScale?: Scale;
  loaded: boolean; // has the Drawings list been loaded
  error?: any; // last none error (if any)
  busy?: boolean;

  selectedDrawingIds: string[]; // list of drawings selected in the drawing-list
  idsOfDrawingsWithAnnotations: string[];
  isDrawingSwapComplete: boolean;
  isDrawingSwapError: boolean;
  isLoadDrawingsWithAnnotationsSuccess: boolean;
  activeSort: { sortBy: keyof Drawing; sortOrder: 'asc' | 'desc' };
  drawingsListFilterText: string;

  //Overlays
  drawingOverlayList: DrawingOverlay[];
  drawingsRealigned: boolean;
}

export const initialState: DrawingsState = {
  convertingList: [],
  drawingsList: [],
  previousSelectedIds: [],
  nextSelectedIds: [],
  loaded: false,
  scales: [],
  selectedDrawingScaleId: null,
  selectedDrawingIds: [],
  busy: false,
  idsOfDrawingsWithAnnotations: [],
  isDrawingSwapComplete: false,
  isDrawingSwapError: false,
  isLoadDrawingsWithAnnotationsSuccess: false,
  activeSort: { sortBy: 'name', sortOrder: 'asc' },
  drawingsListFilterText: '',

  drawingOverlayList: [],
  drawingsRealigned: false,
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
            id: action.documentToConvert.documentId,
            name: action.fileName,
            estimateId: action.documentToConvert.estimateId,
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
      state = {
        ...state,
        drawingsList: [],
        selectedDrawingScaleId: null,
        selectedDrawingIds: [],
        loaded: false,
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
    case DrawingsActionTypes.EditDrawingVersionText: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'versionText', action.newVersionText),
      };
      break;
    }
    case DrawingsActionTypes.EditDrawingVersionTextError: {
      state = {
        ...state,
        drawingsList: setProperty(state.drawingsList, action.drawingId, 'versionText', action.oldVersionText),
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

      const drawingsListHasChanges = !isEqual(drawingsList, state.drawingsList);
      state = {
        ...state,
        drawingsList: drawingsListHasChanges ? drawingsList : state.drawingsList,
        idsOfDrawingsWithAnnotations,
        isLoadDrawingsWithAnnotationsSuccess: true,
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
    case DrawingsActionTypes.RealignDrawingOverlay:
    case DrawingsActionTypes.RealignDrawingOverlayError:
    {
      state = {
        ...state,
        drawingsRealigned: false,
      };
      break;
    }
    case DrawingsActionTypes.RealignDrawingOverlaySuccess: {
      state = {
        ...state,
        drawingsRealigned: true,
      };
      break;
    }
  }
  return state;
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
  drawingList = drawingList.filter(drawing => !drawing.activeVersionId); // remove previous versions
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
