/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from "@angular/core/testing";
import { AnnotationSettingsEffects } from "./annotation-settings-effects";
import { provideMockActions } from "@ngrx/effects/testing";
import { AnnotationSettingsService } from '../../../../../utils/src/lib/sysque-backend/annotation-settings.service'
import { Observable, of } from "rxjs";
import { ApplyData, ApplyDataSuccess, GetAnnotationSettingsFromXMLFile, GetAnnotationSettingsFromXMLFileSuccess, GetRevitInformation, GetTagLocationPath, GetTagLocationPathSuccess, IsCurrentSelectionValid, IsCurrentSelectionValidSuccess, SaveAnnotationSettingsToXmlFile, SaveAnnotationSettingsToXmlFileSuccess, GetRevitInformationSuccess, GetFittingsTagLocationPathSuccess, GetFittingsTagLocationPath } from "./annotation-settings-actions";
import { AnnotationSettings, AnnotationSettingsTabType, CurrentSelectionResult, RevitInformation } from "../../models/annotation-settings";

describe('AnnotationSettingsEffects', () => {
    let actions$: Observable<any>;
    let effects: AnnotationSettingsEffects;
    const annotationSettingsService = <AnnotationSettingsService>{};
    annotationSettingsService.getAnnotationSettings = jest.fn(() => of(new AnnotationSettings())),
    annotationSettingsService.saveAnnotationSettings = jest.fn(() => of(undefined)),
    annotationSettingsService.getRevitInformation = jest.fn(() => of(new RevitInformation()));
    annotationSettingsService.getTagLocationPath = jest.fn(() => of('C:\\ProgramData\\Building Data\\Support'));
    annotationSettingsService.isCurrentSelectionValid = jest.fn(() => of(new CurrentSelectionResult()));
    annotationSettingsService.applyData = jest.fn(() => of(undefined));
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                AnnotationSettingsEffects,
                provideMockActions(() => actions$),
                {
                    provide: AnnotationSettingsService,
                    useValue: annotationSettingsService
                }
            ]
        });

        effects = TestBed.inject(AnnotationSettingsEffects);
    });

    it('should be created', () => {
        expect(effects).toBeTruthy();
    });

    it('should dispatch GetAnnotationSettingsFromXMLFileSuccess action on successful GetAnnotationSettingsFromXMLFile action', () => {
      // Arrange
      actions$ = of(GetAnnotationSettingsFromXMLFile());
      const spy = jest.spyOn(annotationSettingsService, 'getAnnotationSettings');

      // Act
      effects.getAnnotationSettings$.subscribe((res) => {
        // Assert
        expect(res).toEqual(GetAnnotationSettingsFromXMLFileSuccess({ response: new AnnotationSettings() }));
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch SaveAnnotationSettingsToXmlFileSuccess action on successful SaveAnnotationSettingsToXmlFile action', () => {
      // Arrange
      const annotationSettings = new AnnotationSettings();
      actions$ = of(SaveAnnotationSettingsToXmlFile({ annotationSettings }));
      const spy = jest.spyOn(annotationSettingsService, 'saveAnnotationSettings');

      // Act
      effects.saveAnnotationSettings$.subscribe((res) => {
        // Assert
        expect(res).toEqual(SaveAnnotationSettingsToXmlFileSuccess({ response: 'OK' }));
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch GetRevitInformationSuccess action on successful GetRevitInformation action', () => {
      // Arrange
      actions$ = of(GetRevitInformation());
      const spy = jest.spyOn(annotationSettingsService, 'getRevitInformation');

      // Act
      effects.getRevitInformation$.subscribe((res) => {
        // Assert
        expect(res).toEqual(GetRevitInformationSuccess({ response: new RevitInformation() }));
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch GetTagLocationPathSuccess action on successful GetTagLocationPath action', () => {
      // Arrange
      actions$ = of(GetTagLocationPath());
      const spy = jest.spyOn(annotationSettingsService, 'getTagLocationPath');

      // Act
      effects.getTagLocationPath$.subscribe((res) => {
        // Assert
        expect(res).toEqual(GetTagLocationPathSuccess({ response: 'C:\\ProgramData\\Building Data\\Support' }));
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch GetFittingsTagLocationPathSuccess action on successful getFittingsTagLocationPath action', () => {
      // Arrange
      actions$ = of(GetFittingsTagLocationPath());
      const spy = jest.spyOn(annotationSettingsService, 'getTagLocationPath');

      // Act
      effects.getFittingsTagLocationPath$.subscribe((res) => {
        // Assert
        expect(res).toEqual(GetFittingsTagLocationPathSuccess({ response: 'C:\\ProgramData\\Building Data\\Support' }));
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch IsCurrentSelectionValidSuccess action on successful IsCurrentSelectionValid action', () => {
      // Arrange
      actions$ = of(IsCurrentSelectionValid());
      const spy = jest.spyOn(annotationSettingsService, 'isCurrentSelectionValid');

      // Act
      effects.getIsCurrentSelectionValid$.subscribe((res) => {
        // Assert
        expect(res).toEqual(IsCurrentSelectionValidSuccess({ response: new CurrentSelectionResult() }));
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });

    it('should dispatch ApplyDataSuccess action on successful ApplyData action', () => {
      // Arrange
      actions$ = of(ApplyData({ selectedTab: AnnotationSettingsTabType.CableTray }));
      const spy = jest.spyOn(annotationSettingsService, 'applyData');

      // Act
      effects.applyData$.subscribe((res) => {
        // Assert
        expect(res).toEqual(ApplyDataSuccess({ response: 'OK' }));
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });
});