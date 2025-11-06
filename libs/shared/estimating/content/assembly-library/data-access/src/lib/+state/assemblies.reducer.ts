import {
  AISchedule,
  Assembly,
  AssemblyItemUi,
  AssemblyOrchestrationRequest,
  ContentList,
  AiDesignationsOrchestrationRequest,
  ListCategories,
  ListStatusMode,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Action, createReducer, on } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';
import * as AiDesignationsActions from './ai-designations/ai-designations.actions';
import * as AssembliesOrchestratorActions from './assemblies-orchestrator.actions';
import { Drawing } from 'libs/shared/estimating/drawings/model/src/lib/models/drawing-model';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
  selectedCategories: ListCategories;
  assemblyItems: AssemblyItemUi[]; // store assembly items (no matter the source) for the selected assembly
  searchForItemsFailed: boolean;
  trackingAssemblyItems: AssemblyItemUi[]; // copy of the original items that is used to track changes
  selectedAssembly: Assembly;
  error: any;
  saveListStatus: string;
  isSpinnerVisible: boolean;
  assemblies: Assembly[];
  assembliesLoaded: boolean;
  splitterConfigurations: SplitterConfig[];
  selectedList: ContentList;
  showOrderedContent: boolean;
  assemblyOrchestrationRequest?: AssemblyOrchestrationRequest;
  aiSchedules: AISchedule[];
  showAISchedulesPreviewPanel: boolean;
  aiSelectedDrawing: Drawing;
  selectedDesignationInUse: boolean;
  currentSchedule: AISchedule;
  aiSchedulesInProgress: string[]; //list of drawing ids that are in progress for AI Schedule generation
}

export interface AssembliesPartialState {
  readonly [ASSEMBLIES_FEATURE_KEY]: AssembliesState;
}

export const initialState: AssembliesState = {
  selectedCategories: null,
  selectedList: null,
  assemblyItems: [],
  searchForItemsFailed: false,
  trackingAssemblyItems: [],
  selectedAssembly: null,
  error: null,
  saveListStatus: null,
  isSpinnerVisible: false,
  assemblies: [],
  assembliesLoaded: false,
  splitterConfigurations: [getDefaultConfigAssemblies(), getDefaultConfigAssemblyBuilder()],
  showOrderedContent: false,
  assemblyOrchestrationRequest: undefined,
  aiSchedules: [],
  showAISchedulesPreviewPanel: false,
  aiSelectedDrawing: null, // Drawing selected for AI Schedules
  selectedDesignationInUse: undefined,
  currentSchedule: null,
  aiSchedulesInProgress: [],
};

function getDefaultConfigAssemblies(): SplitterConfig {
  const defaultAssembliesConfig: SplitterConfig = {
    name: 'Assemblies',
    columns: [
      {
        size: 25,
        minSize: 25,
        rows: [],
      },
      {
        size: 75,
        minSize: 25,
        rows: [],
      },
    ],
  };

  return defaultAssembliesConfig;
}

function getDefaultConfigAssemblyBuilder(): SplitterConfig {
  const defaultAssemblyBuilderConfig: SplitterConfig = {
    name: 'AssemblyBuilder',
    columns: [
      {
        size: 29,
        minSize: 29,
        rows: [],
      },
      {
        size: 71,
        minSize: 25,
        rows: [
          {
            size: 50,
            minSize: 25,
          },
          { size: 50, minSize: 25 },
        ],
      },
    ],
  };

  return defaultAssemblyBuilderConfig;
}

function removeAssemblyById(assemblies: Assembly[], id: string) {
  const index = assemblies.findIndex((assembly) => assembly.id === id);

  if (index > -1) {
    assemblies.splice(index, 1);
  }
  return assemblies;
}

const assembliesReducer = createReducer(
  initialState,
  on(
    AssembliesOrchestratorActions.startUpdateAssembly,
    AssembliesOrchestratorActions.startCreateAssembly,
    (state, action) => {
      return {
        ...state,
        assemblyOrchestrationRequest: { ...action.assemblyRequest },
        isSpinnerVisible: true,
      };
    }
  ),
  on(
    AssembliesOrchestratorActions.updateAssemblyFailed,
    AssembliesOrchestratorActions.createAssemblyFailed,
    (state) => {
      return {
        ...state,
        assemblyOrchestrationRequest: undefined,
        isSpinnerVisible: false,
      };
    }
  ),
  on(AssembliesActions.setSelectedCategories, (state, action) => {
    return {
      ...state,
      selectedCategories: action.categories,
    };
  }),
  on(AiDesignationsActions.showAISchedulesPreviewPanel, (state) => {
    return {
      ...state,
      showAISchedulesPreviewPanel: !state.showAISchedulesPreviewPanel,
    };
  }),
  on(AiDesignationsActions.drawingSelected, (state, action) => {
    return {
      ...state,
      aiSelectedDrawing: action.drawing,
    };
  }),
  on(AiDesignationsActions.getAiDesignationsReturned, (state, action) => {
    const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
      (drawingId) => drawingId !== action.aiSchedule.drawingId
    );

    return {
      ...state,
      currentSchedule: { ...action.aiSchedule },
      aiSchedulesInProgress: [...schedulesInProgressFiltered],
    };
  }),
  on(AiDesignationsActions.orchestrateGetAiDesignations, (state, action) => {
    return {
      ...state,
      aiSchedulesInProgress: [...state.aiSchedulesInProgress, action.aiDesignationsRequest.drawingId],
    };
  }),
  on(AiDesignationsActions.getAiDesignationsSuccess, (state, action) => {
    const currentSchedule = { ...state.currentSchedule, name: action.listName };

    const aiSchedulesFiltered = state.aiSchedules.filter(
      (schedule) => schedule.drawingId !== currentSchedule.drawingId
    );

    return {
      ...state,
      aiSchedules: [...aiSchedulesFiltered, currentSchedule],
      showAISchedulesPreviewPanel: true,
      currentSchedule: null,
    };
  }),
  on(AiDesignationsActions.createAiDesignationsCancelled, (state, action) => {
    const aiSchedulesFiltered = state.aiSchedules.filter((schedule) => schedule.drawingId !== action.drawingId);

    const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
      (drawingId) => drawingId !== action.drawingId
    );

    return {
      ...state,
      aiSchedules: [...aiSchedulesFiltered],
      currentSchedule: null,
      aiSchedulesInProgress: [...schedulesInProgressFiltered],
    };
  }),
  on(
    AiDesignationsActions.getAiDesignationsNoResultsFound,
    AiDesignationsActions.getAiDesignationsFailed,
    (state, action) => {
      const aiSchedulesFiltered = state.aiSchedules.filter(
        (schedule) => schedule.drawingId !== action.aiSchedule.drawingId
      );

      const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
        (drawingId) => drawingId !== action.aiSchedule.drawingId
      );

      return {
        ...state,
        aiSchedules: [...aiSchedulesFiltered, { ...action.aiSchedule }],
        currentSchedule: null,
        showAISchedulesPreviewPanel: false,
        aiSchedulesInProgress: [...schedulesInProgressFiltered],
      };
    }
  ),
  on(AiDesignationsActions.createAiDesignationsSuccess, (state, action) => {
    const aiSchedulesFiltered = state.aiSchedules.filter((schedule) => schedule.drawingId !== action.drawingId);

    return {
      ...state,
      aiSchedules: [...aiSchedulesFiltered],
      showAISchedulesPreviewPanel: false,
    };
  }),
  on(AiDesignationsActions.deleteAllSchedules, (state) => {
    return {
      ...state,
      aiSchedules: [],
      showAISchedulesPreviewPanel: false,
    };
  }),

  on(AiDesignationsActions.aiDesignationDescriptionChanged, (state, action) => {
    const updatedSchedules = state.aiSchedules.map((schedule) => {
      if (schedule.id === action.scheduleId) {
        return {
          ...schedule,
          designations: schedule.designations.map((designation) => {
            if (designation.id === action.designationId) {
              return {
                ...designation,
                description: action.newDescription,
              };
            }
            return designation;
          }),
        };
      }
      return schedule;
    });

    return {
      ...state,
      aiSchedules: [...updatedSchedules],
    };
  }),
  on(AssembliesActions.resetError, (state) => ({
    ...state,
    error: null,
    saveListStatus: ListStatusMode.None,
  })),
  on(AssembliesActions.loadAssemblyItems, (state) => ({
    ...state,
    assemblyItems: [],
    topazItems: [],
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.loadAssemblyItemsSuccess, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.loadAssemblyItemsFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.createAssembly, (state) => ({
    ...state,
    assemblyItems: [],
    topazItems: [],
    selectedAssembly: null,
  })),
  on(AssembliesActions.selectList, (state, action) => {
    return {
      ...state,
      selectedList: action.selectedList,
      selectedAssembly: null, // Reset selected assembly when the list has changed
    };
  }),
  on(AssembliesActions.selectAssembly, (state, action) => ({
    ...state,
    selectedAssembly: action.assembly,
    selectedDesignationInUse: action.assembly ? state.selectedDesignationInUse : undefined,
  })),
  on(AssembliesActions.deleteAssemblyItem, (state, action) => {
    const assemblyItemsWithoutDeleted: AssemblyItemUi[] = state.assemblyItems.filter((item) => item.id !== action.id);

    return {
      ...state,
      assemblyItems: assemblyItemsWithoutDeleted,
    };
  }),
  on(AssembliesActions.searchForItems, (state) => {
    return {
      ...state,
      searchForItemsFailed: false,
    };
  }),
  on(AssembliesActions.searchForItemsFailure, (state) => {
    return {
      ...state,
      isSpinnerVisible: false,
      searchForItemsFailed: true,
    };
  }),
  on(AssembliesActions.addSearchItemSuccess, (state, action) => ({
    ...state,
    assemblyItems: [action.assemblyItem, ...state.assemblyItems],
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.addSearchedAssemblyItemsSuccess, (state, action) => ({
    ...state,
    assemblyItems: [...action.assemblyItems, ...state.assemblyItems],
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.addAssemblyItems, (state, action) => ({
    ...state,
    assemblyItems: [...action.assemblyItems],
    trackingAssemblyItems: [...action.assemblyItems],
  })),
  on(AssembliesActions.updateAssemblyItem, (state, action) => {
    const updatedItems = state.assemblyItems.map((item) =>
      item.id === action.assemblyItemUpdate.id
        ? {
            ...item,
            calculationBase: action.assemblyItemUpdate.calculationBase,
            quantity: action.assemblyItemUpdate.quantity,
            frequency: action.assemblyItemUpdate.frequency,
            isQuotedItem: action.assemblyItemUpdate.isQuotedItem,
            sanitizedProps: {
              ...(item.sanitizedProps || {}),
              ...(action.assemblyItemUpdate.sanitizedProps || {}),
            },
          }
        : item
    );
    return {
      ...state,
      assemblyItems: updatedItems,
    };
  }),
  on(
    AssembliesActions.saveAssemblyEditAssemblySucces,
    AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure,
    (state, action) => {
      let currentAssemblies = [...state.assemblies];
      currentAssemblies = removeAssemblyById(currentAssemblies, action.assembly.id);
      currentAssemblies = [action.assembly, ...currentAssemblies];

      return {
        ...state,
        selectedAssembly: action.assembly,
        assemblies: currentAssemblies,
        isSpinnerVisible: false,
      };
    }
  ),
  on(AssembliesActions.saveAssemblyItemsSuccessEditAssemblyFailure, (state, action) => {
    let currentAssemblyItems = [...state.assemblyItems];
    if (action.itemsResponse.createdItems) {
      action.itemsResponse.createdItems.forEach((responseItem) => {
        currentAssemblyItems[responseItem.index] = {
          ...currentAssemblyItems[responseItem.index],
          id: responseItem.itemId,
        };
      });
    }
    return {
      ...state,
      assemblyItems: currentAssemblyItems,
      trackingAssemblyItems: currentAssemblyItems, //Reset tracking assembly items
      isSpinnerVisible: false,
    };
  }),
  on(
    AssembliesActions.saveAssembly,
    AssembliesActions.saveNewAssembly,
    AssembliesActions.addSearchedAssemblyItems,
    AssembliesActions.addSearchItem,
    (state) => ({
      ...state,
      isSpinnerVisible: true,
    })
  ),
  on(AssembliesActions.saveAssemblyFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(
    AssembliesActions.saveAssemblySuccess,
    AssembliesOrchestratorActions.updateAssemblySuccess,
    AssembliesOrchestratorActions.createAssemblySuccess,
    (state, action) => {
      // Save both assembly and assembly items
      let currentAssemblies = [...state.assemblies];
      currentAssemblies = removeAssemblyById(currentAssemblies, action.assembly.id);
      currentAssemblies = [action.assembly, ...currentAssemblies];

      let currentAssemblyItems = [...state.assemblyItems];
      if (action.itemsResponse?.createdItems) {
        action.itemsResponse.createdItems.forEach((responseItem) => {
          currentAssemblyItems[responseItem.index] = {
            ...currentAssemblyItems[responseItem.index],
            id: responseItem.itemId,
          };
        });
      }
      return {
        ...state,
        selectedAssembly: action.assembly,
        assemblies: currentAssemblies,
        assemblyItems: currentAssemblyItems,
        trackingAssemblyItems: currentAssemblyItems, // Reset tracking assembly items
        isSpinnerVisible: false,
        assemblyOrchestrationRequest: undefined, // Reset orchestration request after successful save
      };
    }
  ),
  on(AssembliesActions.moveAssembly, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.moveAssemblyToDifferentListSuccess, (state, action) => {
    let currentAssemblies = [...state.assemblies];
    currentAssemblies = removeAssemblyById(currentAssemblies, action.assemblyId);

    return {
      ...state,
      isSpinnerVisible: false,
      //destination list for the selected dragged assembly will not be opened, selection is cancelled
      selectedAssembly: null,
      assemblies: currentAssemblies,
    };
  }),
  on(AssembliesActions.moveAssemblySuccess, AssembliesActions.moveAssemblyFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),

  on(AssembliesActions.loadAssemblies, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
    assembliesLoaded: false,
  })),
  on(AssembliesActions.loadAssembliesSuccess, (state, action) => ({
    ...state,
    assemblies: action.assemblies,
    isSpinnerVisible: false,
    assembliesLoaded: true,
  })),
  on(AssembliesActions.loadAssembliesFailure, (state, action) => ({
    ...state,
    assemblies: [],
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.deleteAssembly, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.deleteAssemblySuccess, (state, action) => {
    let currentAssemblies = [...state.assemblies];
    const index = state.assemblies.findIndex((assembly) => assembly.id === action.assemblyId);

    if (index > -1) {
      currentAssemblies.splice(index, 1);
    }
    return {
      ...state,
      selectedAssembly: null,
      isSpinnerVisible: false,
      assemblies: currentAssemblies,
    };
  }),
  on(AssembliesActions.deleteAssemblyFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.duplicateAssemblySuccess, (state, action) => {
    let currentAssemblies = [...state.assemblies];

    currentAssemblies = [action.assembly, ...currentAssemblies];

    return {
      ...state,
      selectedAssembly: action.assembly,
      assemblies: currentAssemblies,
      isSpinnerVisible: false,
    };
  }),
  on(AssembliesActions.duplicateAssembly, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.duplicateAssemblyFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.saveSplitterConfiguration, (state, action) => {
    const splitterConfigurations: SplitterConfig[] = state.splitterConfigurations.map((item) =>
      item.name === action.config.name ? action.config : item
    );
    return {
      ...state,
      splitterConfigurations,
    };
  }),
  on(AssembliesActions.showOrderedContent, (state) => ({
    ...state,
    showOrderedContent: true,
  })),
  on(AssembliesActions.isDesignationInUseSuccess, (state, action) => ({
    ...state,
    selectedDesignationInUse: action.inUse,
  }))
);

export function reducer(state: AssembliesState | undefined, action: Action) {
  return assembliesReducer(state, action);
}
