import { inject, Inject, Injectable, InjectionToken, Optional, signal, Signal } from '@angular/core';
import { ToolbarButtonData } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

interface ISharedGraphicalTakeoffConfig {
  readonly feature_addersElevation?: Signal<boolean>;
  readonly feature_areaTool?: Signal<boolean>;
  readonly feature_debugPanel?: Signal<boolean>;
  readonly feature_mergeSplit?: Signal<boolean>;
  readonly feature_multiPage?: Signal<boolean>;
  readonly feature_touch?: Signal<boolean>;
  readonly feature_ai_auto_count?: Signal<boolean>;
  readonly feature_ai_auto_count_toggle?: Signal<boolean>;
  readonly feature_ai_takeoff_receptacles?: Signal<boolean>;
  readonly feature_ai_takeoff_schedules?: Signal<boolean>;
  readonly feature_ai_takeoff_designations?: Signal<boolean>;
  readonly feature_ai_scales?: Signal<boolean>;
  readonly feature_ai_takeoff_all?: Signal<boolean>;
  readonly feature_ai_symbol_library?: Signal<boolean>;
  readonly feature_ai_rename?: Signal<boolean>;
  readonly feature_autoBranching?: Signal<boolean>;
  readonly feature_showAutoOpenAnnotationDetails?: Signal<boolean>;
  readonly customWorkflowToolbarButtons?: Signal<ToolbarButtonData[]>;
}

const SHARED_GRAPHICAL_TAKEOFF_CONFIG = new InjectionToken<ISharedGraphicalTakeoffConfig>(
  'SHARED_GRAPHICAL_TAKEOFF_CONFIG'
);

export function provideSharedGraphicalTakeoffConfig(configFactory: () => ISharedGraphicalTakeoffConfig) {
  return { provide: SHARED_GRAPHICAL_TAKEOFF_CONFIG, useFactory: configFactory };
}

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffFeatures {
  constructor(@Optional() @Inject(SHARED_GRAPHICAL_TAKEOFF_CONFIG) private config: ISharedGraphicalTakeoffConfig) {}

  readonly addersElevation = this.config?.feature_addersElevation || signal(false);
  readonly areaTool = this.config?.feature_areaTool || signal(false);
  readonly debugPanel = this.config?.feature_debugPanel || signal(false);
  readonly mergeSplit = this.config?.feature_mergeSplit || signal(false);
  readonly multiPage = this.config?.feature_multiPage || signal(false);
  readonly touch = this.config?.feature_touch || signal(false);
  readonly aiAutoCount = this.config?.feature_ai_auto_count || signal(false);
  readonly aiAutoCountToggle = this.config?.feature_ai_auto_count_toggle || signal(false);
  readonly aiTakeoffReceptacles = this.config?.feature_ai_takeoff_receptacles || signal(false);
  readonly aiTakeoffSchedules = this.config?.feature_ai_takeoff_schedules || signal(false);
  readonly aiTakeoffDesignations = this.config?.feature_ai_takeoff_designations || signal(false);
  readonly aiScales = this.config?.feature_ai_scales || signal(false);
  readonly aiTakeoffAll = this.config?.feature_ai_takeoff_all || signal(false);
  readonly aiSymbolLibrary = this.config?.feature_ai_symbol_library || signal(false);
  readonly aiRename = this.config?.feature_ai_rename || signal(false);
  readonly autoBranching = this.config?.feature_autoBranching || signal(false);
  readonly showAutoOpenAnnotationDetails = this.config?.feature_showAutoOpenAnnotationDetails || signal(true);
}

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffConfig {
  constructor(@Optional() @Inject(SHARED_GRAPHICAL_TAKEOFF_CONFIG) private config: ISharedGraphicalTakeoffConfig) {}

  readonly features = inject(SharedGraphicalTakeoffFeatures);

  readonly customWorkflowToolbarButtons = this.config?.customWorkflowToolbarButtons || signal<ToolbarButtonData[]>([]);
}
