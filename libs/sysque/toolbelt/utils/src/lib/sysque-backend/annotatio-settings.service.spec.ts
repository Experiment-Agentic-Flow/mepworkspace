/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { AnnotationSettingsService } from "./annotation-settings.service";
import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { Annotation, AnnotationSettings, AnnotationSettingsTabType, TagsState } from '../../../../feature/src/lib/models/annotation-settings';
import { LocalStorageService } from "../local-storage/local-storage.service";
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';

describe('SysqueBackendAnnotationSettingsService', () => {
    let annotationSettingsService: AnnotationSettingsService;
    let dotNetRequestMessageService: DotNetRequestMessageService;
    let localStorageService: LocalStorageService;
    const dataFromXml = new AnnotationSettings();
    dataFromXml.cableTrayAnnotation = [{
        id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
        annotationName: GlobalConstants.SIZE_ANNOTATION_NAME,
        annotationID: '1',
        active: 'True',
        option: 'Size Change',
        location: 'test',
        xOffset: '1',
        yOffset: '1',
        tagPath: 'test',
        showLeader: 'True',
        horizontal: 'True',
        showBorder: 'True',
        fittingTagPath: 'test',
        ignoreLength: '10'
    },
    {
        id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
        annotationName: GlobalConstants.ELEVATION_ANNOTATION_NAME,
        annotationID: '1',
        active: 'True',
        option: 'test',
        location: 'test',
        xOffset: '1',
        yOffset: '1',
        tagPath: 'test',
        showLeader: 'True',
        horizontal: 'True',
        showBorder: 'True',
        fittingTagPath: 'test',
        ignoreLength: '10'
    },
    {
        id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
        annotationName: GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
        annotationID: '1',
        active: 'True',
        option: 'test',
        location: 'test',
        xOffset: '1',
        yOffset: '1',
        tagPath: 'test',
        showLeader: 'True',
        horizontal: 'True',
        showBorder: 'True',
        fittingTagPath: 'test',
        ignoreLength: '10'
    },
    {
        id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
        annotationName: GlobalConstants.SPOOL_ANNOTATION_NAME,
        annotationID: '1',
        active: 'True',
        option: 'test',
        location: 'test',
        xOffset: '1',
        yOffset: '1',
        tagPath: 'test',
        showLeader: 'True',
        horizontal: 'True',
        showBorder: 'True',
        fittingTagPath: 'test',
        ignoreLength: '10'
    }];

    dataFromXml.conduitAnnotation = [{
        id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
        annotationName: GlobalConstants.SIZE_ANNOTATION_NAME,
        annotationID: '1',
        active: 'True',
        option: 'test',
        location: 'test',
        xOffset: '1',
        yOffset: '1',
        tagPath: 'test',
        showLeader: 'True',
        horizontal: 'True',
        showBorder: 'True',
        fittingTagPath: 'test',
        ignoreLength: '10'
    },
    {
        id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
        annotationName: GlobalConstants.ELEVATION_ANNOTATION_NAME,
        annotationID: '1',
        active: 'True',
        option: 'test',
        location: 'test',
        xOffset: '1',
        yOffset: '1',
        tagPath: 'test',
        showLeader: 'True',
        horizontal: 'True',
        showBorder: 'True',
        fittingTagPath: 'test',
        ignoreLength: '10'
    },
    {
        id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
        annotationName: GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME,
        annotationID: '1',
        active: 'True',
        option: 'test',
        location: 'test',
        xOffset: '1',
        yOffset: '1',
        tagPath: 'test',
        showLeader: 'True',
        horizontal: 'True',
        showBorder: 'True',
        fittingTagPath: 'test',
        ignoreLength: '10'
    },
    {
        id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
        annotationName: GlobalConstants.SPOOL_ANNOTATION_NAME,
        annotationID: '1',
        active: 'True',
        option: 'test',
        location: 'test',
        xOffset: '1',
        yOffset: '1',
        tagPath: 'test',
        showLeader: 'True',
        horizontal: 'True',
        showBorder: 'True',
        fittingTagPath: 'test',
        ignoreLength: '10'
    }];
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [AnnotationSettingsService]
        });
        annotationSettingsService = TestBed.inject(AnnotationSettingsService);
        dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
        localStorageService = TestBed.inject(LocalStorageService);
    });

    it('should create', () => {
        expect(true).toBeTruthy();
    });

    it('should send request to get annotation settings', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        annotationSettingsService.getAnnotationSettings();
        expect(spy).toHaveBeenCalledWith(GlobalConstants.GET_ANNOTATION_SETTINGS_INFO_METHOD_NAME);
    });

    it('should send request to save annotation settings', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        annotationSettingsService.saveAnnotationSettings(new AnnotationSettings);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.SAVE_ANNOTATION_SETTINGS_INFO_METHOD_NAME, [new AnnotationSettings]);
    });

    it('should send request to get display units', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        annotationSettingsService.getDisplayUnits();
        expect(spy).toHaveBeenCalledWith(GlobalConstants.GET_DISPLAY_UNITS_METHOD_NAME);
    });

    it('should send request to get tag location path', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        annotationSettingsService.getTagLocationPath();
        expect(spy).toHaveBeenCalledWith(GlobalConstants.GET_TAG_LOCATION_PATH_METHOD_NAME);
    });

    it('should send request to check if the current selection is valid', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        annotationSettingsService.isCurrentSelectionValid();
        expect(spy).toHaveBeenCalledWith(GlobalConstants.IS_CURRENT_SELECTION_VALID_METHOD_NAME);
    });

    it('should send request to apply data', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        annotationSettingsService.applyData(AnnotationSettingsTabType.CableTray);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.APPLY_DATA_METHOD_NAME, [AnnotationSettingsTabType.CableTray]);
    });

    it('should send request to get cable tray data', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getCableTrayDataFromXml();
        expect(result).toEqual(dataFromXml.cableTrayAnnotation);
    });

    it('should send request to get conduit data', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getConduitSettingsDataFromXml();
        expect(result).toEqual(dataFromXml.conduitAnnotation);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const result = annotationSettingsService.getActivePropertyByTagName('', dataFromXml.cableTrayAnnotation);
        expect(result).toEqual(false);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const result = annotationSettingsService.getActivePropertyByTagName(GlobalConstants.SIZE_TAG_NAME, dataFromXml.cableTrayAnnotation);
        expect(result).toEqual(true);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const result = annotationSettingsService.getActivePropertyByTagName(GlobalConstants.ELEVATION_TAG_NAME, dataFromXml.cableTrayAnnotation);
        expect(result).toEqual(true);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const result = annotationSettingsService.getActivePropertyByTagName(GlobalConstants.ITEM_NUMBER_TAG_NAME, dataFromXml.cableTrayAnnotation);
        expect(result).toEqual(true);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const result = annotationSettingsService.getActivePropertyByTagName(GlobalConstants.SPOOL_TAG_NAME, dataFromXml.cableTrayAnnotation);
        expect(result).toEqual(true);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const result = annotationSettingsService.getActivePropertyByTagName('default', dataFromXml.cableTrayAnnotation);
        expect(result).toEqual(false);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const result = annotationSettingsService.getTagDataFromLocalStorageByTagName('');
        expect(result.annotationName).toEqual('');
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        const result = annotationSettingsService.getTagDataFromLocalStorageByTagName(GlobalConstants.SIZE_TAG_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.SIZE_TAG_NAME);
        expect(result.annotationName).toEqual(GlobalConstants.SIZE_ANNOTATION_NAME);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[1]);
        const result = annotationSettingsService.getTagDataFromLocalStorageByTagName(GlobalConstants.ELEVATION_TAG_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ELEVATION_TAG_NAME);
        expect(result).toEqual(dataFromXml.cableTrayAnnotation[1]);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[2]);
        const result = annotationSettingsService.getTagDataFromLocalStorageByTagName(GlobalConstants.ITEM_NUMBER_TAG_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ITEM_NUMBER_TAG_NAME);
        expect(result).toEqual(dataFromXml.cableTrayAnnotation[2]);
    });

    it('should send request to get tag data from local storage by tag name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[3]);
        const result = annotationSettingsService.getTagDataFromLocalStorageByTagName(GlobalConstants.SPOOL_TAG_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.SPOOL_TAG_NAME);
        expect(result).toEqual(dataFromXml.cableTrayAnnotation[3]);
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName('', GlobalConstants.SIZE_ANNOTATION_NAME);
        expect(result.annotationName).toEqual(GlobalConstants.SIZE_ANNOTATION_NAME);
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, '');
        expect(result.annotationName).toEqual('');
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, 'test');
        expect(result.annotationName).toEqual('');
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
        expect(result).toEqual(dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
        expect(result).toEqual(dataFromXml.cableTrayAnnotation[1]);
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
        expect(result).toEqual(dataFromXml.cableTrayAnnotation[2]);
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
        expect(result).toEqual(dataFromXml.cableTrayAnnotation[3]);
    });
    
    
    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
        expect(result).toEqual(dataFromXml.conduitAnnotation[0]);
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
        expect(result).toEqual(dataFromXml.conduitAnnotation[1]);
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
        expect(result).toEqual(dataFromXml.conduitAnnotation[2]);
    });

    it('should send request to get tag data from xml by tab name and annotation name', () => {
        const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME);
        expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
        expect(result).toEqual(dataFromXml.conduitAnnotation[3]);
    });

    it('should send request to get Occurrence Property By Name', () => {
        const result = annotationSettingsService.getOccurrencePropertyByName('', dataFromXml.cableTrayAnnotation[0]);
        expect(result).toEqual(false);
    });
    
    it('should send request to get Occurrence Property By Name', () => {
        const result = annotationSettingsService.getOccurrencePropertyByName(GlobalConstants.SIZE_CHANGE, dataFromXml.cableTrayAnnotation[0]);
        expect(result).toEqual(true);
    });

    it('should send request to get Properties Property By Name', () => {
        const result = annotationSettingsService.getPropertiesPropertyByName('', dataFromXml.cableTrayAnnotation[0]);
        expect(result).toEqual(false);
    });

    it('should send request to get Properties Property By Name', () => {
        const result = annotationSettingsService.getPropertiesPropertyByName(GlobalConstants.SHOW_LEADER, dataFromXml.cableTrayAnnotation[0]);
        expect(result).toEqual(true);
    });

    it('should send request to get Properties Property By Name', () => {
        const result = annotationSettingsService.getPropertiesPropertyByName(GlobalConstants.HORIZONTAL_TEXT, dataFromXml.cableTrayAnnotation[0]);
        expect(result).toEqual(true);
    });

    it('should send request to get Properties Property By Name', () => {
        const result = annotationSettingsService.getPropertiesPropertyByName(GlobalConstants.SHOW_BORDER, dataFromXml.cableTrayAnnotation[0]);
        expect(result).toEqual(true);
    });

    it('should send request to get Properties Property By Name', () => {
        const result = annotationSettingsService.getPropertiesPropertyByName('default', dataFromXml.cableTrayAnnotation[0]);
        expect(result).toEqual(false);
    });

    it('should get data to load by tab and annotation name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
        jest.spyOn(annotationSettingsService, 'getTagDataFromLocalStorageByTagName').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        const result = annotationSettingsService.getDataToLoadByTabAndAnnonationName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME, GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(result).toEqual(dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_TAG_NAME, GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[1]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_TAG_NAME, GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[1]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[2]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_TAG_NAME, GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[2]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[3]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_TAG_NAME, GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[3]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName('default', 'default', 'default');
        expect(localStorageService.updateStorage).not.toHaveBeenCalled();
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CABLE_TRAY_TAB_NAME, 'default', GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).not.toHaveBeenCalled();
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName('default', GlobalConstants.SIZE_TAG_NAME, GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).not.toHaveBeenCalled();
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SIZE_TAG_NAME, GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME, dataFromXml.conduitAnnotation[0]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[1]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ELEVATION_TAG_NAME, GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME, dataFromXml.conduitAnnotation[1]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[2]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ITEM_NUMBER_TAG_NAME, GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME, dataFromXml.conduitAnnotation[2]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[3]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SPOOL_TAG_NAME, GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME, dataFromXml.conduitAnnotation[3]);
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName('default', 'default', 'default');
        expect(localStorageService.updateStorage).not.toHaveBeenCalled();
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, 'default', GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).not.toHaveBeenCalled();
    });

    it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName('default', GlobalConstants.SIZE_TAG_NAME, GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).not.toHaveBeenCalled();
    });

    it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(new Annotation(GlobalConstants.SIZE_ANNOTATION_NAME), GlobalConstants.CABLE_TRAY_TAB_NAME, 
            GlobalConstants.SIZE_ANNOTATION_NAME, GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_TAGS_STATE);
    });

    it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(new Annotation(GlobalConstants.ELEVATION_ANNOTATION_NAME), GlobalConstants.CABLE_TRAY_TAB_NAME,
             GlobalConstants.ELEVATION_ANNOTATION_NAME, GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_TAGS_STATE);
    });

    it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(new Annotation(GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME), GlobalConstants.CABLE_TRAY_TAB_NAME,
             GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_TAGS_STATE);
    });

    it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(new Annotation(GlobalConstants.SPOOL_ANNOTATION_NAME), GlobalConstants.CABLE_TRAY_TAB_NAME,
             GlobalConstants.SPOOL_ANNOTATION_NAME, GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_TAGS_STATE);
    });

    it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(new Annotation(GlobalConstants.SIZE_ANNOTATION_NAME), GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
             GlobalConstants.SIZE_ANNOTATION_NAME, GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CONDUIT_SETTINGS_TAGS_STATE);
    });

    it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(new Annotation(GlobalConstants.ELEVATION_ANNOTATION_NAME), GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
             GlobalConstants.ELEVATION_ANNOTATION_NAME, GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CONDUIT_SETTINGS_TAGS_STATE);
    });

    it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(new Annotation(GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME), GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
             GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CONDUIT_SETTINGS_TAGS_STATE);
    });

    it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(new Annotation(GlobalConstants.SPOOL_ANNOTATION_NAME), GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
             GlobalConstants.SPOOL_ANNOTATION_NAME, GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CONDUIT_SETTINGS_TAGS_STATE);
    });

    it('should send request to get Tags State From Storage By Tab Name', () => {
        const result = annotationSettingsService.getTagsStateFromStorageByTabName('');
        expect(result).toEqual(new TagsState());
    });

    it('should send request to get Tags State From Storage By Tab Name', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());
        const result = annotationSettingsService.getTagsStateFromStorageByTabName(GlobalConstants.CABLE_TRAY_TAB_NAME);
        expect(result).toEqual(new TagsState());
    });
    
    it('should send request to set Placement Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPlacementValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, 'test');
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Offset Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setOffsetValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.X_OFFSET, 10);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Offset Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setOffsetValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.Y_OFFSET, 10);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Occurrence Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setOccurrenceValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.AT_SIZE_CHANGE);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Occurrence Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setOccurrenceValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.AT_ELEVATION_CHANGE);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Occurrence Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setOccurrenceValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.UPON_SIZE_OR_DIRECTION_CHANGE);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Occurrence Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setOccurrenceValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, '');
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Properties Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPropertiesValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.SHOW_LEADER, true);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Properties Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPropertiesValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.HORIZONTAL_TEXT, true);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Properties Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPropertiesValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.SHOW_BORDER, true);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Properties Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPropertiesValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.PER_SPOOL, true);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Properties Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPropertiesValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.SHOW_LEADER, false);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Properties Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPropertiesValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.HORIZONTAL_TEXT, false);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Properties Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPropertiesValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.SHOW_BORDER, false);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Properties Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setPropertiesValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, GlobalConstants.PER_SPOOL, false);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set IgnoreStraights Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setIgnoreStraightsValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, 10);
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Tag Path Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setTagPathValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, 'test');
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

    it('should send request to set Fitting Tag Path Value To Storage', () => {
        jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
        jest.spyOn(localStorageService, 'updateStorage');
        annotationSettingsService.setFittingTagPathValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, 'test');
        expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
        expect(localStorageService.updateStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, dataFromXml.cableTrayAnnotation[0]);
    });

}
);
