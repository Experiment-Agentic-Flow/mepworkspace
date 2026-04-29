import {
  AssemblyCreateRequest,
  AssemblyStatusType,
  ColorByMode,
  DomainType,
  getNextAssemblyColor,
  IFabItem,
  ViewerIntegrationService,
  ViewerState,
  ViewerStateMachineService,
} from '@hcworkspace/fabui-design/shared/data-access';

type AssemblyFacadeLike = {
  cancelAssemblyCreation: () => void;
  setAssemblyName: (name: string) => void;
};

type VisualRulesContext = {
  viewerStateMachine: ViewerStateMachineService;
  viewerIntegration: ViewerIntegrationService;
  allAssemblies: IFabItem[];
  allWorkPackages: IFabItem[];
};

export function buildAssemblyCreateRequest(
  assemblyName: string,
  elementIds: string[],
  selectedDomain: DomainType,
  allAssemblies: IFabItem[]
): AssemblyCreateRequest | null {
  if (!assemblyName || elementIds.length === 0) return null;

  const usedColors = allAssemblies.map((item) => item.assemblyColor).filter((color): color is string => !!color);
  return {
    name: assemblyName,
    elementIds,
    modelId: 'current-model',
    domain: selectedDomain,
    color: getNextAssemblyColor(usedColors),
  };
}

export function applyCurrentVisualRules(context: VisualRulesContext): void {
  context.viewerStateMachine.applyVisualRules(
    context.viewerIntegration,
    context.allAssemblies,
    context.allWorkPackages
  );
}

export function cancelActiveCreation(
  context: VisualRulesContext & {
    assemblyFacade: AssemblyFacadeLike;
    colorByMode: ColorByMode;
    resetCreateForm: () => void;
    clearCreateFormFlags: () => void;
  }
): void {
  if (context.viewerIntegration.isCreationModeActive()) {
    context.assemblyFacade.cancelAssemblyCreation();
    context.viewerStateMachine.setAssignedElementIds(new Set());
    applyCurrentVisualRules(context);
  }

  context.assemblyFacade.cancelAssemblyCreation();
  context.viewerIntegration.exitAssemblyCreationMode(
    context.colorByMode,
    context.allAssemblies,
    context.allWorkPackages
  );
  context.resetCreateForm();
  context.clearCreateFormFlags();
}

export function resetViewerState(
  context: VisualRulesContext & {
    isCreationMode: boolean;
    onCancelActiveCreation: () => void;
  }
): void {
  if (context.viewerStateMachine.currentState() === ViewerState.Default) return;

  if (context.isCreationMode) {
    context.onCancelActiveCreation();
  }

  let safety = 7;
  while (context.viewerStateMachine.currentState() !== ViewerState.Default && safety-- > 0) {
    switch (context.viewerStateMachine.currentState()) {
      case ViewerState.AssemblyCreation:
        context.viewerStateMachine.exitAssemblyCreation();
        break;
      case ViewerState.WorkPackageCreation:
        context.viewerStateMachine.exitWorkPackageCreation();
        break;
      case ViewerState.WorkPackageFocus:
        context.viewerStateMachine.exitWorkPackageFocus();
        break;
      case ViewerState.AssemblyFocus:
        context.viewerStateMachine.exitAssemblyFocus();
        break;
      case ViewerState.WorkPackageMode:
        context.viewerStateMachine.exitWorkPackageMode();
        break;
      case ViewerState.AssemblyMode:
        context.viewerStateMachine.exitAssemblyMode();
        break;
      default:
        safety = 0;
        break;
    }
  }

  applyCurrentVisualRules(context);
}

export function getAssemblyNameFromEvent(value: string | CustomEvent): string {
  return typeof value === 'string' ? value : value.detail;
}

export function setAssemblyName(value: string | CustomEvent, assemblyFacade: AssemblyFacadeLike): string {
  const name = getAssemblyNameFromEvent(value);
  assemblyFacade.setAssemblyName(name);
  return name;
}

export function getAssemblyStatusLabel(assembly: IFabItem): string {
  return assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
}

export function getAssemblyStatusBadgeColor(
  assembly: IFabItem
): 'success' | 'warning' | 'danger' | 'primary' | 'secondary' | 'tertiary' {
  const status = assembly.fabDataAssembly?.assemblyStatus || AssemblyStatusType.None;
  switch (status) {
    case AssemblyStatusType.ReadyForFabrication:
      return 'warning';
    case AssemblyStatusType.InFabrication:
      return 'primary';
    case AssemblyStatusType.Fabricated:
      return 'success';
    case AssemblyStatusType.Shipped:
      return 'secondary';
    case AssemblyStatusType.Installed:
      return 'success';
    default:
      return 'tertiary';
  }
}
