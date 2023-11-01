import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  ConnectFileOrFolderItem,
  Drawing,
  DrawingsSelectionOptions,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { projectsQuery } from '@hcworkspace/shared/platform/projects/data-access';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { excludeFilesAndEmptyFoldersAndSortByName, mapToConnectFileOrFolderItems } from '@hcworkspace/shared/platform/project-files/util';
import { DRAWINGS_FEATURE_KEY, DrawingsState } from './drawings.reducer';
import { UNSYNCED_DRAWINGS_FEATURE_KEY, UnSyncedDrawingsState } from './unsynced-drawings.reducer';

const getDrawingsState = createFeatureSelector<DrawingsState>(DRAWINGS_FEATURE_KEY);
const getUnsyncedDrawingsState = createFeatureSelector<UnSyncedDrawingsState>(UNSYNCED_DRAWINGS_FEATURE_KEY);

const getDrawingsLoaded = createSelector(getDrawingsState, (state: DrawingsState) => state.loaded);
const getLoadedUoMs = createSelector(getDrawingsState, (state: DrawingsState) => state.uomsLoaded);

const getError = createSelector(getDrawingsState, (state: DrawingsState) => state.error);
const getActiveSort = createSelector(getDrawingsState, (state) => state.activeSort);
const getDrawingsList = createSelector(getDrawingsState, (state) => state.drawingsList);
const getAllDrawings = createSelector(getDrawingsList, getActiveSort, (drawingsList: Drawing[], activeSort) => {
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

const getConvertingDrawings = createSelector(getDrawingsState, (state: DrawingsState) => {
  return state.convertingList;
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
const getSelectedDrawings = createSelector(getAllDrawings, getSelectedId, (drawings, id) =>
  drawings.find((d) => d.id === id)
);

const getIsDigitalDrawing = createSelector(getSelectedDrawings, (selectedDrawing: Drawing) => {
  return selectedDrawing ? selectedDrawing.isDigitalDrawing : false;
});
const getScalesLoaded = createSelector(getDrawingsState, (state: DrawingsState) => state.scalesLoaded);

const getScales = createSelector(getDrawingsState, (state: DrawingsState) => state.scales);

const getLoadedScales = createSelector(getScales, getScalesLoaded, (scales: Scale[], isLoaded) => {
  return isLoaded ? scales : [];
});

const getSelectedScaleId = createSelector(getDrawingsState, (state: DrawingsState) => state.selectedDrawingScaleId);

const getCalibratedDrawingScale = createSelector(
  getDrawingsState,
  (state: DrawingsState) => state.calibratedDrawingScale
);

const getActiveDrawingScale = createSelector(getSelectedDrawings, getLoadedScales, (drawing, scales) => {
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
  const calibratedScales = [];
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

const getSelectedDrawingScale = createSelector(getLoadedScales, getSelectedScaleId, (scales, id) => {
  const result = scales.find((it) => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const getSuggestedScale = createSelector(getLoadedScales, getCalibratedDrawingScale, (scales, calibratedScale) => {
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

const getAllUoMs = createSelector(getDrawingsState, getLoadedUoMs, (state: DrawingsState, isLoaded) => {
  return isLoaded ? state.uoms : [];
});

const getSelectedDrawingIds = createSelector(getDrawingsState, (state: DrawingsState) => state.selectedDrawingIds);

// Conversion Serverless
const getPendingConversions = createSelector(getDrawingsState, (state: DrawingsState) => state.pendingConversions);

const getConversionResults = createSelector(getDrawingsState, (state: DrawingsState) => state.conversionResults);

const getBusy = createSelector(getDrawingsState, (state) => state.busy);

const getIsDrawingSwapComplete = createSelector(getDrawingsState, (state) => state.isDrawingSwapComplete);
const getIsDrawingSwapError = createSelector(getDrawingsState, (state) => state.isDrawingSwapError);

const getLoadDrawingsWithAnnotationsSuccess = createSelector(
  getDrawingsState,
  (state) => state.isLoadDrawingsWithAnnotationsSuccess
);

const getDrawingsListFilterText = createSelector(getDrawingsState, (state) => state.drawingsListFilterText);

const getDrawingOverlayList = createSelector(getDrawingsState, (state) => state.drawingOverlayList);

const getCurrentDrawingsSelection = createSelector(
  getUnsyncedDrawingsState,
  (unSyncedDrawings) => unSyncedDrawings.currentDrawingsSelection
);

const getDrawingsFilesAndFolders = createSelector(
  projectsQuery.getFilesAndFolders,
  projectsQuery.getSelectedProject,
  getAllDrawings,
  (filesAndFolders, selectedProject, allDrawings) => {
    const drawingsFilesOrFolders: ConnectFileOrFolderItem[] = mapToConnectFileOrFolderItems(
      filesAndFolders,
      selectedProject?.rootId
    );

    const drawingsConnectFileIds = allDrawings.map((drawing) => drawing.connectFileId).filter(Boolean);
    const filteredItems = drawingsFilesOrFolders.filter(
      (item) => item.type == FOLDER_TYPE || drawingsConnectFileIds?.includes(item.id)
    );

    return excludeFilesAndEmptyFoldersAndSortByName(filteredItems);
  }
);

const getUnmanagedDrawings = createSelector(
  getAllDrawings,
  getDrawingsFilesAndFolders,
  (allDrawings, drawingsFilesAndFolders) => {
    return allDrawings.filter((drawing) => {
      return (
        !drawing.connectFileId ||
        !drawingsFilesAndFolders.some((file) => file.id === drawing.connectFileId && file.parentId)
      );
    });
  }
);

const getCurrentDrawings = createSelector(
  getAllDrawings,
  getUnmanagedDrawings,
  getCurrentDrawingsSelection,
  getDrawingsFilesAndFolders,
  (allDrawings, unmanagedDrawings, selection, drawingsFilesAndFolders) => {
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
  }
);

export const drawingsQuery = {
  getDrawingsLoaded,
  getScalesLoaded,
  getError,
  getAllDrawings,
  getConvertingDrawings,
  getSelectedId,
  getSelectedDrawings,
  getLoadedScales,
  getAllDrawingScales,
  getActiveDrawingScale,
  getSelectedScaleId,
  getSelectedDrawingScale,
  getCalibratedDrawingScale,
  getSuggestedScale,
  getAllUoMs,
  getIsDigitalDrawing,
  getLoadedUoMs,
  getIsDrawingSwapComplete,
  getIsDrawingSwapError,
  getLoadDrawingsWithAnnotationsSuccess,
  getActiveSort,

  // Conversion Serverless
  getPendingConversions,
  getConversionResults,

  getSelectedDrawingIds,
  getAllCalibratedDrawingScales,
  getBusy,

  getDrawingsListFilterText,

  getDrawingOverlayList,

  getCurrentDrawingsSelection,
  getCurrentDrawings,
  getDrawingsFilesAndFolders,
  getUnmanagedDrawings,
};
