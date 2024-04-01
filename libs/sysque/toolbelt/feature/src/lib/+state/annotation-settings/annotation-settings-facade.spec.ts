/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { AnnotationSettingsService } from '../../../../../utils/src/lib/sysque-backend/annotation-settings.service'
import { Observable, of } from "rxjs";
import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { Annotation, AnnotationSettings, AnnotationSettingsTabType, CurrentSelectionResult, DisplayUnit, TagsState } from "../../models/annotation-settings";
import { AnnotationSettingsState } from "./annotation-settings-reducer";
import { AnnotationSettingsFacade } from "./annotation-settings-facade";
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { ReceiveMessageHandler } from "@mep/web-browser-bridge";
import { AnnotationSettingsLabelsManager } from "../../../../../utils/src/lib/common-helper/annotation-settings-labels-manager";
describe('AnnotationSettingsEffects', () => {
    let actions$: Observable<any>;
    let store: MockStore<AnnotationSettingsState>;
    let localStorageService: LocalStorageService;
    let annotationSettingsService: AnnotationSettingsService;
    let facade: AnnotationSettingsFacade;
    let messageService: ReceiveMessageHandler;
    let annotationsSettingsLabelsManager: AnnotationSettingsLabelsManager;
    let initialState = {
        annotationSettings: new AnnotationSettings()
    };
    let annotationSettingsLabelsManager: AnnotationSettingsLabelsManager;
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                AnnotationSettingsFacade,
                provideMockActions(() => actions$),
                {
                    provide: AnnotationSettingsService,
                    useValue: {
                        onShowWindow: jest.fn(() => { }),
                        getAnnotationSettings: jest.fn(() => { }),
                        saveAnnotationSettings: jest.fn(() => { }),
                        getDisplayUnits: jest.fn(() => { }),
                        getCableTrayDataFromXml: jest.fn(() => { }),
                        getConduitSettingsDataFromXml: jest.fn(() => { }),
                        getActivePropertyByTagName: jest.fn(() => { }),
                        setDefaultSelectionToStorageByTabNameAndAnnotationName: jest.fn(() => { }),
                        getTagDataFromXmlByTabNameAndAnnotationName: jest.fn(() => { }),
                        getOccurrencePropertyByName: jest.fn(() => { }),
                        getPropertiesPropertyByName: jest.fn(() => { }),
                        getTagDataFromLocalStorageByTagName: jest.fn(() => { }),
                        setActiveValueToLocalStorageByTabNameAndTagName: jest.fn(() => { }),
                        setPlacementValueToStorage: jest.fn(() => { }),
                        setOffsetValueToStorage: jest.fn(() => { }),
                        setOccurrenceValueToStorage: jest.fn(() => { }),
                        setPropertiesValueToStorage: jest.fn(() => { }),
                        setIgnoreStraightsValueToStorage: jest.fn(() => { }),
                        setTagPathValueToStorage: jest.fn(() => { }),
                        setFittingTagPathValueToStorage: jest.fn(() => { }),
                        getTagLocationPath: jest.fn(() => { })
                    }
                },
                provideMockStore({ initialState }),
                {
                    provide: LocalStorageService,
                    useValue: {
                        updateStorage: jest.fn(() => { })
                    }
                }
            ]
        });
        store = TestBed.inject(MockStore);
        localStorageService = TestBed.inject(LocalStorageService);
        annotationSettingsService = TestBed.inject(AnnotationSettingsService);
        messageService = TestBed.inject(ReceiveMessageHandler);
        annotationsSettingsLabelsManager = TestBed.inject(AnnotationSettingsLabelsManager);
        facade = new AnnotationSettingsFacade(store, localStorageService, annotationSettingsService, messageService, annotationsSettingsLabelsManager);
        annotationSettingsLabelsManager = TestBed.inject(AnnotationSettingsLabelsManager);
        annotationSettingsLabelsManager.loadImageByTabAndState = jest.fn(() => { });
    });

    it('showWindow should call onShowWindow', () => {
        const showWindow = jest.spyOn(annotationSettingsService, 'onShowWindow');
        facade.showWindow();
        expect(showWindow).toHaveBeenCalled();
    });

    it('should dispatch GetAnnotationSettingsFromXMLFile action on getAnnotationSettings', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.getAnnotationSettings();
        expect(dispatch).toHaveBeenCalledWith({ type: "[AnnotationSettings] GetAnnotationSettingsFromXMLFile" });
    });

    it('should dispatch SaveAnnotationSettingsToXmlFile action on saveAnnotationSettings', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        const annotationSettings = new AnnotationSettings();
        facade.saveAnnotationSettings(annotationSettings);
        expect(dispatch).toHaveBeenCalledWith({ type: "[Annotationsettings] SaveAnnotationSettingsToXmlFile", annotationSettings });
    });

    it('should dispatch GetDisplayUnits action on getDisplayUnits', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.getDisplayUnits();
        expect(dispatch).toHaveBeenCalledWith({ type: "[AnnotationSettings] GetDisplayUnits" });
    });

    it('should get display units from store', () => {
        const select = jest.spyOn(store, 'select').mockReturnValue(of(DisplayUnit.Metric));
        facade.getDisplayUnitsFromStore();
        expect(select).toHaveBeenCalled();
    });

    it('should dispatch GetTagLocationPath action on getTagLocationPath', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        const select = jest.spyOn(store, 'select').mockReturnValue(of('C:\\ProgramData\\Building Data\\Support'));
        const result = facade.getTagLocationPath();
        expect(dispatch).toHaveBeenCalledWith({ type: "[AnnotationSettings] GetTagLocationPath" });
        expect(select).toHaveBeenCalled();
    });

    it('should dispatch IsCurrentSelectionValid action on isCurrentSelectionValid', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        facade.isCurrentSelectionValid();
        expect(dispatch).toHaveBeenCalledWith({ type: "[AnnotationSettings] IsCurrentSelectionValid" });
    });

    it('should get current selection result from store', () => {
        const select = jest.spyOn(store, 'select').mockReturnValue(of(new CurrentSelectionResult()));
        facade.getCurrentSelectionResult();
        expect(select).toHaveBeenCalled();
    });

    it('should dispatch ApplyData action on applyData', () => {
        const dispatch = jest.spyOn(store, 'dispatch');
        const selectedTab = AnnotationSettingsTabType.CableTray;
        facade.applyData(selectedTab);
        expect(dispatch).toHaveBeenCalledWith({ type: "[AnnotationSettings] ApplyData", selectedTab });
    });

    it('should update storage', () => {
        const key = 'key';
        const value = 'value';
        facade.updateStorage(key, value);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(key, value);
    });

    it('should get annotation settings', () => {
        const annotationSettings = new AnnotationSettings();
        store.setState({ annotationSettings });
        facade.getAnnotationSettings().subscribe(res => {
            expect(res).toEqual(annotationSettings);
        });
    });

    it('should get cable tray data from xml', () => {
        const annotations: Annotation[] = [
            {
                id: '1',
                annotationName: 'Cable Tray',
                annotationID: '1',
                active: 'true',
                option: 'test',
                location: 'test',
                xOffset: '1',
                yOffset: '1',
                tagPath: 'test',
                showLeader: 'true',
                horizontal: 'true',
                showBorder: 'true',
                fittingTagPath: 'test',
                ignoreLength: 'true'

            }
        ];
        annotationSettingsService.getCableTrayDataFromXml = jest.fn(() => annotations);
        const result = facade.getCableTrayDataFromXml();
        expect(result).toEqual(annotations);
    });

    it('should get conduit settings data from xml', () => {
        const annotations: Annotation[] = [
            {
                id: '1',
                annotationName: 'Conduit',
                annotationID: '1',
                active: 'true',
                option: 'test',
                location: 'test',
                xOffset: '1',
                yOffset: '1',
                tagPath: 'test',
                showLeader: 'true',
                horizontal: 'true',
                showBorder: 'true',
                fittingTagPath: 'test',
                ignoreLength: 'true'

            }
        ];
        annotationSettingsService.getConduitSettingsDataFromXml = jest.fn(() => annotations);
        const result = facade.getConduitSettingsDataFromXml();
        expect(result).toEqual(annotations);
    });

    it('should get active property by tag name', () => {
        const annotations: Annotation[] = [
            {
                id: '1',
                annotationName: 'Conduit',
                annotationID: '1',
                active: 'true',
                option: 'test',
                location: 'test',
                xOffset: '1',
                yOffset: '1',
                tagPath: 'test',
                showLeader: 'true',
                horizontal: 'true',
                showBorder: 'true',
                fittingTagPath: 'test',
                ignoreLength: 'true'

            }
        ];
        annotationSettingsService.getActivePropertyByTagName = jest.fn(() => true);
        const result = facade.getActivePropertyByTagName('Conduit', annotations);
        expect(result).toEqual(true);
    });

    it('should get tags state from storage by tab name', () => {
        const tabName = 'test';
        const tagsState = {
            sizeTag: true,
            elevationTag: true,
            itemNumberTag: true,
            spoolTag: true
        };
        annotationSettingsService.getTagsStateFromStorageByTabName = jest.fn(() => tagsState);
        const result = facade.getTagsStateFromStorageByTabName(tabName);
        expect(result).toEqual(tagsState);
    });

    it('should set default selection to storage by tab name and annotation name', () => {
        const tabName = 'test';
        const annotationName = 'test';
        const selectionName = 'test';
        facade.setDefaultSelectionToStorageByTabNameAndAnnotationName(null, tabName, annotationName, selectionName);
        expect(annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName).toHaveBeenCalledWith(null, tabName, annotationName, selectionName);
    });

    it('should get tag data from xml by tab name and annotation name', () => {
        const tabName = 'test';
        const tagName = 'test';
        const annotations: Annotation[] = [
            {
                id: '1',
                annotationName: 'Conduit',
                annotationID: '1',
                active: 'true',
                option: 'test',
                location: 'test',
                xOffset: '1',
                yOffset: '1',
                tagPath: 'test',
                showLeader: 'true',
                horizontal: 'true',
                showBorder: 'true',
                fittingTagPath: 'test',
                ignoreLength: 'true'

            }
        ];
        annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName = jest.fn(() => annotations[0]);
        const result = facade.getTagDataFromXmlByTabNameAndAnnotationName(tabName, tagName);
        expect(result).toEqual(annotations[0]);
    });

    it('should get occurrence property by name', () => {
        const data: Annotation = {
            id: '1',
            annotationName: 'Conduit',
            annotationID: '1',
            active: 'true',
            option: 'test',
            location: 'test',
            xOffset: '1',
            yOffset: '1',
            tagPath: 'test',
            showLeader: 'true',
            horizontal: 'true',
            showBorder: 'true',
            fittingTagPath: 'test',
            ignoreLength: 'true'
        };
        annotationSettingsService.getOccurrencePropertyByName = jest.fn(() => true);
        const result = facade.getOccurrencePropertyByName('test', data);
        expect(result).toEqual(true);
    });

    it('should get properties property by name', () => {
        const data: Annotation = {
            id: '1',
            annotationName: 'Conduit',
            annotationID: '1',
            active: 'true',
            option: 'test',
            location: 'test',
            xOffset: '1',
            yOffset: '1',
            tagPath: 'test',
            showLeader: 'true',
            horizontal: 'true',
            showBorder: 'true',
            fittingTagPath: 'test',
            ignoreLength: 'true'
        };
        annotationSettingsService.getPropertiesPropertyByName = jest.fn(() => true);
        const result = facade.getPropertiesPropertyByName('test', data);
        expect(result).toEqual(true);
    });

    it('should get tag data from local storage by tag name', () => {
        const annotations: Annotation[] = [
            {
                id: '1',
                annotationName: 'Conduit',
                annotationID: '1',
                active: 'true',
                option: 'test',
                location: 'test',
                xOffset: '1',
                yOffset: '1',
                tagPath: 'test',
                showLeader: 'true',
                horizontal: 'true',
                showBorder: 'true',
                fittingTagPath: 'test',
                ignoreLength: 'true'

            }
        ];
        annotationSettingsService.getTagDataFromLocalStorageByTagName = jest.fn(() => annotations[0]);
        const result = facade.getTagDataFromLocalStorageByTagName('test');
        expect(result).toEqual(annotations[0]);
    });

    it('should get data to load by tab and annotation name', () => {
        const tabName = 'test';
        const annotationName = 'test';
        const dataSelectionName = 'test';
        const annotations: Annotation[] = [
            {
                id: '1',
                annotationName: 'Conduit',
                annotationID: '1',
                active: 'true',
                option: 'test',
                location: 'test',
                xOffset: '1',
                yOffset: '1',
                tagPath: 'test',
                showLeader: 'true',
                horizontal: 'true',
                showBorder: 'true',
                fittingTagPath: 'test',
                ignoreLength: 'true'

            }
        ];
        annotationSettingsService.getDataToLoadByTabAndAnnonationName = jest.fn(() => annotations[0]);
        const result = facade.getDataToLoadByTabAndAnnonationName(tabName, annotationName, dataSelectionName);
        expect(result).toEqual(annotations[0]);
    });

    it('should set active value to local storage by tab name and tag name', () => {
        const tabName = 'test';
        const tagName = 'test';
        const value = 'test';
        facade.setActiveValueToLocalStorageByTabNameAndTagName(tabName, tagName, value);
        expect(annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName).toHaveBeenCalledWith(tabName, tagName, value);
    });

    it('should set placement value to storage', () => {
        const dataObjName = 'test';
        const value = 'test';
        facade.setPlacementValueToStorage(dataObjName, value);
        expect(annotationSettingsService.setPlacementValueToStorage).toHaveBeenCalledWith(dataObjName, value);
    });

    it('should set offset value to storage', () => {
        const dataObjName = 'test';
        const label = 'test';
        const value = 1;
        facade.setOffsetValueToStorage(dataObjName, label, value);
        expect(annotationSettingsService.setOffsetValueToStorage).toHaveBeenCalledWith(dataObjName, label, value);
    });

    it('should set occurrence value to storage', () => {
        const dataObjName = 'test';
        const value = 'test';
        facade.setOccurrenceValueToStorage(dataObjName, value);
        expect(annotationSettingsService.setOccurrenceValueToStorage).toHaveBeenCalledWith(dataObjName, value);
    });

    it('should set properties value to storage', () => {
        const dataObjName = 'test';
        const label = 'test';
        const value = true;
        facade.setPropertiesValueToStorage(dataObjName, label, value);
        expect(annotationSettingsService.setPropertiesValueToStorage).toHaveBeenCalledWith(dataObjName, label, value);
    });

    it('should set ignore straights value to storage', () => {
        const dataObjName = 'test';
        const value = 1;
        facade.setIgnoreStraightsValueToStorage(dataObjName, value);
        expect(annotationSettingsService.setIgnoreStraightsValueToStorage).toHaveBeenCalledWith(dataObjName, value);
    });

    it('should set tag path value to storage', () => {
        const dataObjName = 'test';
        const value = 'test';
        facade.setTagPathValueToStorage(dataObjName, value);
        expect(annotationSettingsService.setTagPathValueToStorage).toHaveBeenCalledWith(dataObjName, value);
    });

    it('should set fittind tag path value to storage', () => {
        const dataObjName = 'test';
        const value = 'test';
        facade.setFittingTagPathValueToStorage(dataObjName, value);
        expect(annotationSettingsService.setFittingTagPathValueToStorage).toHaveBeenCalledWith(dataObjName, value);
    });   

   it('should load image by tab and state', () => {
        const tab = 'test';
        const state = new TagsState();
        const data: Annotation[] = [
            {
                id: '1',
                annotationName: 'Cable Tray',
                annotationID: '1',
                active: 'true',
                option: 'test',
                location: 'test',
                xOffset: '1',
                yOffset: '1',
                tagPath: 'test',
                showLeader: 'true',
                horizontal: 'true',
                showBorder: 'true',
                fittingTagPath: 'test',
                ignoreLength: 'true'

            }
        ];
        facade.loadImageByTabAndState(tab, state, data);
        expect(annotationSettingsLabelsManager.loadImageByTabAndState).toHaveBeenCalledWith(tab, state, data);
    });

});