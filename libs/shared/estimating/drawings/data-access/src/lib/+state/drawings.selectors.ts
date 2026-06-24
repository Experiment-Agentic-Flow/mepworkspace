import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  ConnectFileOrFolderItem,
  Drawing,
  DrawingsSelection,
  DrawingsSelectionOptions,
  FOLDER_TYPE,
} from '@hcworkspace/shared/estimating/drawings/model';
import { AllDrawingsTextSearchState, TextSearchState } from './drawings.reducer';
import {
  excludeFilesAndEmptyFoldersAndSortByName,
  mapToConnectFileOrFolderItems,
} from '@hcworkspace/shared/platform/project-files/util';
import { projectsQuery } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FSObject } from 'trimble-connect-sdk';
import { DRAWINGS_FEATURE_KEY, DrawingsState } from './drawings.reducer';

const DEFAULT_DRAWINGS_SORT = [{ sortBy: 'name' as keyof Drawing, sortOrder: 'asc' }];

const getDrawingsState = createFeatureSelector<DrawingsState>(DRAWINGS_FEATURE_KEY);

const getDrawingsRealigned = createSelector(getDrawingsState, (state: DrawingsState) => state.drawingsRealigned);

const getError = createSelector(getDrawingsState, (state: DrawingsState) => state.error);
const getActiveSort = createSelector(getDrawingsState, (state) => state.activeSort);
const getDrawingsList = createSelector(getDrawingsState, (state) => state.drawingsList);
const getSortedDrawings = createSelector(
  getDrawingsList,
  getActiveSort,
  (drawingsList: Drawing[], activeSortOptions) => {
    const sortOptions = activeSortOptions?.length > 0 ? activeSortOptions : DEFAULT_DRAWINGS_SORT;

    const sortedList = [...drawingsList].sort((a, b) => {
      for (const { sortBy, sortOrder } of sortOptions) {
        const aValue = a[sortBy];
        const bValue = b[sortBy];

        if (aValue == null && bValue == null) continue;
        if (aValue == null) return sortOrder === 'asc' ? 1 : -1;
        if (bValue == null) return sortOrder === 'asc' ? -1 : 1;

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          const comparison = aValue.localeCompare(bValue, undefined, {
            numeric: true,
            sensitivity: 'base',
          });

          if (comparison !== 0) {
            return sortOrder === 'asc' ? comparison : -comparison;
          }
        } else if (aValue !== bValue) {
          if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
          if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        }
      }

      return 0;
    });

    const noDrawingIndex = sortedList.findIndex((drawing) => !drawing.id);
    if (noDrawingIndex > -1) {
      sortedList.unshift(sortedList[noDrawingIndex]);
      sortedList.splice(noDrawingIndex + 1, 1);
    }

    return sortedList;
  }
);

const getAllActiveDrawings = createSelector(getSortedDrawings, (drawings: Drawing[]) => {
  return drawings.filter((drawing) => !drawing.activeVersionId);
});

const getAllActiveAndInactiveDrawings = createSelector(getSortedDrawings, (drawings: Drawing[]) => {
  return drawings;
});

const getConvertingDrawings = createSelector(getDrawingsState, (state: DrawingsState) => {
  return state.convertingList;
});

const getTotalDrawingsToConvert = createSelector(getDrawingsState, (state: DrawingsState) => {
  return state.totalDrawingsToConvert;
});

const getDrawingsConverted = createSelector(getDrawingsState, (state: DrawingsState) => {
  return state.drawingsConverted;
});

const getSelectedId = createSelector(getDrawingsState, (state: DrawingsState) => state.selectedId);
const getSelectedDrawing = createSelector(getAllActiveDrawings, getSelectedId, (drawings, id) =>
  drawings.find((d) => d.id === id)
);

const getIsDigitalDrawing = createSelector(getSelectedDrawing, (selectedDrawing: Drawing) => {
  return selectedDrawing ? selectedDrawing.isDigitalDrawing : false;
});

const getActiveDrawingScale = createSelector(getSelectedDrawing, (drawing) => {
  return drawing?.scale;
});

const getAllCalibratedDrawingScales = createSelector(getDrawingsList, (drawingsList) => {
  const calibratedScales: Scale[] = [];
  drawingsList.forEach((drawing) => {
    if (
      drawing.scale?.scaleType === ScaleType.Calibrated &&
      !calibratedScales.some((cs) => cs.id === drawing.scaleId)
    ) {
      calibratedScales.push(drawing.scale);
    }
  });

  return calibratedScales;
});

const getRawSelectedDrawingIds = createSelector(getDrawingsState, (state: DrawingsState) => state.selectedDrawingIds);
const getSelectedDrawingIds = createSelector(
  getRawSelectedDrawingIds,
  getAllActiveDrawings,
  (selectedDrawingIds, activeDrawings) => {
    return new Set([...selectedDrawingIds].filter((id) => activeDrawings.some((drawing) => drawing.id === id)));
  }
);

const getBusy = createSelector(getDrawingsState, (state) => state.busy);

const getLoadDrawingsWithAnnotationsSuccess = createSelector(
  getDrawingsState,
  (state) => state.isLoadDrawingsWithAnnotationsSuccess
);

const getDrawingsListFilterText = createSelector(getDrawingsState, (state) => state.drawingsListFilterText);

const getRenameContext = createSelector(getDrawingsState, (state) => state.renameContext);

const getDrawingOverlayList = createSelector(getDrawingsState, (state) => state.drawingOverlayList);

const getCurrentDrawingsSelection = createSelector(getDrawingsState, (state) => state.currentDrawingsSelection);

const getIsAutoRenameEnabled = createSelector(getDrawingsState, (state) => state.isAutoRenameEnabled);

const getDrawingsFilesAndFolders = (filesAndFolders: FSObject[], selectedProject: Project, allDrawings: Drawing[]) => {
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

const getFilteredActiveDrawings = createSelector(
  getCurrentActiveDrawings,
  getDrawingsListFilterText,
  (activeDrawings, drawingsListFilterText) => {
    if (!drawingsListFilterText) {
      return activeDrawings;
    }

    const searchText = drawingsListFilterText.toLowerCase().trim();
    return activeDrawings.filter((drawing) => {
      const title = drawing.numberText ? `${drawing.numberText} - ${drawing.name}` : drawing.name;
      return title.toLowerCase().includes(searchText);
    });
  }
);

const getTextSearchState = createSelector(getDrawingsState, (state): TextSearchState => state.textSearch);
const getTextSearchMatches = createSelector(getTextSearchState, (s) => s.matches);
const getTextSearchStatus = createSelector(getTextSearchState, (s) => s.status);

const getAllDrawingsTextSearchState = createSelector(
  getDrawingsState,
  (state): AllDrawingsTextSearchState => state.allDrawingsTextSearch
);
const getAllDrawingsTextSearchCountStatus = createSelector(getAllDrawingsTextSearchState, (s) => s.countStatus);
const getAllDrawingsTextSearchCounts = createSelector(getAllDrawingsTextSearchState, (s) => s.counts);

export const drawingsQuery = {
  getError,
  getAllActiveDrawings,
  getAllActiveAndInactiveDrawings,
  getConvertingDrawings,
  getSelectedId,
  getSelectedDrawing,
  getActiveDrawingScale,
  getIsDigitalDrawing,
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
  getFilteredActiveDrawings,
  getActiveDrawingsFilesAndFolders,
  getActiveAndInactiveDrawingsFilesAndFolders,
  getUnmanagedActiveDrawings,
  getUnmanagedActiveAndInactiveDrawings,
  getTotalDrawingsToConvert,
  getDrawingsConverted,
  getIsAutoRenameEnabled,
  getTextSearchState,
  getTextSearchMatches,
  getTextSearchStatus,
  getAllDrawingsTextSearchState,
  getAllDrawingsTextSearchCountStatus,
  getAllDrawingsTextSearchCounts,
};
