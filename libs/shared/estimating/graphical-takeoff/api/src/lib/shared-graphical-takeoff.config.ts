import { Inject, Injectable, InjectionToken, Optional, signal, Signal } from '@angular/core';
import { Observable } from 'rxjs';

export interface ExternalToolbarButtonData {
  /**
   * The action to be performed when the button is clicked or, optionally, when the keyboard shortcut is pressed.
   */
  onClick: () => void;

  isActive$?: Observable<boolean>;

  isDisabled$: Observable<boolean>;

  /**
   * Translated description of the button that can be shown to the user in a tooltip
   */
  tooltipText$: Observable<string>;

  icon$: Observable<{
    svgSrc: string;
  }>;

  /**
   * Functional id (not necessarily intended for HTML, test data or product data, but may have the same value).
   * Known usage: uniquely identify a button in a group of buttons.
   */
  id: string;

  /**
   * Represents the value for a `data-test-id` HTML attribute.
   * This can be used by E2E tests to identify this button in the DOM.
   */
  dataTestId: string;

  /**
   * Represents the value for a `data-product-id` HTML attribute.
   * This can be used by product teams to track usage of this button with tools like Gainsight.
   */
  dataProductId: string;

  keyboardShortcut?: {
    /**
     * @example 'ctrl+c'
     */
    combo$: Observable<string>;
    description: string;
  };
}

export interface SharedGraphicalTakeoffConfig {
  readonly feature_addersElevation?: Signal<boolean>;
  readonly feature_areaTool?: Signal<boolean>;
  readonly feature_debugPanel?: Signal<boolean>;
  readonly feature_mergeSplit?: Signal<boolean>;
  readonly feature_multiPage?: Signal<boolean>;
  readonly feature_ai_takeoff_receptacles?: Signal<boolean>;
  readonly feature_ai_takeoff_schedules?: Signal<boolean>;
  readonly feature_ai_scales?: Signal<boolean>;
  readonly feature_ai_takeoff_all?: Signal<boolean>;
  readonly feature_ai_symbol_suggestion?: Signal<boolean>;
  readonly feature_ai_rename?: Signal<boolean>;
  readonly feature_autoBranching?: Signal<boolean>;
  readonly additionalWorkflowToolbarButtons?: Signal<ExternalToolbarButtonData[]>;
}

const SHARED_GRAPHICAL_TAKEOFF_CONFIG = new InjectionToken<SharedGraphicalTakeoffConfig>(
  'SHARED_GRAPHICAL_TAKEOFF_CONFIG'
);

export function provideSharedGraphicalTakeoffConfig(configFactory: () => SharedGraphicalTakeoffConfig) {
  return { provide: SHARED_GRAPHICAL_TAKEOFF_CONFIG, useFactory: configFactory };
}

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffFeatures {
  constructor(@Optional() @Inject(SHARED_GRAPHICAL_TAKEOFF_CONFIG) private config: SharedGraphicalTakeoffConfig) {}

  readonly addersElevation = this.config?.feature_addersElevation || signal(false);
  readonly areaTool = this.config?.feature_areaTool || signal(false);
  readonly debugPanel = this.config?.feature_debugPanel || signal(false);
  readonly mergeSplit = this.config?.feature_mergeSplit || signal(false);
  readonly multiPage = this.config?.feature_multiPage || signal(false);
  readonly aiTakeoffReceptacles = this.config?.feature_ai_takeoff_receptacles || signal(false);
  readonly aiTakeoffSchedules = this.config?.feature_ai_takeoff_schedules || signal(false);
  readonly aiScales = this.config?.feature_ai_scales || signal(false);
  readonly aiTakeoffAll = this.config?.feature_ai_takeoff_all || signal(false);
  readonly aiSymbolSuggestion = this.config?.feature_ai_symbol_suggestion || signal(false);
  readonly aiRename = this.config?.feature_ai_rename || signal(false);
  readonly autoBranching = this.config?.feature_autoBranching || signal(false);
}

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffAdditionalToolbarButtons {
  constructor(@Optional() @Inject(SHARED_GRAPHICAL_TAKEOFF_CONFIG) private config: SharedGraphicalTakeoffConfig) {}

  readonly additionalWorkflowToolbarButtons = this.config?.additionalWorkflowToolbarButtons || signal<ExternalToolbarButtonData[]>([]);
}
