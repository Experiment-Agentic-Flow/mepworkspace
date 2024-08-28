/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { AnnotationSettingsService } from './annotation-settings.service';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  Annotation,
  AnnotationSettings,
  AnnotationSettingsTabType,
  TagsState,
} from '../../../../feature/src/lib/models/annotation-settings';
import { LocalStorageService } from '../local-storage/local-storage.service';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';

describe('SysqueBackendAnnotationSettingsService', () => {
  let annotationSettingsService: AnnotationSettingsService;
  let dotNetRequestMessageService: DotNetRequestMessageService;
  let localStorageService: LocalStorageService;
  const dataFromXml = new AnnotationSettings();
  dataFromXml.cableTrayAnnotation = [
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME, '2022'),
  ];

  dataFromXml.conduitAnnotation = [
    new Annotation(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CONDUIT_SETTINGS_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME, '2022'),
  ];
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AnnotationSettingsService],
    });
    annotationSettingsService = TestBed.inject(AnnotationSettingsService);
    dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
    localStorageService = TestBed.inject(LocalStorageService);
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });

  it('should send request to get annotation settings', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');

    // Act
    annotationSettingsService.getAnnotationSettings();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GET_ANNOTATION_SETTINGS_INFO_METHOD_NAME);
  });

  it('should send request to save annotation settings', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');

    // Act
    annotationSettingsService.saveAnnotationSettings(new AnnotationSettings());

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SAVE_ANNOTATION_SETTINGS_INFO_METHOD_NAME, [
      new AnnotationSettings(),
    ]);
  });

  it('should send request to get display units', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');

    // Act
    annotationSettingsService.getRevitInformation();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GET_REVIT_INFORMATION_METHOD_NAME);
  });

  it('should send request to get tag location path', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');

    // Act
    annotationSettingsService.getTagLocationPath();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.GET_TAG_LOCATION_PATH_METHOD_NAME);
  });

  it('should send request to check if the current selection is valid', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');

    // Act
    annotationSettingsService.isCurrentSelectionValid();

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.IS_CURRENT_SELECTION_VALID_METHOD_NAME);
  });

  it('should send request to apply data', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');

    // Act
    annotationSettingsService.applyData(AnnotationSettingsTabType.CableTray);

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.APPLY_DATA_METHOD_NAME, [AnnotationSettingsTabType.CableTray]);
  });

  it('should send request to get cable tray data', () => {
    // Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
    // Act
    const result = annotationSettingsService.getCableTrayDataFromXml();

    // Assert
    expect(result).toEqual(dataFromXml.cableTrayAnnotation);
  });

  it('should send request to get conduit data', () => {
    //  Arrange
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getConduitSettingsDataFromXml();

    // Assert
    expect(result).toEqual(dataFromXml.conduitAnnotation);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Act
    const result = annotationSettingsService.getActivePropertyByTagName('', dataFromXml.cableTrayAnnotation);
    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Act  
    const result = annotationSettingsService.getActivePropertyByTagName(
      GlobalConstants.SIZE_TAG_NAME,
      dataFromXml.cableTrayAnnotation
    );

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Act
    const result = annotationSettingsService.getActivePropertyByTagName(
      GlobalConstants.ELEVATION_TAG_NAME,
      dataFromXml.cableTrayAnnotation
    );

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Act
    const result = annotationSettingsService.getActivePropertyByTagName(
      GlobalConstants.ITEM_NUMBER_TAG_NAME,
      dataFromXml.cableTrayAnnotation
    );

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Act
    const result = annotationSettingsService.getActivePropertyByTagName(
      GlobalConstants.SPOOL_TAG_NAME,
      dataFromXml.cableTrayAnnotation
    );

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Act
    const result = annotationSettingsService.getActivePropertyByTagName('default', dataFromXml.cableTrayAnnotation);
    
    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Act
    const result = annotationSettingsService.getTagDataFromLocalStorageByTagName('');

    // Assert
    expect(result.annotationName).toEqual('');
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);

    // Act
    const result = annotationSettingsService.getTagDataFromLocalStorageByTagName(GlobalConstants.SIZE_TAG_NAME);

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SIZE_TAG_NAME);
    expect(result.annotationName).toEqual(GlobalConstants.SIZE_ANNOTATION_NAME);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[1]);

    // Act
    const result = annotationSettingsService.getTagDataFromLocalStorageByTagName(GlobalConstants.ELEVATION_TAG_NAME);
    
    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ELEVATION_TAG_NAME);
    expect(result).toEqual(dataFromXml.cableTrayAnnotation[1]);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[2]);

    // Act
    const result = annotationSettingsService.getTagDataFromLocalStorageByTagName(GlobalConstants.ITEM_NUMBER_TAG_NAME);

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ITEM_NUMBER_TAG_NAME);
    expect(result).toEqual(dataFromXml.cableTrayAnnotation[2]);
  });

  it('should send request to get tag data from local storage by tag name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[3]);

    // Act
    const result = annotationSettingsService.getTagDataFromLocalStorageByTagName(GlobalConstants.SPOOL_TAG_NAME);

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SPOOL_TAG_NAME);
    expect(result).toEqual(dataFromXml.cableTrayAnnotation[3]);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      '',
      GlobalConstants.SIZE_ANNOTATION_NAME
    );

    // Assert
    expect(result.annotationName).toEqual(GlobalConstants.SIZE_ANNOTATION_NAME);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      ''
    );

    // Assert
    expect(result.annotationName).toEqual('');
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      'test'
    );

    // Assert
    expect(result.annotationName).toEqual('');
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
    
    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.SIZE_ANNOTATION_NAME
    );

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
    expect(result).toEqual(dataFromXml.cableTrayAnnotation[0]);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.ELEVATION_ANNOTATION_NAME
    );

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
    expect(result).toEqual(dataFromXml.cableTrayAnnotation[1]);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME
    );

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
    expect(result).toEqual(dataFromXml.cableTrayAnnotation[2]);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.SPOOL_ANNOTATION_NAME
    );

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
    expect(result).toEqual(dataFromXml.cableTrayAnnotation[3]);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      GlobalConstants.SIZE_ANNOTATION_NAME
    );

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
    expect(result).toEqual(dataFromXml.conduitAnnotation[0]);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      GlobalConstants.ELEVATION_ANNOTATION_NAME
    );

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
    expect(result).toEqual(dataFromXml.conduitAnnotation[1]);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME
    );

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
    expect(result).toEqual(dataFromXml.conduitAnnotation[2]);
  });

  it('should send request to get tag data from xml by tab name and annotation name', () => {
    // Arrange
    const spy = jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);

    // Act
    const result = annotationSettingsService.getTagDataFromXmlByTabNameAndAnnotationName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      GlobalConstants.SPOOL_ANNOTATION_NAME
    );

    // Assert
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ANNOTATION_SETTINGS_DATA_FROM_XML_NAME);
    expect(result).toEqual(dataFromXml.conduitAnnotation[3]);
  });

  it('should send request to get Occurrence Property By Name', () => {
    // Act
    const result = annotationSettingsService.getOccurrencePropertyByName('', dataFromXml.cableTrayAnnotation[0]);
    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get Occurrence Property By Name', () => {
    // Act
    const result = annotationSettingsService.getOccurrencePropertyByName(
      GlobalConstants.SIZE_CHANGE,
      dataFromXml.cableTrayAnnotation[0]
    );

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get Properties Property By Name', () => {
    // Act
    const result = annotationSettingsService.getPropertiesPropertyByName('', dataFromXml.cableTrayAnnotation[0]);

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get Properties Property By Name', () => {
    // Act
    const result = annotationSettingsService.getPropertiesPropertyByName(
      GlobalConstants.SHOW_LEADER,
      dataFromXml.cableTrayAnnotation[0]
    );

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get Properties Property By Name', () => {
    // Act
    const result = annotationSettingsService.getPropertiesPropertyByName(
      GlobalConstants.HORIZONTAL_TEXT,
      dataFromXml.cableTrayAnnotation[0]
    );

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get Properties Property By Name', () => {
    // Act
    const result = annotationSettingsService.getPropertiesPropertyByName(
      GlobalConstants.SHOW_BORDER,
      dataFromXml.cableTrayAnnotation[0]
    );

    // Assert
    expect(result).toEqual(false);
  });

  it('should send request to get Properties Property By Name', () => {
    // Act
    const result = annotationSettingsService.getPropertiesPropertyByName('default', dataFromXml.cableTrayAnnotation[0]);

    // Assert
    expect(result).toEqual(false);
  });

  it('should get data to load by tab and annotation name', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml);
    jest
      .spyOn(annotationSettingsService, 'getTagDataFromLocalStorageByTagName')
      .mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
      
    // Act
    const result = annotationSettingsService.getDataToLoadByTabAndAnnonationName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.SIZE_ANNOTATION_NAME,
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME
    );

    // Assert
    expect(result).toEqual(dataFromXml.cableTrayAnnotation[0]);
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.SIZE_TAG_NAME,
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[1]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.ELEVATION_TAG_NAME,
      GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[1]
    );
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[2]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.ITEM_NUMBER_TAG_NAME,
      GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[2]
    );
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[3]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.SPOOL_TAG_NAME,
      GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SPOOL_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[3]
    );
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName('default', 'default', 'default');

    // Assert
    expect(localStorageService.updateStorage).not.toHaveBeenCalled();
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      'default',
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).not.toHaveBeenCalled();
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      'default',
      GlobalConstants.SIZE_TAG_NAME,
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).not.toHaveBeenCalled();
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      GlobalConstants.SIZE_TAG_NAME,
      GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME,
      dataFromXml.conduitAnnotation[0]
    );
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[1]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      GlobalConstants.ELEVATION_TAG_NAME,
      GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME,
      dataFromXml.conduitAnnotation[1]
    );
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[2]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      GlobalConstants.ITEM_NUMBER_TAG_NAME,
      GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME,
      dataFromXml.conduitAnnotation[2]
    );
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[3]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      GlobalConstants.SPOOL_TAG_NAME,
      GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME,
      dataFromXml.conduitAnnotation[3]
    );
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName('default', 'default', 'default');
  
    // Assert
    expect(localStorageService.updateStorage).not.toHaveBeenCalled();
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      GlobalConstants.CONDUIT_SETTINGS_TAB_NAME,
      'default',
      GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).not.toHaveBeenCalled();
  });

  it('should send request to set Active Value To Local Storage By TabName And TagName', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.conduitAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setActiveValueToLocalStorageByTabNameAndTagName(
      'default',
      GlobalConstants.SIZE_TAG_NAME,
      GlobalConstants.CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).not.toHaveBeenCalled();
  });

  it('should send request to set Default Selection To Storage By TabName And Annotation Name', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(GlobalConstants.REVIT_VERSION);
    let currentSelection = new Annotation(
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.SIZE_ANNOTATION_NAME,
      '2022'
    );
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setDefaultSelectionToStorageByTabNameAndAnnotationName(
      currentSelection,
      GlobalConstants.CABLE_TRAY_TAB_NAME,
      GlobalConstants.SIZE_ANNOTATION_NAME,
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME
    );

    // Assert
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      currentSelection
    );
  });

  it('should return empty string if tabName or annotationName is empty', () => {
    // Act & Assert
    expect(annotationSettingsService.getTagsStateFromStorageByTabNameAndAnnotationName('', 'someAnnotation')).toBe('');
    expect(annotationSettingsService.getTagsStateFromStorageByTabNameAndAnnotationName('someTab', '')).toBe('');
  });

  it('should return correct state for CABLE_TRAY_TAB_NAME and SIZE_ANNOTATION_NAME', () => {
    // Arrange
    const tagsState = { sizeTag: true };
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(tagsState);

    // Act & Assert
    expect(
      annotationSettingsService.getTagsStateFromStorageByTabNameAndAnnotationName(
        GlobalConstants.CABLE_TRAY_TAB_NAME,
        GlobalConstants.SIZE_ANNOTATION_NAME
      )
    ).toBe(GlobalConstants.TRUE);
  });

  it('should return correct state for CABLE_TRAY_TAB_NAME and ELEVATION_ANNOTATION_NAME', () => {
    // Arrange
    const tagsState = { elevationTag: false };
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(tagsState);

    // Act & Assert
    expect(
      annotationSettingsService.getTagsStateFromStorageByTabNameAndAnnotationName(
        GlobalConstants.CABLE_TRAY_TAB_NAME,
        GlobalConstants.ELEVATION_ANNOTATION_NAME
      )
    ).toBe(GlobalConstants.FALSE);
  });

  it('should return correct state for CONDUIT_SETTINGS_TAGS_STATE and ITEM_NUMBER_ANNOTATION_NAME', () => {
    // Arrange
    const tagsState = { itemNumberTag: true };
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(tagsState);

    // Act & Assert
    expect(
      annotationSettingsService.getTagsStateFromStorageByTabNameAndAnnotationName(
        GlobalConstants.CONDUIT_SETTINGS_TAGS_STATE,
        GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME
      )
    ).toBe(GlobalConstants.TRUE);
  });

  it('should return correct state for CONDUIT_SETTINGS_TAGS_STATE and SPOOL_ANNOTATION_NAME', () => {
    // Arrange
    const tagsState = { spoolTag: false };
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(tagsState);

    // Act & Assert
    expect(
      annotationSettingsService.getTagsStateFromStorageByTabNameAndAnnotationName(
        GlobalConstants.CONDUIT_SETTINGS_TAGS_STATE,
        GlobalConstants.SPOOL_ANNOTATION_NAME
      )
    ).toBe(GlobalConstants.FALSE);
  });

  it('should return empty string for unknown annotationName', () => {
    // Arrange
    const tagsState = {};
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(tagsState);

    // Act & Assert
    expect(
      annotationSettingsService.getTagsStateFromStorageByTabNameAndAnnotationName(
        GlobalConstants.CABLE_TRAY_TAB_NAME,
        'unknownAnnotation'
      )
    ).toBe('');
  });

  it('should send request to get Tags State From Storage By Tab Name', () => {
    // Act
    const result = annotationSettingsService.getTagsStateFromStorageByTabName('');

    // Assert
    expect(result).toEqual(new TagsState());
  });

  it('should send request to get Tags State From Storage By Tab Name', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(new TagsState());

    // Act
    const result = annotationSettingsService.getTagsStateFromStorageByTabName(GlobalConstants.CABLE_TRAY_TAB_NAME);

    // Assert
    expect(result).toEqual(new TagsState());
  });

  it('should send request to set Placement Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPlacementValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, 'test');

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Offset Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setOffsetValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.X_OFFSET,
      10
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Offset Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setOffsetValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.Y_OFFSET,
      10
    );

    //  Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Occurrence Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setOccurrenceValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.AT_SIZE_CHANGE
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Occurrence Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setOccurrenceValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.AT_ELEVATION_CHANGE
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Occurrence Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setOccurrenceValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.UPON_SIZE_OR_DIRECTION_CHANGE
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Occurrence Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setOccurrenceValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, '');

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Properties Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPropertiesValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.SHOW_LEADER,
      true
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Properties Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPropertiesValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.HORIZONTAL_TEXT,
      true
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Properties Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPropertiesValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.SHOW_BORDER,
      true
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Properties Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPropertiesValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.PER_SPOOL,
      true
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Properties Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPropertiesValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.SHOW_LEADER,
      false
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Properties Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPropertiesValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.HORIZONTAL_TEXT,
      false
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Properties Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPropertiesValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.SHOW_BORDER,
      false
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Properties Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setPropertiesValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      GlobalConstants.PER_SPOOL,
      false
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set IgnoreStraights Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setIgnoreStraightsValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, 10);

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Tag Path Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setTagPathValueToStorage(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME, 'test');

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });

  it('should send request to set Fitting Tag Path Value To Storage', () => {
    // Arrange
    jest.spyOn(localStorageService, 'getStorage').mockReturnValue(dataFromXml.cableTrayAnnotation[0]);
    jest.spyOn(localStorageService, 'updateStorage');

    // Act
    annotationSettingsService.setFittingTagPathValueToStorage(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      'test'
    );

    // Assert
    expect(localStorageService.getStorage).toHaveBeenCalledWith(GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME);
    expect(localStorageService.updateStorage).toHaveBeenCalledWith(
      GlobalConstants.CABLE_TRAY_SIZE_DATA_SELECTION_NAME,
      dataFromXml.cableTrayAnnotation[0]
    );
  });
});
