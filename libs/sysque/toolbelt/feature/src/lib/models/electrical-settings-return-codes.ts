/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export enum ElectricalSettingsReturnCodes{
    Success = 0,
    ModifierNotFound = 1,
    Key1NotFound = 2,
    DuplicateModifiersKey1 = 3,
    DuplicateModifiersKey2 = 4,
    DuplicateKey1Key2 = 5,
    KeyCombinationAlreadyAssigned = 6,
    KeyCombinationAnotherApplication = 7,
    KeyCombinationExistInRevit = 8,
    InvalidShortcutsOpening = 9
}