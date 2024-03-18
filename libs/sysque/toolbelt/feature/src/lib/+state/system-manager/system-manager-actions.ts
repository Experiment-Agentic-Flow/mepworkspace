/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { SystemManagerActionNames } from './system-manager-action-names';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { DisplayUnit } from '../../models/annotation-settings';

export const GetVisibleInvisibleSystems = createAction(
  SystemManagerActionNames.GetVisibleInvisibleSystems(),
  props<{ unitType: string }>()
);

export const GetVisibleInvisibleSystemsSuccess = createAction(
  SystemManagerActionNames.GetVisibleInvisibleSystemsSuccess(),
  props<{ visibleInvisibleSystems: SystemInfo[] }>()
);

export const GetDisplayUnits = createAction(SystemManagerActionNames.GetDisplayUnits());

export const GetDisplayUnitsSuccess = createAction(
  SystemManagerActionNames.GetDisplayUnitsSuccess(),
  props<{ response: DisplayUnit }>()
);
