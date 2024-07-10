/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from "@angular/core/testing";
import { AnnotationSettingsEffects } from "./annotation-settings-effects";
import { provideMockActions } from "@ngrx/effects/testing";
import { AnnotationSettingsService } from '../../../../../utils/src/lib/sysque-backend/annotation-settings.service'
import { Observable, of } from "rxjs";
import { ApplyData, ApplyDataSuccess, GetAnnotationSettingsFromXMLFile, GetAnnotationSettingsFromXMLFileSuccess, GetDisplayUnits, GetDisplayUnitsSuccess, GetTagLocationPath, GetTagLocationPathSuccess, IsCurrentSelectionValid, IsCurrentSelectionValidSuccess, SaveAnnotationSettingsToXmlFile, SaveAnnotationSettingsToXmlFileSuccess } from "./annotation-settings-actions";
import { AnnotationSettings, AnnotationSettingsTabType, CurrentSelectionResult, DisplayUnit } from "../../models/annotation-settings";

describe('AnnotationSettingsEffects', () => {
    let actions$: Observable<any>;
    let effects: AnnotationSettingsEffects;
    const annotationSettingsService = <AnnotationSettingsService>{};
    annotationSettingsService.getAnnotationSettings = jest.fn(() => of(new AnnotationSettings())),
    annotationSettingsService.saveAnnotationSettings = jest.fn(() => of(undefined)),
    annotationSettingsService.getDisplayUnits = jest.fn(() => of(DisplayUnit.Metric));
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
        actions$ = of(GetAnnotationSettingsFromXMLFile());
        const spy = jest.spyOn(annotationSettingsService, 'getAnnotationSettings');
        effects.getAnnotationSettings$.subscribe((res) => {
            expect(res).toEqual(GetAnnotationSettingsFromXMLFileSuccess({ response: new AnnotationSettings() }));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });

    it('should dispatch SaveAnnotationSettingsToXmlFileSuccess action on successful SaveAnnotationSettingsToXmlFile action', () => {
        const annotationSettings = new AnnotationSettings();
        actions$ = of(SaveAnnotationSettingsToXmlFile({ annotationSettings }));
        const spy = jest.spyOn(annotationSettingsService, 'saveAnnotationSettings');
        effects.saveAnnotationSettings$.subscribe((res) => {
            expect(res).toEqual(SaveAnnotationSettingsToXmlFileSuccess({ response: 'OK' }));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });

    it('should dispatch GetDisplayUnitsSuccess action on successful GetDisplayUnits action', () => {
        actions$ = of(GetDisplayUnits());
        const spy = jest.spyOn(annotationSettingsService, 'getDisplayUnits');
        effects. getDisplayUnits$.subscribe((res) => {
            expect(res).toEqual(GetDisplayUnitsSuccess({ response: DisplayUnit.Metric}));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });

    it('should dispatch GetTagLocationPathSuccess action on successful GetTagLocationPath action', () => {
        actions$ = of(GetTagLocationPath());
        const spy = jest.spyOn(annotationSettingsService, 'getTagLocationPath');
        effects.getTagLocationPath$.subscribe((res) => {
            expect(res).toEqual(GetTagLocationPathSuccess({ response: 'C:\\ProgramData\\Building Data\\Support' }));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });

     it('should dispatch IsCurrentSelectionValidSuccess action on successful IsCurrentSelectionValid action', () => {
        actions$ = of(IsCurrentSelectionValid());
        const spy = jest.spyOn(annotationSettingsService, 'isCurrentSelectionValid');
        effects.getIsCurrentSelectionValid$.subscribe((res) => {
            expect(res).toEqual(IsCurrentSelectionValidSuccess({ response: new CurrentSelectionResult() }));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });

    it('should dispatch ApplyDataSuccess action on successful ApplyData action', () => {
        actions$ = of(ApplyData({ selectedTab: AnnotationSettingsTabType.CableTray }));
        const spy = jest.spyOn(annotationSettingsService, 'applyData');
        effects.applyData$.subscribe((res) => {
            expect(res).toEqual(ApplyDataSuccess({ response: 'OK' }));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });
});