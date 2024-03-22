/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { SystemManagerActionNames } from './system-manager-action-names';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';

export const GetVisibleInvisibleSystems = createAction(
  SystemManagerActionNames.GetVisibleInvisibleSystems(),
);

export const GetVisibleInvisibleSystemsSuccess = createAction(
  SystemManagerActionNames.GetVisibleInvisibleSystemsSuccess(),
  props<{ visibleInvisibleSystems: SystemInfo[] }>()
);
