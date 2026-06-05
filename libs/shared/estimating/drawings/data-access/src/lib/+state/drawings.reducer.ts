import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  ConvertedDrawingStatus,
  Drawing,
  DrawingOverlay,
  DrawingPatch,
  DrawingsSelection,
  DrawingsSelectionOptions,
  FileBoundingBoxResult,
  FileCountResult,
  FileSearchMatch,
  RenameDrawingContext,
} from '@hcworkspace/shared/estimating/drawings/model';
import { Action, createReducer, on } from '@ngrx/store';
import { isEqual } from 'lodash';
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
import { AllDrawingsTextSearchActions, TextSearchActions } from './text-search.actions';
export const DRAWINGS_FEATURE_KEY = 'drawings';

export const DRAWINGS_LOCAL_STORAGE_SYNC_KEYS: {
  [DRAWINGS_FEATURE_KEY]: (keyof DrawingsState)[];
} = {
  [DRAWINGS_FEATURE_KEY]: ['drawingsList', 'idsOfDrawingsWithAnnotations', 'activeSort', 'estimateId'],
};

export interface DrawingsState {
  convertingList: Partial<Drawing>[];
  totalDrawingsToConvert: number;
  drawingsConverted: ConvertedDrawingStatus[];
  /**
   * Drawings for the current estimate (as requested by `loadDrawings` or `refreshDrawings`).
   */
  drawingsList: Drawing[];
  previousSelectedIds: string[];
  nextSelectedIds: string[];

  estimateId: string;
  selectedId?: string; // which Drawings record has been selected
  currentDrawingsSelection: DrawingsSelection;

  error?: any; // last none error (if any)
  busy?: boolean;

  selectedDrawingIds: string[]; // list of drawings selected in the drawing-list
  idsOfDrawingsWithAnnotations: string[];
  isLoadDrawingsWithAnnotationsSuccess: boolean;
  activeSort: { sortBy: keyof Drawing; sortOrder: 'asc' | 'desc' }[];
  drawingsListFilterText: string;

  renameContext: RenameDrawingContext;

  //Overlays
  drawingOverlayList: DrawingOverlay[];
  drawingsRealigned: boolean;

  previousScale: Scale;

  isAutoRenameEnabled: boolean;

  textSearch: TextSearchState;
  allDrawingsTextSearch: AllDrawingsTextSearchState;
}

export interface TextSearchState {
  status: 'idle' | 'loading' | 'success' | 'failure';
  drawingId: string | null;
  query: string | null;
  matches: FileSearchMatch[];
  error: unknown;
}

export interface AllDrawingsTextSearchState {
  countStatus: 'idle' | 'loading' | 'success' | 'failure';
  searchStatus: 'idle' | 'loading' | 'success' | 'failure';
  query: string | null;
  estimateId: string | null;
  counts: FileCountResult[];
  results: FileBoundingBoxResult[];
  error: unknown;
}

export const initialState: DrawingsState = {
  convertingList: [],
  drawingsConverted: [],
  totalDrawingsToConvert: 0,
  drawingsList: [],
  previousSelectedIds: [],
  nextSelectedIds: [],

  currentDrawingsSelection: { type: DrawingsSelectionOptions.all },

  estimateId: null,
  selectedDrawingIds: [],
  busy: false,

  idsOfDrawingsWithAnnotations: [],
  isLoadDrawingsWithAnnotationsSuccess: false,
  activeSort: [
    { sortBy: 'numberText', sortOrder: 'asc' },
    { sortBy: 'name', sortOrder: 'asc' },
  ],
  drawingsListFilterText: '',

  renameContext: 'none',

  drawingOverlayList: [],
  drawingsRealigned: false,
  previousScale: null,
  isAutoRenameEnabled: true,

  textSearch: {
    status: 'idle',
    drawingId: null,
    query: null,
    matches: [],
    error: null,
  },

  allDrawingsTextSearch: {
    countStatus: 'idle',
    searchStatus: 'idle',
    query: null,
    estimateId: null,
    counts: [],
    results: [],
    error: null,
  },
};

const reducer = createReducer(
  initialState,
  on(effectsInit, (state) => {
    state = { ...state };

    // restore initial values for keys that are not already in state
    // (otherwise state restored from local storage may not contain those properties leading to runtime errors)
    Object.keys(initialState).forEach((key) => {
      if (!(key in state)) {
        state[key] = initialState[key];
      }
    });

    // select the first drawing when drawingsList is restored from local storage (on browser refresh)
    state.selectedId ||= getDigitalDrawingIdOrDefault(state.drawingsList);

    return state;
  }),
  on(saveDocumentToConvert, (state, action) => ({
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
  on(convertDrawingSuccess, (state, action) => {
    if (state.totalDrawingsToConvert === 0) {
      return {
        ...state,
      };
    }

    let updatedConvertingList = [...state.convertingList];
    let updatedDrawingsConverted = [...state.drawingsConverted];
    let convertedDrawing;

    convertedDrawing = updatedConvertingList.find((drawing) => drawing.id === action.convertId);
    updatedConvertingList = updatedConvertingList.filter((drawing) => drawing.id !== action.convertId);

    updatedDrawingsConverted.push({ name: convertedDrawing?.name, completedSuccessfully: true });

    return {
      ...state,
      convertingList: updatedConvertingList,
      drawingsConverted: updatedDrawingsConverted,
    };
  }),
  on(saveDocumentToConvertError, beginConversionError, (state, action) => {
    if (state.totalDrawingsToConvert === 0) {
      return {
        ...state,
      };
    }

    let updatedConvertingList = [...state.convertingList];
    let updatedDrawingsConverted = [...state.drawingsConverted];
    let convertedDrawing;

    convertedDrawing = updatedConvertingList.find((drawing) => drawing.id === action.drawingId);
    updatedConvertingList = updatedConvertingList.filter((drawing) => drawing.id !== action.drawingId);

    updatedDrawingsConverted.push({ name: convertedDrawing?.name, completedSuccessfully: false });

    return {
      ...state,
      convertingList: updatedConvertingList,
      drawingsConverted: updatedDrawingsConverted,
    };
  }),
  on(convertDrawingError, (state, action) => {
    if (state.totalDrawingsToConvert === 0) {
      return {
        ...state,
      };
    }

    let updatedConvertingList = [...state.convertingList];
    let updatedDrawingsConverted = [...state.drawingsConverted];

    const convertedDrawing = updatedConvertingList.find((drawing) => drawing.id === action.convertId);
    updatedConvertingList = updatedConvertingList.filter((drawing) => drawing.id !== action.convertId);
    updatedDrawingsConverted.push({ name: convertedDrawing?.name, completedSuccessfully: false });

    return {
      ...state,
      convertingList: updatedConvertingList,
      drawingsConverted: updatedDrawingsConverted,
    };
  }),
  on(convertDrawings, (state, action) => ({
    ...state,
    totalDrawingsToConvert: action.totalDrawingsToConvert + state.totalDrawingsToConvert,
  })),
  on(resetTotalDrawingsToConvert, (state) => {
    if (state.drawingsConverted.length === state.totalDrawingsToConvert) {
      return {
        ...state,
        totalDrawingsToConvert: 0,
      };
    } else {
      return {
        ...state,
      };
    }
  }),
  on(resetDrawingsConverted, (state) => {
    if (state.totalDrawingsToConvert === 0) {
      return {
        ...state,
        drawingsConverted: [],
      };
    } else {
      return {
        ...state,
      };
    }
  }),
  on(dismissFailedConversionSummary, (state) => ({
    ...state,
    totalDrawingsToConvert: 0,
    drawingsConverted: [],
  })),
  on(loadDrawings, (state, action) => {
    if (action.estimateId !== state.estimateId) {
      return {
        ...state,
        estimateId: action.estimateId,
        drawingsList: [],
        selectedDrawingIds: [],
        totalDrawingsToConvert: 0,
        convertingList: [],
        drawingsConverted: [],
      };
    }
    return {
      ...state,
      selectedDrawingIds: [],
    };
  }),
  on(refreshDrawingsSuccess, (state, action) => {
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
    };
  }),
  on(drawingsLoaded, (state, action) => {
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
    };
  }),
  on(selectDrawing, (state, action) => {
    const { previousSelectedIds, nextSelectedIds } = getUpdatedSelectedIds(
      state.selectedId,
      action.drawingId,
      state.previousSelectedIds,
      state.nextSelectedIds
    );
    return {
      ...state,
      selectedId: action.drawingId,
      previousSelectedIds,
      nextSelectedIds,
    };
  }),
  on(clearSelectedDrawing, (state, action) => ({
    ...state,
    selectedId: null,
  })),
  on(setCurrentDrawingsSelection, (state, action) => {
    if (isEqual(state.currentDrawingsSelection, action.currentDrawingsSelection)) {
      return state;
    }

    return {
      ...state,
      currentDrawingsSelection: action.currentDrawingsSelection,
    };
  }),
  on(clearDrawings, (state) => ({
    ...state,
    drawingsList: [],
    previousSelectedIds: [],
    nextSelectedIds: [],
    selectedDrawingIds: [],
    selectedId: null,
  })),
  on(deleteDrawingSuccess, (state, action) => {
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
  on(deleteDrawingsSuccess, (state, action) => {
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
  on(nextDrawingSuccess, previousDrawingSuccess, (state, action) => {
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
  on(selectPreviouslySelectedDrawing, (state) => {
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
  on(selectNextSelectedDrawing, (state, action) => {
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
  on(patchDrawing, (state, action) => {
    const changes = [
      {
        drawingId: action.drawingId,
        changes: Object.entries(action.patch).map(([key, value]) => ({ property: key as keyof DrawingPatch, value })),
      },
    ];
    return {
      ...state,
      drawingsList: setProperties(state.drawingsList, changes),
    };
  }),
  on(editDrawingNameAndNumberSuccess, (state, action) => {
    const changes = [
      {
        drawingId: action.drawingId,
        changes: [
          { property: <keyof Drawing>'name', value: action.newName },
          { property: <keyof Drawing>'numberText', value: action.newNumberText },
        ],
      },
    ];
    return {
      ...state,
      drawingsList: setProperties(state.drawingsList, changes),
    };
  }),
  on(editDrawingNameAndNumberError, (state, action) => {
    const changes = [
      {
        drawingId: action.drawingId,
        changes: [
          { property: <keyof Drawing>'name', value: action.oldName },
          { property: <keyof Drawing>'numberText', value: action.oldNumberText },
        ],
      },
    ];
    return {
      ...state,
      drawingsList: setProperties(state.drawingsList, changes),
    };
  }),
  on(editDrawingVersionText, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'versionText', action.newVersionText),
  })),
  on(editDrawingVersionTextError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'versionText', action.oldVersionText),
  })),
  on(editDrawingStatus, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'status', action.newStatus),
  })),
  on(editDrawingStatusError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'status', action.oldStatus),
  })),
  on(editDrawingRotation, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'rotation', action.newRotation),
  })),
  on(editDrawingRotationError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'rotation', action.oldRotation),
  })),
  on(editDrawingScale, DrawingCommands.syncScaleChange, (state, action) => {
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
  on(setScaleDetectionVerified, (state, action) => {
    const changes = [
      {
        drawingId: action.drawingId,
        changes: [{ property: <keyof Drawing>'isScaleDetectionVerified', value: action.status }],
      },
    ];
    return {
      ...state,
      drawingsList: setProperties(state.drawingsList, changes),
    };
  }),
  on(editMultipleDrawingsScale, (state, action) => {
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
  on(editMultipleDrawingsScaleSuccess, editMultipleDrawingsScaleError, (state) => ({
    ...state,
    busy: false,
  })),
  on(editDrawingScaleError, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'scaleId', action.oldScaleId),
  })),
  on(editDrawingMatrixSuccess, (state, action) => ({
    ...state,
    drawingsList: setProperty(state.drawingsList, action.drawingId, 'transformMatrix', action.matrix),
  })),
  on(saveLegend, (state, action) => {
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
  on(selectDrawingIds, (state, action) => ({
    ...state,
    selectedDrawingIds: action.drawingIds,
  })),
  on(clearSelectedDrawingIds, (state, action) => ({
    ...state,
    selectedDrawingIds: [],
  })),
  on(getDrawingsWithAnnotations, (state, action) => ({
    ...state,
    isLoadDrawingsWithAnnotationsSuccess: false,
  })),
  on(getDrawingsWithAnnotationsSuccess, (state, action) => {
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
  on(setDrawingHasAnnotations, (state, action) => {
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
  on(setDrawingHasNoAnnotations, (state, action) => {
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
  on(setDrawingsListFilterText, (state, action) => ({
    ...state,
    drawingsListFilterText: action.text || '',
  })),
  on(setRenameDrawingContext, (state, action) => ({
    ...state,
    renameContext: action.context,
  })),
  on(sortDrawings, (state, action) => ({
    ...state,
    activeSort: action.sortOptions,
  })),
  on(saveDrawingOverlaySuccess, (state, action) => {
    const overlayList = [...state.drawingOverlayList, action.overlay];

    state = {
      ...state,
      drawingOverlayList: overlayList,
    };
    return state;
  }),
  on(replaceDrawingOverlaySuccess, (state, action) => {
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
  on(updateDrawingOverlaySuccess, (state, action) => {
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
  on(getDrawingOverlaysSuccess, (state, action) => ({
    ...state,
    drawingOverlayList: action.overlays,
  })),
  on(saveAndSwapDrawingOverlaySuccess, (state, action) => ({
    ...state,
    drawingOverlayList: action.overlays,
  })),
  on(deleteDrawingOverlaySuccess, (state, action) => {
    const drawingOverlaysList = state.drawingOverlayList.filter((overlay) => overlay.id !== action.drawingOverlayId);
    state = {
      ...state,
      drawingOverlayList: drawingOverlaysList,
    };
    return state;
  }),
  on(getDrawingOverlaysError, (state, action) => ({
    ...state,
    drawingOverlayList: [],
  })),
  on(realignDrawingOverlay, realignDrawingOverlayError, (state, action) => {
    state = {
      ...state,
      drawingsRealigned: false,
    };
    return state;
  }),
  on(realignDrawingOverlaySuccess, (state, action) => {
    state = {
      ...state,
      drawingsRealigned: true,
    };
    return state;
  }),
  on(scaleChange, DrawingCommands.scaleChangeInProgress,(state, action) => {
    const changes = [
      {
        drawingId: action.drawing.id,
        changes: [
          { property: <keyof Drawing>'scale', value: action.newScale },
          { property: <keyof Drawing>'scaleId', value: action.newScale.id },
        ],
      },
    ];
    return {
      ...state,
      drawingsList: setProperties(state.drawingsList, changes),
      previousScale: action.drawing.scale,
    };
  }),
  on(DrawingCommands.revertScaleChange, (state, action) => {
    const changes = [
      {
        drawingId: action.drawingId,
        changes: [
          { property: <keyof Drawing>'scale', value: state.previousScale },
          { property: <keyof Drawing>'scaleId', value: state.previousScale.id },
        ],
      },
    ];
    return {
      ...state,
      drawingsList: setProperties(state.drawingsList, changes),
      previousScale: null,
    };
  }),
  on(setDrawingsAutoRenameCheckbox, (state, action) => ({
    ...state,
    isAutoRenameEnabled: action.isAutoRenameEnabled,
  })),
  on(TextSearchActions.searchDrawing, (state, action) => ({
    ...state,
    textSearch: {
      status: 'loading' as const,
      drawingId: action.drawingId,
      query: action.query,
      matches: [],
      error: null,
    },
  })),
  on(TextSearchActions.searchDrawingSuccess, (state, action) => ({
    ...state,
    textSearch: {
      ...state.textSearch,
      status: 'success' as const,
      matches: action.matches,
      error: null,
    },
  })),
  on(TextSearchActions.searchDrawingFailure, (state, action) => ({
    ...state,
    textSearch: {
      ...state.textSearch,
      status: 'failure' as const,
      matches: [],
      error: action.error,
    },
  })),
  on(TextSearchActions.clearTextSearch, (state) => ({
    ...state,
    textSearch: {
      status: 'idle' as const,
      drawingId: null,
      query: null,
      matches: [],
      error: null,
    },
  })),
  on(AllDrawingsTextSearchActions.countAllDrawings, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      countStatus: 'loading' as const,
      estimateId: action.estimateId,
      query: action.query,
      counts: [],
      error: null,
    },
  })),
  on(AllDrawingsTextSearchActions.countAllDrawingsSuccess, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      countStatus: 'success' as const,
      counts: action.counts,
      error: null,
    },
  })),
  on(AllDrawingsTextSearchActions.countAllDrawingsFailure, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      countStatus: 'failure' as const,
      counts: [],
      error: action.error,
    },
  })),
  on(AllDrawingsTextSearchActions.searchAllDrawings, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      searchStatus: 'loading' as const,
      estimateId: action.estimateId,
      query: action.query,
      results: [],
      error: null,
    },
  })),
  on(AllDrawingsTextSearchActions.searchAllDrawingsSuccess, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      searchStatus: 'success' as const,
      results: action.results,
      error: null,
    },
  })),
  on(AllDrawingsTextSearchActions.searchAllDrawingsFailure, (state, action) => ({
    ...state,
    allDrawingsTextSearch: {
      ...state.allDrawingsTextSearch,
      searchStatus: 'failure' as const,
      results: [],
      error: action.error,
    },
  })),
  on(AllDrawingsTextSearchActions.clearAllDrawingsTextSearch, (state) => ({
    ...state,
    allDrawingsTextSearch: {
      countStatus: 'idle' as const,
      searchStatus: 'idle' as const,
      query: null,
      estimateId: null,
      counts: [],
      results: [],
      error: null,
    },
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
