/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';

export enum ConfigurationLocationReturnCodes {
  Success,
  DirectoryNotFound,
  DirectoryNoPermission,
}

export enum ConfigurationLocationApplyReturnCodes {
  SuccessLinkedProject,
  Success,
  Error
}

export class ConfigurationLocationPath {
  path!: string;
  isLinkedProject!: boolean;
}

export class ConfigurationLocationApplyResult {
  item1!: ConfigurationLocationApplyReturnCodes;
  item2!: SystemInfo[];
}

export class ConfigurationLocationPathPicker {
  item1!: string;
  item2!: ConfigurationLocationReturnCodes;
}

export class ConfigurationLocationPathPickerObject {
  result!: ConfigurationLocationPathPicker;
}
