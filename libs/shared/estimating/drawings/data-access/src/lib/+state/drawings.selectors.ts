import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  ConnectFileOrFolderItem,
  Drawing,
  DrawingsSelection,
  DrawingsSelectionOptions,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import { projectsQuery } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FSObject } from 'trimble-connect-sdk';
import { DRAWINGS_FEATURE_KEY, DrawingsState } from './drawings.reducer';
import { UNSYNCED_DRAWINGS_FEATURE_KEY, UnSyncedDrawingsState } from './unsynced-drawings.reducer';

const getDrawingsState = createFeatureSelector<DrawingsState>(DRAWINGS_FEATURE_KEY);
const getUnsyncedDrawingsState = createFeatureSelector<UnSyncedDrawingsState>(UNSYNCED_DRAWINGS_FEATURE_KEY);

const getDrawingsLoaded = createSelector(getDrawingsState, (state: DrawingsState) => state.loaded);
const getDrawingsRealigned = createSelector(getDrawingsState, (state: DrawingsState) => state.drawingsRealigned);

const getError = createSelector(getDrawingsState, (state: DrawingsState) => state.error);
const getActiveSort = createSelector(getDrawingsState, (state) => state.activeSort);
const getDrawingsList = createSelector(getDrawingsState, (state) => state.drawingsList);
const getSortedDrawings = createSelector(getDrawingsList, getActiveSort, (drawingsList: Drawing[], activeSort) => {
  const sortedList = [...drawingsList].sort((a, b) => {
    if (a[activeSort.sortBy] === b[activeSort.sortBy]) {
      return activeSort.sortOrder === 'asc'
        ? a.name.localeCompare(b.name, undefined, {
            numeric: true,
            sensitivity: 'base',
          })
        : b.name.localeCompare(a.name, undefined, {
            numeric: true,
            sensitivity: 'base',
          });
    }
    return activeSort.sortOrder === 'asc'
      ? ('' + a[activeSort.sortBy]).localeCompare('' + b[activeSort.sortBy], undefined, {
          numeric: true,
          sensitivity: 'base',
        })
      : ('' + b[activeSort.sortBy]).localeCompare('' + a[activeSort.sortBy], undefined, {
          numeric: true,
          sensitivity: 'base',
        });
  });

  const ndIndex = sortedList.findIndex((drawing) => drawing.order === 1000000);
  if (ndIndex > -1) {
    sortedList.unshift(sortedList[ndIndex]);
    sortedList.splice(ndIndex + 1, 1);
  }

  return sortedList;
});

const getAllActiveDrawings = createSelector(getSortedDrawings, (drawings: Drawing[]) => {
  return drawings.filter((drawing) => !drawing.activeVersionId);
});

const getAllActiveAndInactiveDrawings = createSelector(getSortedDrawings, (drawings: Drawing[]) => {
  return drawings;
});

const getConvertingDrawings = createSelector(getDrawingsState, (state: DrawingsState) => {
  return state.convertingList;
});

const getTotalDrawingsToUpload = createSelector(getDrawingsState, (state: DrawingsState) => {
  return state.totalDrawingsToUpload;
});

const getDrawingsConvertedList = createSelector(getDrawingsState, (state: DrawingsState) => {
  return state.drawingsConvertedList;
});

const getAllDrawingScales = createSelector(getDrawingsState, getDrawingsLoaded, (state: DrawingsState, isLoaded) => {
  if (isLoaded) {
    const drawingsWithScale = state.drawingsList.filter((drawing) => drawing.scaleId);
    return drawingsWithScale.map((drawing) => ({
      scale: drawing.scaleId,
      drawingName: drawing.name,
    }));
  }
  return [];
});

const getSelectedId = createSelector(getDrawingsState, (state: DrawingsState) => state.selectedId);
const getSelectedDrawing = createSelector(getAllActiveDrawings, getSelectedId, (drawings, id) =>
  drawings.find((d) => d.id === id)
);

const getIsDigitalDrawing = createSelector(getSelectedDrawing, (selectedDrawing: Drawing) => {
  return selectedDrawing ? selectedDrawing.isDigitalDrawing : false;
});

const getScales = createSelector(getDrawingsState, (state: DrawingsState) => state.scales);

const getSelectedScaleId = createSelector(getDrawingsState, (state: DrawingsState) => state.selectedDrawingScaleId);

const getCalibratedDrawingScale = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.calibratedDrawingScale
);

const getActiveDrawingScale = createSelector(getSelectedDrawing, getScales, (drawing, scales) => {
  let result: Scale = null;
  if (drawing && drawing.scale) {
    // If drawing has as scale, it is a "new" scale and we can use it straight from the drawing
    return drawing.scale;
  }
  if (drawing && scales) {
    result = scales.find((it) => it.id === drawing.scaleId);
  }
  return result ? Object.assign({}, result) : undefined;
});

const getAllCalibratedDrawingScales = createSelector(getDrawingsState, (state: DrawingsState) => {
  const calibratedScales: Scale[] = [];
  state.drawingsList.forEach((drawing) => {
    if (
      drawing.scale?.scaleType === ScaleType.Calibrated &&
      !calibratedScales.some((cs) => cs.id === drawing.scaleId)
    ) {
      calibratedScales.push(drawing.scale);
    }
  });

  return [...calibratedScales, ...state.scales.filter((x) => x.drawingId != null && x.scaleType === 0)];
});

const getSelectedDrawingScale = createSelector(getScales, getSelectedScaleId, (scales, id) => {
  const result = scales.find((it) => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const getSuggestedScale = createSelector(getScales, getCalibratedDrawingScale, (scales, calibratedScale) => {
  let closest = null;
  if (calibratedScale) {
    closest = scales.reduce(function (prev, curr) {
      return curr.drawingUoM.isMetric === calibratedScale.drawingUoM.isMetric &&
        Math.abs(curr.drawingLength - calibratedScale.drawingLength) <
          Math.abs(prev.drawingLength - calibratedScale.drawingLength)
        ? curr
        : prev;
    });
  }
  return closest;
});

const getSelectedDrawingIds = createSelector(getDrawingsState, (state: DrawingsState) => state.selectedDrawingIds);
const getBusy = createSelector(getDrawingsState, (state) => state.busy);

const getIsDrawingSwapComplete = createSelector(getDrawingsState, (state) => state.isDrawingSwapComplete);
const getIsDrawingSwapError = createSelector(getDrawingsState, (state) => state.isDrawingSwapError);

const getLoadDrawingsWithAnnotationsSuccess = createSelector(
  getDrawingsState,
  (state) => state.isLoadDrawingsWithAnnotationsSuccess
);

const getDrawingsListFilterText = createSelector(getDrawingsState, (state) => state.drawingsListFilterText);

const getRenameContext = createSelector(getDrawingsState, (state) => state.renameContext);

const getDrawingOverlayList = createSelector(getDrawingsState, (state) => state.drawingOverlayList);

const getCurrentDrawingsSelection = createSelector(
  getUnsyncedDrawingsState,
  (unSyncedDrawings) => unSyncedDrawings.currentDrawingsSelection
);

const getDrawingsFilesAndFolders = (
  filesAndFolders: FSObject[],
  selectedProject: ProjectResponse,
  allDrawings: Drawing[]
) => {
  const drawingsConnectFileIds = allDrawings.map((drawing) => drawing.connectFileId).filter(Boolean);
  const drawingsFilesOrFolders: ConnectFileOrFolderItem[] = mapToConnectFileOrFolderItems(
    filesAndFolders,
    selectedProject?.rootId,
    drawingsConnectFileIds
  );
  const filteredItems = drawingsFilesOrFolders.filter(
    (item) => item.type == FOLDER_TYPE || drawingsConnectFileIds?.includes(item.id)
  );

  return excludeFilesAndEmptyFoldersAndSortByName(filteredItems);
};

const getUnmanagedDrawingsFromFilesAndFolders = (
  allDrawings: Drawing[],
  drawingsFilesAndFolders: ConnectFileOrFolderItem[]
) => {
  return allDrawings.filter((drawing) => {
    return (
      !drawing.connectFileId ||
      !drawingsFilesAndFolders.some((file) => file.id === drawing.connectFileId && file.parentId)
    );
  });
};

const getCurrentDrawingsFromSelection = (
  allDrawings: Drawing[],
  unmanagedDrawings: Drawing[],
  selection: DrawingsSelection,
  drawingsFilesAndFolders: ConnectFileOrFolderItem[]
) => {
  switch (selection?.type) {
    case DrawingsSelectionOptions.unmanaged: {
      return unmanagedDrawings;
    }
    case DrawingsSelectionOptions.folder: {
      const selectedFiles = drawingsFilesAndFolders.filter((fileOrFolder) => fileOrFolder.parentId === selection.id);
      const filteredDrawingList = allDrawings.filter((drawing) => {
        return selectedFiles.some((selectedConnectFile) => drawing.connectFileId === selectedConnectFile.id);
      });

      return filteredDrawingList;
    }
    case DrawingsSelectionOptions.all:
    default:
      return allDrawings;
  }
};

const getActiveDrawingsFilesAndFolders = createSelector(
  projectsQuery.getFilesAndFolders,
  projectsQuery.getSelectedProject,
  getAllActiveDrawings,
  (filesAndFolders, selectedProject, allDrawings) => {
    return getDrawingsFilesAndFolders(filesAndFolders, selectedProject, allDrawings);
  }
);

const getActiveAndInactiveDrawingsFilesAndFolders = createSelector(
  projectsQuery.getFilesAndFolders,
  projectsQuery.getSelectedProject,
  getAllActiveAndInactiveDrawings,
  (filesAndFolders, selectedProject, allDrawings) => {
    return getDrawingsFilesAndFolders(filesAndFolders, selectedProject, allDrawings);
  }
);

const getUnmanagedActiveDrawings = createSelector(
  getAllActiveDrawings,
  getActiveDrawingsFilesAndFolders,
  (allDrawings, drawingsFilesAndFolders) => {
    return getUnmanagedDrawingsFromFilesAndFolders(allDrawings, drawingsFilesAndFolders);
  }
);

const getUnmanagedActiveAndInactiveDrawings = createSelector(
  getAllActiveAndInactiveDrawings,
  getActiveAndInactiveDrawingsFilesAndFolders,
  (allDrawings, drawingsFilesAndFolders) => {
    return getUnmanagedDrawingsFromFilesAndFolders(allDrawings, drawingsFilesAndFolders);
  }
);

const getCurrentActiveDrawings = createSelector(
  getAllActiveDrawings,
  getUnmanagedActiveDrawings,
  getCurrentDrawingsSelection,
  getActiveDrawingsFilesAndFolders,
  (allDrawings, unmanagedDrawings, selection, drawingsFilesAndFolders) => {
    return getCurrentDrawingsFromSelection(allDrawings, unmanagedDrawings, selection, drawingsFilesAndFolders);
  }
);

const getCurrentActiveAndInactiveDrawings = createSelector(
  getAllActiveAndInactiveDrawings,
  getUnmanagedActiveAndInactiveDrawings,
  getCurrentDrawingsSelection,
  getActiveAndInactiveDrawingsFilesAndFolders,
  (allDrawings, unmanagedDrawings, selection, drawingsFilesAndFolders) => {
    return getCurrentDrawingsFromSelection(allDrawings, unmanagedDrawings, selection, drawingsFilesAndFolders);
  }
);

export const drawingsQuery = {
  getDrawingsLoaded,
  getError,
  getAllActiveDrawings,
  getAllActiveAndInactiveDrawings,
  getConvertingDrawings,
  getSelectedId,
  getSelectedDrawing,
  getAllDrawingScales,
  getActiveDrawingScale,
  getSelectedScaleId,
  getSelectedDrawingScale,
  getCalibratedDrawingScale,
  getSuggestedScale,
  getIsDigitalDrawing,
  getIsDrawingSwapComplete,
  getIsDrawingSwapError,
  getLoadDrawingsWithAnnotationsSuccess,
  getActiveSort,

  getSelectedDrawingIds,
  getAllCalibratedDrawingScales,
  getBusy,

  getDrawingsListFilterText,

  getRenameContext,

  getDrawingOverlayList,
  getDrawingsRealigned,

  getCurrentDrawingsSelection,

  getCurrentActiveDrawings,
  getCurrentActiveAndInactiveDrawings,
  getActiveDrawingsFilesAndFolders,
  getActiveAndInactiveDrawingsFilesAndFolders,
  getUnmanagedActiveDrawings,
  getUnmanagedActiveAndInactiveDrawings,
  getTotalDrawingsToUpload,
  getDrawingsConvertedList,
};
