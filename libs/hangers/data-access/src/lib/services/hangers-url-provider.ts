/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Inject, Injectable } from '@angular/core';

@Injectable()
export class HangerURLProvider  {
  constructor(@Inject('calculationApiURL') private apiUrl: string) {
  }

  public getURL(): string {
    return this.apiUrl;
  }
}
