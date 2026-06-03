import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  ConnectFileOrFolderItem,
  Drawing,
  DrawingOverlay,
  DrawingsSelectionOptions,
} from '@hcworkspace/shared/estimating/drawings/model';
import { PROJECTS_FEATURE_KEY, ProjectsState } from '@hcworkspace/shared/platform/projects/data-access';
import { Project, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';
import { DRAWINGS_FEATURE_KEY, DrawingsState } from './drawings.reducer';
import { drawingsQuery } from './drawings.selectors';

describe('Drawings Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const createDrawings = (id: string, name = '', scaleId = '', connectFileId = ''): Drawing =>
    ({
      id: id,
      name: name,
      scaleId: scaleId,
      connectFileId: connectFileId,
    }) as any;

  const createDrawingPreviousVersion = (
    id: string,
    activeVersionId: string,
    name = '',
    scaleId = '',
    connectFileId = ''
  ): Drawing =>
    ({
      id: id,
      name: name,
      activeVersionId: activeVersionId,
      scaleId: scaleId,
      connectFileId: connectFileId,
    }) as any;

  const createScales = (id: string, length: number = 0, scaleType = 0, drawingId = null): Scale =>
    ({
      id: id,
      drawingLength: length,
      drawingUoM: { isMetric: true },
      scaleType: scaleType,
      drawingId: drawingId,
    }) as any;

  let storeState: {
    [DRAWINGS_FEATURE_KEY]: DrawingsState;
    [PROJECTS_FEATURE_KEY]: ProjectsState;
  };

  beforeEach(() => {
    storeState = {
      [DRAWINGS_FEATURE_KEY]: {
        drawingsList: [
          createDrawings('DRAWING-AAA'),
          createDrawings('DRAWING-BBB'),
          createDrawings('DRAWING-CCC'),
          createDrawingPreviousVersion('DRAWING-PREV-VERSION', 'DRAWING-AAA'),
        ],
        selectedId: 'DRAWING-BBB',
        currentDrawingsSelection: { type: DrawingsSelectionOptions.all },
        error: ERROR_MSG,
        convertingList: [createDrawings('DRAWING-DDD'), createDrawings('DRAWING-EEE')],
        selectedDrawingIds: [],
        activeSort: [{ sortBy: 'scale', sortOrder: 'asc' }],
        drawingsListFilterText: '',
        drawingOverlayList: [],
        drawingsRealigned: true,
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
        totalDrawingsToConvert: 20,
      } as DrawingsState,
      [PROJECTS_FEATURE_KEY]: {
        projects: [
          { id: 'test1', name: 'Project 1' },
          { id: 'test2', name: 'Project 2' },
        ] as Project[],
        projectStatus: ProjectStatus.Undefined,
        selectedProjectId: undefined,
        connectLicenseId: '',
        selectedProjectUsers: undefined,
        filesAndFolders: [],
        address: undefined,
      } as ProjectsState,
    };
  });

  describe('getAllDrawings()', () => {
    it('should return the list of drawings', () => {
      const results = drawingsQuery.getAllActiveDrawings(storeState);
      const selId = results[1].id;

      expect(results.length).toBe(3);
      expect(selId).toBe('DRAWING-BBB');
    });

    it('should place the "No drawing" drawing at the start of the list-sort by scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, name: 'Drawing Page 10' },
        { id: 'drawing-1', order: 2, name: 'Drawing Page 2' },
        { id: 'drawing-1', order: 3, name: 'Drawing Page 1' },
        { id: 'noDrawing', order: 1000000, name: 'No Drawing' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [{ sortBy: 'scale', sortOrder: 'asc' }],
        },
        projects: {} as ProjectsState,
      };
      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results[0].name).toEqual('No Drawing');
    });
  });

  describe('getAllDrawings()', () => {
    it('should return the list of drawings', () => {
      const results = drawingsQuery.getAllActiveDrawings(storeState);
      const selId = results[1].id;

      expect(results.length).toBe(3);
      expect(selId).toBe('DRAWING-BBB');
    });

    it('should return list of drawings as desc order when sortOrder is desc', () => {
      const drawings = [{ id: 'drawing-1' }, { id: 'drawing-3' }, { id: 'drawing-2' }] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [{ sortBy: 'id', sortOrder: 'desc' }],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(3);
      expect(results).toEqual([{ id: 'drawing-3' }, { id: 'drawing-2' }, { id: 'drawing-1' }] as Drawing[]);
    });

    it('should place the "No drawing" drawing at the start of the list-sort by order', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, name: 'Drawing Page 10' },
        { id: 'drawing-1', order: 2, name: 'Drawing Page 2' },
        { id: 'drawing-1', order: 3, name: 'Drawing Page 1' },
        { id: 'noDrawing', order: 1000000, name: 'No Drawing' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [{ sortBy: 'order', sortOrder: 'asc' }],
        },
        projects: {} as ProjectsState,
      };
      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results[0].name).toEqual('No Drawing');
    });

    it('should place the "No drawing" drawing at the start of the list-sort by scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, name: 'Drawing Page 10' },
        { id: 'drawing-1', order: 2, name: 'Drawing Page 2' },
        { id: 'drawing-1', order: 3, name: 'Drawing Page 1' },
        { id: 'noDrawing', order: 1000000, name: 'No Drawing' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [{ sortBy: 'scale', sortOrder: 'asc' }],
        },
        projects: {} as ProjectsState,
      };
      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results[0].name).toEqual('No Drawing');
    });

    it('should return list of drawings as asc order when sortOrder is asc', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing Page 10' },
        { id: 'drawing-1', name: 'Drawing Page 2' },
        { id: 'drawing-1', name: 'Drawing Page 1' },
        { id: 'drawing-1', name: 'Drawing Page 12' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [{ sortBy: 'name', sortOrder: 'asc' }],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(4);
      expect(results).toEqual([
        { id: 'drawing-1', name: 'Drawing Page 1' },
        { id: 'drawing-1', name: 'Drawing Page 2' },
        { id: 'drawing-1', name: 'Drawing Page 10' },
        { id: 'drawing-1', name: 'Drawing Page 12' },
      ] as Drawing[]);
    });

    it('should return list of drawings as desc order when sortOrder is desc and values are equal in list', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing Page 10' },
        { id: 'drawing-1', name: 'Drawing Page 2' },
        { id: 'drawing-1', name: 'Drawing Page 1' },
        { id: 'drawing-1', name: 'Drawing Page 12' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [{ sortBy: 'name', sortOrder: 'desc' }],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(4);
      expect(results).toEqual([
        { id: 'drawing-1', name: 'Drawing Page 12' },
        { id: 'drawing-1', name: 'Drawing Page 10' },
        { id: 'drawing-1', name: 'Drawing Page 2' },
        { id: 'drawing-1', name: 'Drawing Page 1' },
      ] as Drawing[]);
    });
  });

  it('getSelectedDrawings() should return the selected Entity', () => {
    const result = drawingsQuery.getSelectedDrawing(storeState);
    const selId = result.id;

    expect(selId).toBe('DRAWING-BBB');
  });

  it("getTotalDrawingsToConvert () should return the current 'totalDrawingsToConvert' value", () => {
    const result = drawingsQuery.getTotalDrawingsToConvert(storeState);

    expect(result).toBe(20);
  });

  it("getDrawingsConverted() should return the current 'drawingsConverted' value", () => {
    const result = drawingsQuery.getDrawingsConverted(storeState);

    expect(result).toEqual([
      {
        name: 'drawing-1',
        completedSuccessfully: false,
      },
      {
        name: 'drawing-id-7',
        completedSuccessfully: false,
      },
    ]);
  });

  it("getDrawingsRealigned() should return the current 'drawingsRealigned' status", () => {
    const result = drawingsQuery.getDrawingsRealigned(storeState);

    expect(result).toBe(true);
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = drawingsQuery.getError(storeState);

    expect(result).toBe(ERROR_MSG);
  });

  it('getActiveSort() should return the current active sort storeState', () => {
    const result = drawingsQuery.getActiveSort(storeState);

    expect(result).toEqual([{ sortBy: 'scale', sortOrder: 'asc' }]);
  });

  describe('getSortedDrawings with multiple sorting criteria', () => {
    it('should sort drawings using multiple sort criteria in priority order', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing A', pageNumber: 2 },
        { id: 'drawing-2', name: 'Drawing A', pageNumber: 1 },
        { id: 'drawing-3', name: 'Drawing B', pageNumber: 1 },
        { id: 'drawing-4', name: 'Drawing C', pageNumber: 3 },
      ] as Drawing[];

      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [
            { sortBy: 'name', sortOrder: 'asc' },
            { sortBy: 'pageNumber', sortOrder: 'asc' },
          ],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(4);
      expect(results[0].id).toBe('drawing-2'); // Drawing A, pageNumber 1
      expect(results[1].id).toBe('drawing-1'); // Drawing A, pageNumber 2
      expect(results[2].id).toBe('drawing-3'); // Drawing B, pageNumber 1
      expect(results[3].id).toBe('drawing-4'); // Drawing C, pageNumber 3
    });

    it('should sort drawings with different sort directions for multiple criteria', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing A', pageNumber: 2 },
        { id: 'drawing-2', name: 'Drawing A', pageNumber: 1 },
        { id: 'drawing-3', name: 'Drawing B', pageNumber: 1 },
        { id: 'drawing-4', name: 'Drawing C', pageNumber: 3 },
      ] as Drawing[];

      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [
            { sortBy: 'name', sortOrder: 'asc' },
            { sortBy: 'pageNumber', sortOrder: 'desc' },
          ],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(4);
      expect(results[0].id).toBe('drawing-1'); // Drawing A, pageNumber 2 (desc by pageNumber)
      expect(results[1].id).toBe('drawing-2'); // Drawing A, pageNumber 1
      expect(results[2].id).toBe('drawing-3'); // Drawing B, pageNumber 1
      expect(results[3].id).toBe('drawing-4'); // Drawing C, pageNumber 3
    });

    it('should handle null values correctly with multiple sort criteria', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing A', pageNumber: null },
        { id: 'drawing-2', name: 'Drawing A', pageNumber: 1 },
        { id: 'drawing-3', name: null, pageNumber: 2 },
        { id: 'drawing-4', name: 'Drawing C', pageNumber: 3 },
      ] as Drawing[];

      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [
            { sortBy: 'name', sortOrder: 'asc' },
            { sortBy: 'pageNumber', sortOrder: 'asc' },
          ],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(4);

      expect(results[0].id).toBe('drawing-2'); // Drawing A with pageNumber 1
      expect(results[1].id).toBe('drawing-1'); // Drawing A with null pageNumber
      expect(results[2].id).toBe('drawing-4'); // Drawing C
      expect(results[3].id).toBe('drawing-3'); // null name comes last in asc
    });

    it('should handle null values in descending order correctly', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing A', pageNumber: null },
        { id: 'drawing-2', name: 'Drawing A', pageNumber: 1 },
        { id: 'drawing-3', name: 'Drawing B', pageNumber: 2 },
      ] as Drawing[];

      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [
            { sortBy: 'name', sortOrder: 'desc' },
            { sortBy: 'pageNumber', sortOrder: 'desc' },
          ],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(3);

      expect(results[0].id).toBe('drawing-3'); // Drawing A with pageNumber 2
      expect(results[1].id).toBe('drawing-1'); // Drawing A with pageNumber 1
      expect(results[2].id).toBe('drawing-2'); // Drawing B with pageNumber null comes last
    });

    it('should handle numeric comparisons correctly with asc sorting', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing A', pageNumber: 10 },
        { id: 'drawing-2', name: 'Drawing B', pageNumber: 5 },
        { id: 'drawing-3', name: 'Drawing C', pageNumber: 20 },
      ] as Drawing[];

      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [{ sortBy: 'pageNumber', sortOrder: 'asc' }],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(3);
      expect(results[0].id).toBe('drawing-2'); // pageNumber 5
      expect(results[1].id).toBe('drawing-1'); // pageNumber 10
      expect(results[2].id).toBe('drawing-3'); // pageNumber 20
    });

    it('should handle numeric comparisons correctly with desc sorting', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing A', pageNumber: 10 },
        { id: 'drawing-2', name: 'Drawing B', pageNumber: 5 },
        { id: 'drawing-3', name: 'Drawing C', pageNumber: 20 },
      ] as Drawing[];

      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [{ sortBy: 'pageNumber', sortOrder: 'desc' }],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(3);
      expect(results[0].id).toBe('drawing-3'); // pageNumber 20
      expect(results[1].id).toBe('drawing-1'); // pageNumber 10
      expect(results[2].id).toBe('drawing-2'); // pageNumber 5
    });

    it('should default to sort by name when no sort options are provided', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing C' },
        { id: 'drawing-2', name: 'Drawing A' },
        { id: 'drawing-3', name: 'Drawing B' },
      ] as Drawing[];

      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: null,
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(3);
      expect(results[0].id).toBe('drawing-2'); // Drawing A
      expect(results[1].id).toBe('drawing-3'); // Drawing B
      expect(results[2].id).toBe('drawing-1'); // Drawing C
    });

    it('should place "No Drawing" at the start of the list when using multiple sort criteria', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing A', pageNumber: 2 },
        { id: 'drawing-2', name: 'Drawing B', pageNumber: 1 },
        { id: 'noDrawing', name: 'No Drawing', order: 1000000 },
        { id: 'drawing-3', name: 'Drawing C', pageNumber: 3 },
      ] as Drawing[];

      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: [
            { sortBy: 'name', sortOrder: 'asc' },
            { sortBy: 'pageNumber', sortOrder: 'desc' },
          ],
        },
        projects: {} as ProjectsState,
      };

      const results = drawingsQuery.getAllActiveDrawings(storeState);
      expect(results.length).toBe(4);
      expect(results[0].name).toBe('No Drawing');
      expect(results[1].name).toBe('Drawing A');
      expect(results[2].name).toBe('Drawing B');
      expect(results[3].name).toBe('Drawing C');
    });
  });

  describe('selectedDrawingIds Selectors', () => {
    it("getSelectedDrawingIds() should return the current 'selectedDrawingIds' values", () => {
      const result = drawingsQuery.getSelectedDrawingIds(storeState);

      expect(result).toEqual([]);
    });

    it("getSelectedDrawingIds() should return the updated 'selectedDrawingIds' values", () => {
      storeState.drawings.selectedDrawingIds = ['drawing-1', 'drawing2'];
      const results = drawingsQuery.getSelectedDrawingIds(storeState);

      expect(results.length).toEqual(2);
    });
  });

  it('getConvertingDrawings() should return the converting list', () => {
    const results = drawingsQuery.getConvertingDrawings(storeState);
    const selId = results[1].id;

    expect(results.length).toBe(2);
    expect(selId).toBe('DRAWING-EEE');
  });

  describe('getIsDigitalDrawing()', () => {
    it('should return true', () => {
      const selDrawing = storeState.drawings.drawingsList.find((d) => d.id === storeState.drawings.selectedId);
      selDrawing.isDigitalDrawing = true;
      const result = drawingsQuery.getIsDigitalDrawing(storeState);

      expect(result).toEqual(true);
    });

    it('should return false', () => {
      const selDrawing = storeState.drawings.drawingsList.find((d) => d.id === storeState.drawings.selectedId);
      selDrawing.isDigitalDrawing = false;
      const result = drawingsQuery.getIsDigitalDrawing(storeState);

      expect(result).toEqual(false);
    });
  });

  describe('getActiveDrawingScale()', () => {
    it('should return the scale directly from the drawing if it exists', () => {
      let selDrawing = storeState.drawings.drawingsList.find((d) => d.id === storeState.drawings.selectedId);
      let testScale = <Scale>{ name: 'testScale' };
      selDrawing.scale = testScale;

      const result = drawingsQuery.getActiveDrawingScale(storeState);

      expect(result).toEqual(testScale);
    });
  });

  describe('getAllCalibratedDrawingScales()', () => {
    it('should return only calibrated drawing scales from drawings', () => {
      const scale1 = createScales('scale1', 50, 3);
      storeState.drawings.drawingsList[0].scale = scale1;
      storeState.drawings.drawingsList[0].scaleId = scale1.id;
      const scale2 = createScales('scale2', 100, 3);
      storeState.drawings.drawingsList[1].scale = scale2;
      storeState.drawings.drawingsList[1].scaleId = scale2.id;
      const scale3 = createScales('nonCalibrated', 150, 2);
      storeState.drawings.drawingsList[2].scale = scale3;
      storeState.drawings.drawingsList[2].scaleId = scale3.id;

      const result = drawingsQuery.getAllCalibratedDrawingScales(storeState);

      expect(result.length).toBe(2);
      expect(result[0].id).toBe('scale1');
      expect(result[1].id).toBe('scale2');
    });

    it('should return only unique calibrated drawing scales from drawings', () => {
      const scale1 = createScales('scale1', 50, 3);
      storeState.drawings.drawingsList[0].scale = scale1;
      storeState.drawings.drawingsList[0].scaleId = scale1.id;
      storeState.drawings.drawingsList[1].scale = scale1;
      storeState.drawings.drawingsList[1].scaleId = scale1.id;

      const result = drawingsQuery.getAllCalibratedDrawingScales(storeState);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('scale1');
    });
  });

  it('should return the busy status', () => {
    storeState.drawings.busy = true;
    const result = drawingsQuery.getBusy(storeState);
    expect(result).toBe(true);
  });

  it('should return the success status of fetching and updating drawings with annotations', () => {
    storeState.drawings.isLoadDrawingsWithAnnotationsSuccess = true;
    const result = drawingsQuery.getLoadDrawingsWithAnnotationsSuccess(storeState);
    expect(result).toBe(true);
  });

  describe('getDrawingFilterText', () => {
    it('should return the text from state used to filter the drawings list', () => {
      storeState.drawings.drawingsListFilterText = 'searchText';

      const result = drawingsQuery.getDrawingsListFilterText(storeState);

      expect(result).toEqual('searchText');
    });
  });

  describe('getRenameContext', () => {
    it('should return renameContext', () => {
      storeState.drawings.renameContext = 'auto';

      const result = drawingsQuery.getRenameContext(storeState);

      expect(result).toEqual('auto');
    });
  });

  describe('getIsAutoRenameEnabled', () => {
    it('should return isAutoRenameEnabled status from state', () => {
      storeState.drawings.isAutoRenameEnabled = true;

      const result = drawingsQuery.getIsAutoRenameEnabled(storeState);

      expect(result).toBe(true);
    });
  });

  describe('getDrawingOverlayList', () => {
    it('should return the drawingOverlayList from state', () => {
      storeState.drawings.drawingOverlayList = [{ name: 'Test' } as DrawingOverlay];

      const result = drawingsQuery.getDrawingOverlayList(storeState);

      expect(result).toEqual([{ name: 'Test' } as DrawingOverlay]);
    });
  });

  describe('getCurrentDrawingsSelection()', () => {
    it('should return the currentDrawingsSelection from state', () => {
      storeState[DRAWINGS_FEATURE_KEY].currentDrawingsSelection = {
        type: DrawingsSelectionOptions.folder,
        name: 'folder_1',
        id: 'folder_id',
      };
      const result = drawingsQuery.getCurrentDrawingsSelection(storeState);

      expect(result).toEqual({
        type: DrawingsSelectionOptions.folder,
        name: 'folder_1',
        id: 'folder_id',
      });
    });
  });

  describe('getActiveDrawingsFilesAndFolders()', () => {
    it('should return the drawingsFilesAndFolders from state', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file2-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].projects = [{ id: 'test', rootId: 'root1-id', name: 'Test Project' } as Project];
      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';

      const result = drawingsQuery.getActiveDrawingsFilesAndFolders(storeState);

      expect(result).toEqual(<ConnectFileOrFolderItem[]>[
        {
          id: 'file1-id',
          name: 'file1',
          parentId: 'folder1-id',
          type: 'FILE',
          selected: false,
          isAdded: true,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'file2-id',
          name: 'file2',
          parentId: 'folder1-id',
          type: 'FILE',
          selected: false,
          isAdded: true,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'folder0-id',
          name: 'folder0',
          parentId: undefined,
          type: 'FOLDER',
          selected: false,
          isAdded: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
        {
          id: 'folder1-id',
          name: 'folder1',
          parentId: 'folder0-id',
          type: 'FOLDER',
          selected: false,
          isAdded: false,
          icon: './assets/shared/images/folder-closed.svg',
          expanded: false,
        },
      ]);
    });

    it('should return empty array if files or folders from Trimble Connect do NOT exist and selected project is NOT set', () => {
      const result = drawingsQuery.getActiveDrawingsFilesAndFolders(storeState);

      expect(result).toEqual([]);
    });
  });

  describe('getCurrentActiveDrawings', () => {
    it('should return the unmanaged drawings from state', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file2-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';
      storeState[DRAWINGS_FEATURE_KEY].currentDrawingsSelection = {
        type: DrawingsSelectionOptions.unmanaged,
      };
      const result = drawingsQuery.getCurrentActiveDrawings(storeState);

      expect(result).toEqual([{ id: 'DRAWING-CCC', name: '', scaleId: '', connectFileId: '' }] as Drawing[]);
    });

    it('should return the all drawings from state', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file2-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';
      storeState[DRAWINGS_FEATURE_KEY].currentDrawingsSelection = {
        type: DrawingsSelectionOptions.all,
      };
      const result = drawingsQuery.getCurrentActiveDrawings(storeState);

      expect(result).toEqual([
        { id: 'DRAWING-AAA', name: '', scaleId: '', connectFileId: 'file1-id' },
        { id: 'DRAWING-BBB', name: '', scaleId: '', connectFileId: 'file2-id' },
        { id: 'DRAWING-CCC', name: '', scaleId: '', connectFileId: '' },
      ] as Drawing[]);
    });

    it('should return the drawings from a specific Connect folder from state', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file2-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].projects = [{ id: 'test', rootId: 'root1-id', name: 'Test Project' } as Project];
      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';
      storeState[DRAWINGS_FEATURE_KEY].currentDrawingsSelection = {
        type: DrawingsSelectionOptions.folder,
        id: 'folder1-id',
        name: 'folder1',
      };

      const result = drawingsQuery.getCurrentActiveDrawings(storeState);

      expect(result).toEqual([
        { id: 'DRAWING-AAA', name: '', scaleId: '', connectFileId: 'file1-id' },
        { id: 'DRAWING-BBB', name: '', scaleId: '', connectFileId: 'file2-id' },
      ] as Drawing[]);
    });
  });

  describe('getCurrentActiveAndInactiveDrawings', () => {
    it('should return the unmanaged drawings from state versions', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file2-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';
      storeState[DRAWINGS_FEATURE_KEY].currentDrawingsSelection = {
        type: DrawingsSelectionOptions.unmanaged,
      };
      const result = drawingsQuery.getCurrentActiveAndInactiveDrawings(storeState);

      expect(result).toEqual([
        { id: 'DRAWING-CCC', name: '', scaleId: '', connectFileId: '' },
        { id: 'DRAWING-PREV-VERSION', activeVersionId: 'DRAWING-AAA', name: '', scaleId: '', connectFileId: '' },
      ] as Drawing[]);
    });

    it('should return the all drawings from state versions', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file2-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';
      storeState[DRAWINGS_FEATURE_KEY].currentDrawingsSelection = {
        type: DrawingsSelectionOptions.all,
      };
      const result = drawingsQuery.getCurrentActiveAndInactiveDrawings(storeState);

      expect(result).toEqual([
        { id: 'DRAWING-AAA', name: '', scaleId: '', connectFileId: 'file1-id' },
        { id: 'DRAWING-BBB', name: '', scaleId: '', connectFileId: 'file2-id' },
        { id: 'DRAWING-CCC', name: '', scaleId: '', connectFileId: '' },
        { id: 'DRAWING-PREV-VERSION', activeVersionId: 'DRAWING-AAA', name: '', scaleId: '', connectFileId: '' },
      ] as Drawing[]);
    });

    it('should return the drawings from a specific Connect folder from state versions', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file2-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].projects = [{ id: 'test', rootId: 'root1-id', name: 'Test Project' } as Project];
      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';
      storeState[DRAWINGS_FEATURE_KEY].currentDrawingsSelection = {
        type: DrawingsSelectionOptions.folder,
        id: 'folder1-id',
        name: 'folder1',
      };

      const result = drawingsQuery.getCurrentActiveAndInactiveDrawings(storeState);

      expect(result).toEqual([
        { id: 'DRAWING-AAA', name: '', scaleId: '', connectFileId: 'file1-id' },
        { id: 'DRAWING-BBB', name: '', scaleId: '', connectFileId: 'file2-id' },
      ] as Drawing[]);
    });
  });

  describe('getUnmanagedDrawings', () => {
    it('should return the unmanaged drawings from state unmanaged', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file4-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
        { id: 'file4-id', pid: 'root1-id', nm: 'file4', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].projects = [{ id: 'test', rootId: 'root1-id', name: 'Test Project' } as Project];
      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';

      const result = drawingsQuery.getUnmanagedActiveDrawings(storeState);

      expect(result).toEqual([
        { id: 'DRAWING-BBB', name: '', scaleId: '', connectFileId: 'file4-id' },
        { id: 'DRAWING-CCC', name: '', scaleId: '', connectFileId: '' },
      ] as Drawing[]);
    });
  });

  describe('getUnmanagedActiveAndInactiveDrawings', () => {
    it('should return the unmanaged drawings from state unmanaged versions', () => {
      storeState.drawings.drawingsList[0].connectFileId = 'file1-id';
      storeState.drawings.drawingsList[1].connectFileId = 'file4-id';

      storeState[PROJECTS_FEATURE_KEY].filesAndFolders = [
        { id: 'folder0-id', pid: 'root1-id', nm: 'folder0', tp: 'FOLDER' },
        { id: 'folder1-id', pid: 'folder0-id', nm: 'folder1', tp: 'FOLDER' },
        { id: 'folder2-id', pid: 'folder0-id', nm: 'folder2', tp: 'FOLDER' },
        { id: 'file1-id', pid: 'folder1-id', nm: 'file1', tp: 'FILE' },
        { id: 'file2-id', pid: 'folder1-id', nm: 'file2', tp: 'FILE' },
        { id: 'file3-id', pid: 'folder2-id', nm: 'file3', tp: 'FILE' },
        { id: 'file4-id', pid: 'root1-id', nm: 'file4', tp: 'FILE' },
      ] as FSObject[];

      storeState[PROJECTS_FEATURE_KEY].selectedProjectId = 'test';
      storeState[PROJECTS_FEATURE_KEY].projects = [{ id: 'test', rootId: 'root1-id', name: 'Test Project' } as Project];

      const result = drawingsQuery.getUnmanagedActiveAndInactiveDrawings(storeState);

      expect(result).toEqual([
        { id: 'DRAWING-BBB', name: '', scaleId: '', connectFileId: 'file4-id' },
        { id: 'DRAWING-CCC', name: '', scaleId: '', connectFileId: '' },
        { id: 'DRAWING-PREV-VERSION', activeVersionId: 'DRAWING-AAA', name: '', scaleId: '', connectFileId: '' },
      ] as Drawing[]);
    });
  });

  describe('getTextSearchState()', () => {
    it('should return the textSearch slice of state', () => {
      // Arrange
      const textSearch = { status: 'success' as const, drawingId: 'D1', query: 'pipe', matches: [], error: null };
      storeState[DRAWINGS_FEATURE_KEY] = { ...storeState[DRAWINGS_FEATURE_KEY], textSearch } as DrawingsState;

      // Act & Assert
      expect(drawingsQuery.getTextSearchState(storeState)).toEqual(textSearch);
    });
  });

  describe('getTextSearchMatches()', () => {
    it('should return the matches from textSearch state', () => {
      // Arrange
      const matches = [{ fileId: 'D1', boundingBox: { x: 0, y: 0, w: 10, h: 5 } }] as any[];
      storeState[DRAWINGS_FEATURE_KEY] = {
        ...storeState[DRAWINGS_FEATURE_KEY],
        textSearch: { status: 'success', drawingId: 'D1', query: 'pipe', matches, error: null },
      } as DrawingsState;

      // Act & Assert
      expect(drawingsQuery.getTextSearchMatches(storeState)).toEqual(matches);
    });
  });

  describe('getTextSearchStatus()', () => {
    it('should return the status from textSearch state', () => {
      // Arrange
      storeState[DRAWINGS_FEATURE_KEY] = {
        ...storeState[DRAWINGS_FEATURE_KEY],
        textSearch: { status: 'loading', drawingId: null, query: 'valve', matches: [], error: null },
      } as DrawingsState;

      // Act & Assert
      expect(drawingsQuery.getTextSearchStatus(storeState)).toBe('loading');
    });
  });

  describe('getAllDrawingsTextSearchState()', () => {
    it('should return the allDrawingsTextSearch slice of state', () => {
      // Arrange
      const allDrawingsTextSearch = {
        countStatus: 'success' as const,
        searchStatus: 'idle' as const,
        query: 'duct',
        estimateId: 'E1',
        counts: [],
        results: [],
        error: null,
      };
      storeState[DRAWINGS_FEATURE_KEY] = { ...storeState[DRAWINGS_FEATURE_KEY], allDrawingsTextSearch } as DrawingsState;

      // Act & Assert
      expect(drawingsQuery.getAllDrawingsTextSearchState(storeState)).toEqual(allDrawingsTextSearch);
    });
  });

  describe('getAllDrawingsTextSearchCountStatus()', () => {
    it('should return the countStatus from allDrawingsTextSearch state', () => {
      // Arrange
      storeState[DRAWINGS_FEATURE_KEY] = {
        ...storeState[DRAWINGS_FEATURE_KEY],
        allDrawingsTextSearch: {
          countStatus: 'success',
          searchStatus: 'idle',
          query: null,
          estimateId: null,
          counts: [],
          results: [],
          error: null,
        },
      } as DrawingsState;

      // Act & Assert
      expect(drawingsQuery.getAllDrawingsTextSearchCountStatus(storeState)).toBe('success');
    });
  });

  describe('getAllDrawingsTextSearchCounts()', () => {
    it('should return the counts from allDrawingsTextSearch state', () => {
      // Arrange
      const counts = [{ fileId: 'D1', count: 3 }] as any[];
      storeState[DRAWINGS_FEATURE_KEY] = {
        ...storeState[DRAWINGS_FEATURE_KEY],
        allDrawingsTextSearch: {
          countStatus: 'success',
          searchStatus: 'idle',
          query: 'pipe',
          estimateId: 'E1',
          counts,
          results: [],
          error: null,
        },
      } as DrawingsState;

      // Act & Assert
      expect(drawingsQuery.getAllDrawingsTextSearchCounts(storeState)).toEqual(counts);
    });
  });

  describe('getAllDrawingsTextSearchStatus()', () => {
    it('should return the searchStatus from allDrawingsTextSearch state', () => {
      // Arrange
      storeState[DRAWINGS_FEATURE_KEY] = {
        ...storeState[DRAWINGS_FEATURE_KEY],
        allDrawingsTextSearch: {
          countStatus: 'idle',
          searchStatus: 'failure',
          query: 'duct',
          estimateId: 'E1',
          counts: [],
          results: [],
          error: new Error('fail'),
        },
      } as DrawingsState;

      // Act & Assert
      expect(drawingsQuery.getAllDrawingsTextSearchStatus(storeState)).toBe('failure');
    });
  });

  describe('getAllDrawingsTextSearchResults()', () => {
    it('should return the results from allDrawingsTextSearch state', () => {
      // Arrange
      const results = [{ fileId: 'D1', boundingBoxes: [{ x: 1, y: 2, w: 10, h: 5 }] }] as any[];
      storeState[DRAWINGS_FEATURE_KEY] = {
        ...storeState[DRAWINGS_FEATURE_KEY],
        allDrawingsTextSearch: {
          countStatus: 'success',
          searchStatus: 'success',
          query: 'valve',
          estimateId: 'E2',
          counts: [],
          results,
          error: null,
        },
      } as DrawingsState;

      // Act & Assert
      expect(drawingsQuery.getAllDrawingsTextSearchResults(storeState)).toEqual(results);
    });
  });
});
