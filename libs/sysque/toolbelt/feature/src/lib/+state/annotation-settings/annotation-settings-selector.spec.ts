/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import {
  selectAnnotationSettings,
  selectCurrentSelectionResult,
  selectFittingsTagLocationPath,
  selectRevitInformation,
  selectTagLocationPath,
} from './annotation-settings-selector';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AnnotationSettingsState } from './annotation-settings-reducer';
import {
  AnnotationSettings,
  CurrentSelectionResult,
  DisplayUnit,
  RevitInformation,
} from '../../models/annotation-settings';

describe('AnnotationSettingsSelector', () => {
  let store: MockStore<AnnotationSettingsState>;
  let state: AnnotationSettingsState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({
          initialState: {
            annotationSettings: {},
            displayUnits: DisplayUnit.Metric,
            tagLocationPath: '',
            fittingsTagLocationPath: '',
            currentSelectionResult: new CurrentSelectionResult(),
          },
        }),
      ],
    });
    store = TestBed.inject(MockStore);
    state = {
      annotationSettings: new AnnotationSettings(),
      revitInformation: new RevitInformation(),
      tagLocationPath: 'testPath',
      fittingsTagLocationPath: 'testPath',
      currentSelectionResult: new CurrentSelectionResult(),
    };
    store.setState(state);
  });
  it('should select the feature state', () => {
    //Act
    const result = selectAnnotationSettings.projector(state);

    //Assert
    expect(result).toEqual(new AnnotationSettings());
  });

  it('should select the feature state', () => {
    // Act
    const result = selectRevitInformation.projector(state);

    // Assert
    expect(result).toEqual({ revitDisplayUnit: 0, revitVersion: '2024' });
  });

  it('should select the feature state', () => {
    // Act
    const result = selectTagLocationPath.projector(state);

    // Assert
    expect(result).toEqual('testPath');
  });

  it('should select the feature state', () => {
    // Act
    const result = selectFittingsTagLocationPath.projector(state);

    // Assert
    expect(result).toEqual('testPath');
  });

  it('should select the feature state', () => {
    // Act
    const result = selectCurrentSelectionResult.projector(state);

    // Assert
    expect(result).toEqual(new CurrentSelectionResult());
  });
});
