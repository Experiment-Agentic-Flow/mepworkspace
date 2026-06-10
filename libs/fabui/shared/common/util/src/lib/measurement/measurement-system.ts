export enum MeasurementSystem {
  Metric = 'metric',
  Imperial = 'imperial',
}

/**
 * Determines the measurement system from the given locale string.
 * Defaults to navigator.language when no locale is provided.
 * Returns Imperial for 'en-US', Metric for all other locales.
 */
export function getMeasurementSystem(locale?: string): MeasurementSystem {
  const resolvedLocale = locale ?? navigator.language;
  return resolvedLocale === 'en-US' ? MeasurementSystem.Imperial : MeasurementSystem.Metric;
}
