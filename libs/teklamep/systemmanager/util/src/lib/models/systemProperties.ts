/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';

export class SystemProperties {
  localization: string;
  discipline: string;
  disciplineKey: string;
  systemKey: string;
  systemType: string;
  systemName: string;
  systemCode: string;

  constructor() {
    this.localization = undefined;
    this.discipline = undefined;
    this.disciplineKey = undefined;
    this.systemKey = undefined;
    this.systemType = undefined;
    this.systemName = undefined;
    this.systemCode = undefined;
  }

  getNullableProperties?(): string[] {
    return [nameof<SystemProperties>('systemCode')];
  }
}
