/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable } from 'rxjs';

export abstract class HangersConfigServiceProvider {
  public abstract loadConfig();
  public abstract loadDefaultConfig();
  public abstract getDefaultUrl(platform?: string): Observable<string>;
  public abstract getParamsFromUrl(key: string);
}
