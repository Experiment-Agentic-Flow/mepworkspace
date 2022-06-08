/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class AptrinsicConstants {
  static openSystemManager = 'Opened `System Manager`';

  static selectDiscipline = (option: string) => `Selected ${option} in discipline view`;
  static selectSystemType = (option: string) => `Selected ${option} in system type view`;
  static selectSystemNameAndCode = (option: string) => `Selected ${option} in system name and code view`;
  static addSystemCodeAndName = (option: string) => `Added the system code '${option}'`;
  static deleteSystemCodeAndName = (option: string) => `Deleted the system '${option}'`;

  static editSystemNameAndCode = (
    optionOldName: string,
    optionOldCode: string,
    optionNewName: string,
    optionNewCode: string
  ) => `Edited system '${optionOldName}, ${optionOldCode}' into '${optionNewName}, ${optionNewCode}'`;

  static saveButton = 'Saved changes';
  static newButton = 'New System';
  static cancelButton = 'Cancelled changes';
  static closeButton = 'Closed by `Close` button';
  static closeByXButton = 'Closed by `X` button';
}
