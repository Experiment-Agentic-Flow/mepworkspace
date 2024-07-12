import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { Action, createReducer, on } from '@ngrx/store';
import isEqual from 'lodash/isEqual';
import {
  BeginConversionError,
  CalibratedScaleSaved,
  ClearDrawings,
  ClearSelectedDrawing,
  ClearSelectedDrawingIds,
  ConvertDrawingError,
  ConvertDrawingSuccess,
  CreateDrawingVersion,
  CreateDrawingVersionError,
  CreateDrawingVersionSuccess,
  DeleteDrawingOverlaySuccess,
  DeleteDrawingSuccess,
  DeleteDrawingsSuccess,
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
  EditDrawingVersionText,
  EditDrawingVersionTextError,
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
  RefreshDrawingsSuccess,
  ReplaceDrawingOverlaySuccess,
  SaveAndSwapDrawingOverlaySuccess,
  SaveDocumentToConvert,
  SaveDocumentToConvertError,
  SaveDrawingOverlaySuccess,
  SaveLegend,
  SelectDrawing,
  SelectDrawingIds,
  SelectNextSelectedDrawing,
  SelectPreviouslySelectedDrawing,
  SetDrawingHasAnnotations,
  SetDrawingHasNoAnnotations,
  SetDrawingsListFilterText,
  SortDrawings,
  UpdateDrawingOverlaySuccess,
} from './drawings.actions';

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
};

const reducer = createReducer(
  initialState,
  on(EffectsInit, (state) => {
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

    return state;
  }),
  on(SaveDocumentToConvert, (state, action) => ({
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
  })),
  on(SaveDocumentToConvertError, BeginConversionError, (state, action) => ({
    ...state,
    convertingList: state.convertingList.filter((drawing) => drawing.id !== action.drawingId),
  })),
  on(ConvertDrawingSuccess, (state, action) => {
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
    return state;
  }),
  on(ConvertDrawingError, (state, action) => ({
    ...state,
    convertingList: state.convertingList.filter((drawing) => drawing.id !== action.convertId),
  })),
  on(LoadDrawings, (state) => ({
    ...state,
    drawingsList: [],
    selectedDrawingScaleId: null,
    selectedDrawingIds: [],
    loaded: false,
  })),
  on(RefreshDrawingsSuccess, (state, action) => {
    const changes = state.idsOfDrawingsWithAnnotations.map((drawingId) => {
      return {
        drawingId,
        changes: [{ property: <keyof Drawing>'hasAnnotations', value: true }],
      };
    });
    const drawingsList = setProperties(action.drawings, changes);
    const drawingIds = drawingsList.map((x) => x.id);
    const previousSelectedIds = state.previousSelectedIds.filter((d) => drawingIds.includes(d));
    const nextSelectedIds = state.nextSelectedIds.filter((d) => drawingIds.includes(d));
    const selectedIdExists = drawingsList.find((d) => d.id === state.selectedId);
    const noDrawingId = drawingsList.find((drawing) => drawing.order === 1000000)?.id;
    const selectedId =
      noDrawingId === state.selectedId || !selectedIdExists || !state.selectedId
        ? getDigitalDrawingIdOrDefault(drawingsList)
        : state.selectedId;

    return {
      ...state,
      drawingsList,
      previousSelectedIds,
      nextSelectedIds,
      selectedId,
      loaded: true,
    };
  }),
  on(DrawingsLoaded, (state, action) => {
    //filter the drawings that are already added from converting drawings
    const drawingPaths = action.drawings.map((drawing) => drawing.imagePath || drawing.pngPath);
    const convertingList = state.convertingList.filter((c) =>
      drawingPaths.every((imgPath) => !imgPath?.includes(c.id))
    );
    const selectedIdExists = action.drawings.find((d) => d.id === state.selectedId);
    const noDrawingId = action.drawings.find((drawing) => drawing.order === 1000000)?.id;
    const drawingIds = action.drawings.map((x) => x.id);
    const selectedId =
      noDrawingId === state.selectedId || !selectedIdExists || !state.selectedId
        ? getDigitalDrawingIdOrDefault(action.drawings)
        : state.selectedId;
    const { previousSelectedIds, nextSelectedIds } = getUpdatedSelectedIds(
      state.selectedId,
      selectedId,
      state.previousSelectedIds,
      state.nextSelectedIds
    );
    return {
      ...state,
      convertingList: convertingList,
      drawingsList: action.drawings,
      previousSelectedIds: previousSelectedIds.filter((d) => drawingIds.includes(d)),
      nextSelectedIds: nextSelectedIds.filter((d) => drawingIds.includes(d)),
      selectedId,
      loaded: true,
    };
  }),
  on(SelectDrawing, (state, action) => {
    const { previousSelectedIds, nextSelectedIds } = getUpdatedSelectedIds(
      state.selectedId,
      action.drawingId,
      state.previousSelectedIds,
      state.nextSelectedIds
    );
    return {
      ...state,
      selectedId: action.drawingId,
      selectedDrawingScaleId: null,
      previousSelectedIds,
      nextSelectedIds,
    };
  }),
  on(ClearSelectedDrawing, (state, action) => ({
    ...state,
    selectedId: null,
    selectedDrawingScaleId: null,
  })),
  on(ClearDrawings, (state) => ({
    ...state,
    drawingsList: [],
    previousSelectedIds: [],
    nextSelectedIds: [],
    selectedDrawingScaleId: null,
    selectedDrawingIds: [],
    loaded: false,
    selectedId: null,
  })),
  on(DeleteDrawingSuccess, (state, action) => {
    const drawingsList = state.drawingsList.filter((d) => d.id !== action.drawingId);
    const previousSelectedIds = state.previousSelectedIds.filter((d) => d !== action.drawingId);
    const nextSelectedIds = state.nextSelectedIds.filter((d) => d !== action.drawingId);
    return {
      ...state,
      drawingsList,
      previousSelectedIds,
      nextSelectedIds,
      selectedId: getDigitalDrawingIdOrDefault(drawingsList),
    };
  }),
  on(DeleteDrawingsSuccess, (state, action) => {
    const drawingsList = state.drawingsList.filter((d) => !action.drawingIds.includes(d.id));
    const previousSelectedIds = state.previousSelectedIds.filter((d) => !action.drawingIds.includes(d));
    const nextSelectedIds = state.nextSelectedIds.filter((d) => !action.drawingIds.includes(d));
    return {
      ...state,
      drawingsList,
      previousSelectedIds,
      nextSelectedIds,
      selectedId: getDigitalDrawingIdOrDefault(drawingsList),
    };
  }),
  on(NextDrawingSuccess, PreviousDrawingSuccess, (state, action) => {
    const currentDrawingId = state.selectedId;
    const idToSelect = action.drawingId;
    const { previousSelectedIds, nextSelectedIds } = getUpdatedSelectedIds(
      currentDrawingId,
      idToSelect,
      state.previousSelectedIds,
      state.nextSelectedIds
    );
    return {
      ...state,
      selectedId: idToSelect,
      previousSelectedIds,
      nextSelectedIds,
    };
  }),
  on(SelectPreviouslySelectedDrawing, (state) => {
    if (state.previousSelectedIds.length === 0) {
      return state;
    }

    const nextSelectedIds = [...state.nextSelectedIds, state.selectedId];
    const previousSelectedIds = [...state.previousSelectedIds];
    const selectedId = previousSelectedIds.pop();

    return {
      ...state,
      selectedId,
      previousSelectedIds,
      nextSelectedIds,
    };
  }),
  on(SelectNextSelectedDrawing, (state, action) => {
    if (state.nextSelectedIds.length === 0) {
      return state;
    }

    const previousSelectedIds = [...state.previousSelectedIds, state.selectedId];
    const nextSelectedIds = [...state.nextSelectedIds];
    const selectedId = nextSelectedIds.pop();

    return {
      ...state,
      selectedId,
      previousSelectedIds,
      nextSelectedIds,
    };
  }),
  on(CreateDrawingVersion, (state) => ({
    ...state,
    isDrawingSwapComplete: false,
    isDrawingSwapError: false,
  })),
  on(CreateDrawingVersionSuccess, (state) => ({
    ...state,
    isDrawingSwapComplete: true,
  })),
  on(CreateDrawingVersionError, (state) => ({
    ...state,
    isDrawingSwapError: true,
  })),
  on(EditDrawingName, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'name', action.newName),
  })),
  on(EditDrawingNameError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'name', action.oldName),
  })),
  on(EditDrawingVersionText, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'versionText', action.newVersionText),
  })),
  on(EditDrawingVersionTextError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'versionText', action.oldVersionText),
  })),
  on(EditDrawingStatus, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'status', action.newStatus),
  })),
  on(EditDrawingStatusError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'status', action.oldStatus),
  })),
  on(EditDrawingOrder, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.id, 'order', action.newValue),
  })),
  on(EditDrawingOrderError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.id, 'order', action.oldValue),
  })),
  on(EditDrawingRotation, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'rotation', action.newRotation),
  })),
  on(EditDrawingRotationError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'rotation', action.oldRotation),
  })),
  on(EditDrawingScale, (state, action) => {
    const changes = [
      {
        drawingId: action.drawingId,
        changes: [
          { property: <keyof Drawing>'scale', value: action.newScale },
          { property: <keyof Drawing>'scaleId', value: action.newScale.id },
        ],
      },
    ];
    return {
      ...state,
      drawingsList: setProperties(state.drawingsList, changes),
    };
  }),
  on(EditMultipleDrawingsScale, (state, action) => {
    const changes = action.drawingIds.map((drawingId) => {
      return {
        drawingId,
        changes: [
          { property: <keyof Drawing>'scale', value: action.newScale },
          { property: <keyof Drawing>'scaleId', value: action.newScale.id },
        ],
      };
    });
    return {
      ...state,
      drawingsList: setProperties(state.drawingsList, changes),
      busy: true,
    };
  }),
  on(EditMultipleDrawingsScaleSuccess, EditMultipleDrawingsScaleError, (state) => ({
    ...state,
    busy: false,
  })),
  on(EditDrawingScaleError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'scaleId', action.oldScaleId),
  })),
  on(CalibratedScaleSaved, (state, action) => {
    const oldScales = state.scales.filter((d) => d.drawingId !== state.selectedId);
    const newScalesList = [...oldScales, action.calibratedScale];
    return {
      ...state,
      scales: newScalesList,
      selectedDrawingScaleId: action.calibratedScale.id,
    };
  }),
  on(SaveLegend, (state, action) => {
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
    return state;
  }),
  on(SelectDrawingIds, (state, action) => ({
    ...state,
    selectedDrawingIds: action.drawingIds,
  })),
  on(ClearSelectedDrawingIds, (state, action) => ({
    ...state,
    selectedDrawingScaleId: null,
    selectedDrawingIds: [],
  })),
  on(GetDrawingsWithAnnotations, (state, action) => ({
    ...state,
    isLoadDrawingsWithAnnotationsSuccess: false,
  })),
  on(GetDrawingsWithAnnotationsSuccess, (state, action) => {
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
    return state;
  }),
  on(SetDrawingHasAnnotations, (state, action) => {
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
    return state;
  }),
  on(SetDrawingHasNoAnnotations, (state, action) => {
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
    return state;
  }),
  on(SetDrawingsListFilterText, (state, action) => ({
    ...state,
    drawingsListFilterText: action.text || '',
  })),
  on(SortDrawings, (state, action) => ({
    ...state,
    activeSort: {
      sortBy: action.sortName,
      sortOrder: action.sortOrder,
    },
  })),
  on(SaveDrawingOverlaySuccess, (state, action) => {
    const overlayList = [...state.drawingOverlayList, action.overlay];

    state = {
      ...state,
      drawingOverlayList: overlayList,
    };
    return state;
  }),
  on(ReplaceDrawingOverlaySuccess, (state, action) => {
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
    return state;
  }),
  on(UpdateDrawingOverlaySuccess, (state, action) => {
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
    return state;
  }),
  on(GetDrawingOverlaysSuccess, (state, action) => ({
    ...state,
    drawingOverlayList: action.overlays,
  })),
  on(SaveAndSwapDrawingOverlaySuccess, (state, action) => ({
    ...state,
    drawingOverlayList: action.overlays,
  })),
  on(DeleteDrawingOverlaySuccess, (state, action) => {
    const drawingOverlaysList = state.drawingOverlayList.filter((overlay) => overlay.id !== action.drawingOverlayId);
    state = {
      ...state,
      drawingOverlayList: drawingOverlaysList,
    };
    return state;
  }),
  on(GetDrawingOverlaysError, (state, action) => ({
    ...state,
    drawingOverlayList: [],
  }))
);

export function drawingsReducer(state: DrawingsState | undefined, action: Action) {
  return reducer(state, action);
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
  drawingList = drawingList.filter((drawing) => !drawing.activeVersionId); // remove previous versions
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
