/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable } from 'rxjs';

export abstract class HangersConfigServiceProvider {
  public abstract getDefaultUrl(platform?: string): Observable<string>;
}
