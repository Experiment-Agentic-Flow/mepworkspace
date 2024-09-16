/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AnnotationSettings, CurrentSelectionResult, DisplayUnit } from "../../models/annotation-settings";
import { GetAnnotationSettingsFromXMLFileSuccess, GetFittingsTagLocationPathSuccess, GetRevitInformationSuccess, GetTagLocationPathSuccess, IsCurrentSelectionValidSuccess } from "./annotation-settings-actions";
import { AnnotationSettingsReducer, AnnotationSettingsState, initialAnnotationSettingsState } from "./annotation-settings-reducer";

describe('AnnotationSettingsReducer', () => {

    it('should return the default state', () => {
      // Arrange
      const action = { type: 'NOOP' } as any;

      // Act
      const result = AnnotationSettingsReducer(undefined, action);

      // Assert
      expect(result).toEqual(initialAnnotationSettingsState);
    });

    it('should update annotationSettings on GetAnnotationSettingsFromXMLFile action', () => {
      // Arrange
      const annotationSettings = new AnnotationSettings();
      const action = GetAnnotationSettingsFromXMLFileSuccess({ response: annotationSettings });
      const expectedState: AnnotationSettingsState = {
        ...initialAnnotationSettingsState,
        annotationSettings: new AnnotationSettings(),
      };

      // Act
      const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);

      // Assert
      expect(result).toEqual(expectedState);
    });

    it('should update displayUnits on GetRevitInformationSuccess action', () => {
      // Arrange
      const action = GetRevitInformationSuccess({
        response: { revitVersion: '2022', revitDisplayUnit: DisplayUnit.Metric },
      });
      const expectedState: AnnotationSettingsState = {
        ...initialAnnotationSettingsState,
        revitInformation: { revitVersion: '2022', revitDisplayUnit: DisplayUnit.Metric },
      };

      // Act
      const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);

      // Assert
      expect(result).toEqual(expectedState);
    });

    it('should update tagLocationPath on GetTagLocationPathSuccess action', () => {
      // Arrange
      const action = GetTagLocationPathSuccess({ response: 'C:\\ProgramData\\Building Data\\Support' });
      const expectedState: AnnotationSettingsState = {
        ...initialAnnotationSettingsState,
        tagLocationPath: 'C:\\ProgramData\\Building Data\\Support',
      };

      // Act
      const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);

      // Assert
      expect(result).toEqual(expectedState);
    });

    it('should update fittingsTagLocationPath on GetFittingsTagLocationPathSuccess action', () => {
      // Arrange
      const action = GetFittingsTagLocationPathSuccess({ response: 'C:\\ProgramData\\Building Data\\Support' });
      const expectedState: AnnotationSettingsState = {
        ...initialAnnotationSettingsState,
        fittingsTagLocationPath: 'C:\\ProgramData\\Building Data\\Support',
      };

      // Act
      const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);

      // Assert
      expect(result).toEqual(expectedState);
    });

    it('should return the default state', () => {
      // Arrange
      const action = IsCurrentSelectionValidSuccess({ response: new CurrentSelectionResult() });
      const expectedState: AnnotationSettingsState = {
        ...initialAnnotationSettingsState,
        currentSelectionResult: new CurrentSelectionResult(),
      };

      // Act
      const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);

      // Assert
      expect(result).toEqual(expectedState);
    });  
});