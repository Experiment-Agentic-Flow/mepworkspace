/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class AddFamilyInformationActionsNames {
  static GetAddFamilyInformationDialogType = (): string => '[AddFamilyInformation] GetAddFamilyInformationDialogType';
  static GetAddFamilyInformationDialogTypeSuccess = (): string =>
    '[AddFamilyInformation] GetAddFamilyInformationDialogType Success';

    static SaveFamilyInformationInXml = (): string => '[AddFamilyInformation] SaveFamilyInformationInXml';
    static SaveFamilyInformationInXmlSuccess = (): string => '[AddFamilyInformation] SaveFamilyInformationInXml Success';

    static SaveJunctionBoxFamilyInformationInXml = (): string => '[AddFamilyInformation] SaveJunctionBoxFamilyInformationInXml';
    static SaveJunctionBoxFamilyInformationInXmlSuccess = (): string => '[AddFamilyInformation] SaveJunctionBoxFamilyInformationInXml Success';

  static ChangeFamilyInformationDialogDimensions = (): string => '[AddFamilyInformation] ChangeDialogDimensions';
  static ChangeFamilyInformationDialogDimensionsSuccess = (): string =>
    '[AddFamilyInformation] ChangeDialogDimensions Success';

  static GetPdfLocationPath = (): string => '[AddFamilyInformation] GetPdfLocationPath';
  static GetPdfLocationPathSuccess = (): string => '[AddFamilyInformation] GetPdfLocationPath Success';

  static OpenPdfFile = (): string => '[AddFamilyInformation] OpenPdfFile';
  static OpenPdfFileSuccess = (): string => '[AddFamilyInformation] OpenPdfFile Success';
 
  static SendClosePopupAction = (): string => '[AddFamilyInformation] SendClosePopupAction';
  static SendClosePopupActionSuccess = (): string => '[AddFamilyInformation] SendClosePopupAction Success';
}
