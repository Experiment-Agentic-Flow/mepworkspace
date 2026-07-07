/** Per-worker shop focus measurement overlay preferences (persisted in localStorage). */
export interface ShopMeasurementPreferences {
  showMeasurements: boolean;
  showBoundingBox: boolean;
  showGhosting: boolean;
}

export const DEFAULT_SHOP_MEASUREMENT_PREFERENCES: ShopMeasurementPreferences = {
  showMeasurements: false,
  showBoundingBox: false,
  showGhosting: false,
};
