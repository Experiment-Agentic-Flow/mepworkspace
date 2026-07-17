import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { QuantityTakeoffSignalREffects } from './+state/quantity-takeoff-signalr.effects';

/**
 * Provides the centralized SignalR hub effects for the Quantity Takeoff service and
 * Quantity Takeoff Orchestrator service. Call this once in the application bootstrap
 * (e.g., in app.config.ts providers) to replace per-component hub lifecycle management.
 *
 * @returns Angular EnvironmentProviders that register the SignalR effects.
 */
export function provideQuantityTakeoffSignalR(): EnvironmentProviders {
  return makeEnvironmentProviders([provideEffects([QuantityTakeoffSignalREffects])]);
}
