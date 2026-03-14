import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';

export interface LoggerConfig {
  log?: (...data: any[]) => void;
  warn?: (...data: any[]) => void;
  error?: (message: string, err?: Error, extra?: Record<string, string | boolean | number>) => void;
  debug?: (...data: any[]) => void;
  track?: (eventName: string, properties?: Record<string, any>) => void;
}

export const LOGGER_CONFIG = new InjectionToken<LoggerConfig>('LOGGER_CONFIG');

@Injectable({
  providedIn: 'root',
})
export class Logger implements LoggerConfig {
  constructor(@Optional() @Inject(LOGGER_CONFIG) private config: LoggerConfig) {}

  log = this.config?.log || console.log;
  warn = this.config?.warn || console.warn;
  error = this.config?.error || console.error;
  debug = this.config?.debug || console.debug;
  track = this.config?.track || console.log;
}
