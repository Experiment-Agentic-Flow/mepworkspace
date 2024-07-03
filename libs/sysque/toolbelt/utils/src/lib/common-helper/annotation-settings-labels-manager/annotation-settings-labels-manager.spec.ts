/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Annotation, AnnotationSettingsTagTextLabel, TagsState } from '../../../../../feature/src/lib/models/annotation-settings';
import { GlobalConstants } from '../../../../../feature/src/lib/constants/global-constants';
import { AnnotationSettingsLabelsManager, addText, loadCableTrayLabels, loadConduitSettingsLabels, onLoadImage } from './annotation-settings-labels-manager';

describe('AnnotationSettingsLabelsManager', () => {
  let manager: AnnotationSettingsLabelsManager;
  let tabName: string = GlobalConstants.CABLE_TRAY_TAB_NAME;
  let tagsState: TagsState;
  let data: Annotation[] = [{
    id: 'befba0ec-2ea8-cea5-60ae-18602e3f2127',
    annotationName: GlobalConstants.SIZE_ANNOTATION_NAME,
    annotationID: '0',
    active: 'True',
    option: 'Size Change',
    location: 'test',
    xOffset: '0',
    yOffset: '0',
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
    annotationID: '0',
    active: 'True',
    option: 'test',
    location: 'test',
    xOffset: '0',
    yOffset: '0',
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
    annotationID: '0',
    active: 'True',
    option: 'test',
    location: 'test',
    xOffset: '0',
    yOffset: '0',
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
    annotationID: '0',
    active: 'True',
    option: 'test',
    location: 'test',
    xOffset: '0',
    yOffset: '0',
    tagPath: 'test',
    showLeader: 'True',
    horizontal: 'True',
    showBorder: 'True',
    fittingTagPath: 'test',
    ignoreLength: '10'
  }];

  const sizeData = data.find(d => d.annotationName === GlobalConstants.SIZE_ANNOTATION_NAME) as Annotation;
  const elevationData = data.find(d => d.annotationName === GlobalConstants.ELEVATION_ANNOTATION_NAME) as Annotation;
  const itemNoData = data.find(d => d.annotationName === GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME) as Annotation;
  const spoolData = data.find(d => d.annotationName === GlobalConstants.SPOOL_ANNOTATION_NAME) as Annotation;

  let canvasMock: HTMLCanvasElement;
  let contextMock: CanvasRenderingContext2D;
  let saveSpy: jest.SpyInstance;
  let translateSpy: jest.SpyInstance;
  let rotateSpy: jest.SpyInstance;
  let fillTextSpy: jest.SpyInstance;
  let restoreSpy: jest.SpyInstance;

  beforeEach(() => {
    manager = new AnnotationSettingsLabelsManager();
    tagsState = new TagsState();
    canvasMock = document.createElement('canvas') as HTMLCanvasElement;
    contextMock = canvasMock.getContext('2d') as CanvasRenderingContext2D;
    saveSpy = jest.spyOn(contextMock, 'save');
    translateSpy = jest.spyOn(contextMock, 'translate');
    rotateSpy = jest.spyOn(contextMock, 'rotate');
    fillTextSpy = jest.spyOn(contextMock, 'fillText');
    restoreSpy = jest.spyOn(contextMock, 'restore');
  });

  it('should create', () => {
    expect(manager).toBeTruthy();
  });

  it('should correctly load image by tab and state', () => {
    tagsState.sizeTag = true;
    const canvasMock = document.createElement('canvas') as HTMLCanvasElement;
    const contextMock = canvasMock.getContext('2d') as CanvasRenderingContext2D;
    jest.spyOn(document, 'getElementById').mockReturnValue(canvasMock);
    jest.spyOn(canvasMock, 'getContext').mockReturnValue(contextMock);

    // Mock image and onload function
    const imageMock = new Image();
    const onloadCallback = jest.fn();
    jest.spyOn(imageMock, 'onload', 'set').mockImplementation((callback) => {
      onloadCallback.mockReturnValue(callback);
    });

    manager.loadImageByTabAndState(tabName, tagsState, data);

    // Call the onload callback function
    onloadCallback();

    expect(manager).toBeTruthy();
    expect(manager).toBeDefined();
    expect(manager).not.toBeNull();
  });

  it('should correctly load image by tab and state', () => {
    tagsState.spoolTag = true;
    const canvasMock = document.createElement('canvas') as HTMLCanvasElement;
    const contextMock = canvasMock.getContext('2d') as CanvasRenderingContext2D;
    jest.spyOn(document, 'getElementById').mockReturnValue(canvasMock);
    jest.spyOn(canvasMock, 'getContext').mockReturnValue(contextMock);

    // Mock image and onload function
    const imageMock = new Image();
    const onloadCallback = jest.fn();
    jest.spyOn(imageMock, 'onload', 'set').mockImplementation((callback) => {
      onloadCallback.mockReturnValue(callback);
    });

    manager.loadImageByTabAndState(tabName, tagsState, data);

    // Call the onload callback function
    onloadCallback();

    expect(manager).toBeTruthy();
    expect(manager).toBeDefined();
    expect(manager).not.toBeNull();
  });

  it('should correctly load image and labels to the canvas', () => {
    const clearRectSpy = jest.spyOn(contextMock, 'clearRect');
    const drawImageSpy = jest.spyOn(contextMock, 'drawImage').mockImplementation(() => { });
    const imageMock = new Image();
    imageMock.src = 'assets/img/CableTraySpool.jpg';

    onLoadImage(contextMock, canvasMock, imageMock, tabName, tagsState, data);

    expect(clearRectSpy).toHaveBeenCalled();
    expect(drawImageSpy).toHaveBeenCalled();
  });

  it('should correctly load image and labels to the canvas', () => {
    tabName = GlobalConstants.CONDUIT_SETTINGS_TAB_NAME;
    const clearRectSpy = jest.spyOn(contextMock, 'clearRect');
    const drawImageSpy = jest.spyOn(contextMock, 'drawImage').mockImplementation(() => { });
    const imageMock = new Image();
    imageMock.src = 'assets/img/CableTraySpool.jpg';

    onLoadImage(contextMock, canvasMock, imageMock, tabName, tagsState, data);

    expect(clearRectSpy).toHaveBeenCalled();
    expect(drawImageSpy).toHaveBeenCalled();
  });

  it('should correctly add text to the canvas', () => {
    //asserts
    let tagLabel = new AnnotationSettingsTagTextLabel('label', 0, 0, 0);

    addText(contextMock, tagLabel);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenCalledWith(tagLabel.xLocation, tagLabel.yLocation);
    expect(rotateSpy).toHaveBeenCalledWith(tagLabel.angle * Math.PI / 180);
    expect(contextMock?.font).toEqual('10px sans-serif');
    expect(contextMock?.fillStyle).toEqual('#000000');
    expect(fillTextSpy).toHaveBeenCalledWith(tagLabel.labelName, 0, 0);
    expect(restoreSpy).toHaveBeenCalled();
  });

  it('should load cable tray size labels to the canvas for null context', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.ABOVE;

    loadCableTrayLabels(null as unknown as CanvasRenderingContext2D, tagsState, [sizeData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load cable tray size labels to the canvas for null tag state', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.ABOVE;

    loadCableTrayLabels(contextMock, null as unknown as TagsState, [sizeData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load cable tray size labels to the canvas for empty data', () => {
    //asserts
    tagsState.sizeTag = true;

    loadCableTrayLabels(contextMock, tagsState, []);

    expect(saveSpy).toBeCalledTimes(4);
    expect(translateSpy).toBeCalledTimes(4);
    expect(rotateSpy).toBeCalledTimes(4);
    expect(fillTextSpy).toBeCalledTimes(4);
    expect(restoreSpy).toBeCalledTimes(4);

  });

  it('should load cable tray size labels to the canvas for size-change and above', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.ABOVE;

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 374, 20);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 432, 24);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 1000, 1000);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 1000, 1000);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray size labels to the canvas for size-change and center', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.CENTER;

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 374, 40);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 432, 40);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 1000, 1000);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 1000, 1000);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray size labels to the canvas for size-change and below', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.BELOW;

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 374, 58);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 432, 54);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 1000, 1000);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 1000, 1000);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray size labels to the canvas for size-change and invalid placement', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = 'invalid';

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load cable tray size labels to the canvas for direction and above', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.ABOVE;

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 136, 308);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 216, 240);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 374, 20);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 432, 24);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray size labels to the canvas for direction and center', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.CENTER;

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 136, 325);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 234, 240);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 374, 40);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 432, 40);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray size labels to the canvas for direction and below', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.BELOW;

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 136, 345);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 248, 240);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 374, 58);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 432, 54);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray size labels to the canvas for direction and invalid placement', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = 'invalid';

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load cable tray size labels to the canvas for invalid occurrence', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = 'invalid';

    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load cable tray elevation labels to the canvas for empty data', () => {
    //asserts
    tagsState.elevationTag = true;

    loadCableTrayLabels(contextMock, tagsState, []);

    expect(saveSpy).toBeCalledTimes(2);
    expect(translateSpy).toBeCalledTimes(2);
    expect(rotateSpy).toBeCalledTimes(2);
    expect(fillTextSpy).toBeCalledTimes(2);
    expect(restoreSpy).toBeCalledTimes(2);

  });


  it('should load cable tray elevation labels to the canvas for elevation-change and above', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.ABOVE;

    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 218, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 218, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for elevation-change and center', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.CENTER;

    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 235, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 235, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for elevation-change and below', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.BELOW;

    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 250, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 250, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for direction and invalid placement', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = 'invalid';

    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load cable tray elevation labels to the canvas for invalid occurrence', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = 'invalid';

    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load cable tray elevation labels to the canvas for direction and above', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.ABOVE;

    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 218, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 218, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for direction and center', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.CENTER;

    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 235, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 235, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for direction and below', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.BELOW;

    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 250, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 250, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray item no labels to the canvas for empty data', () => {
    //asserts
    tagsState.itemNumberTag = true;

    loadCableTrayLabels(contextMock, tagsState, []);

    expect(saveSpy).toBeCalledTimes(3);
    expect(translateSpy).toBeCalledTimes(3);
    expect(rotateSpy).toBeCalledTimes(3);
    expect(fillTextSpy).toBeCalledTimes(3);
    expect(restoreSpy).toBeCalledTimes(3);

  });

  it('should load cable tray item no labels to the canvas for above', () => {
    //asserts
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.ABOVE;

    loadCableTrayLabels(contextMock, tagsState, [itemNoData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 220, 63);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 312, 22);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 512, 28);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray item no labels to the canvas for center', () => {
    //asserts
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.CENTER;

    loadCableTrayLabels(contextMock, tagsState, [itemNoData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 235, 63);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 312, 38);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 512, 38);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray item no labels to the canvas for below', () => {
    //asserts
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.BELOW;

    loadCableTrayLabels(contextMock, tagsState, [itemNoData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 250, 63);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 312, 58);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 512, 53);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray item no labels to the canvas for invalid placement', () => {
    //asserts
    tagsState.itemNumberTag = true;
    itemNoData.location = 'invalid';

    loadCableTrayLabels(contextMock, tagsState, [itemNoData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load cable tray spool no labels to the canvas for empty data', () => {
    //asserts
    tagsState.spoolTag = true;

    loadCableTrayLabels(contextMock, tagsState, []);

    expect(saveSpy).toBeCalledTimes(3);
    expect(translateSpy).toBeCalledTimes(3);
    expect(rotateSpy).toBeCalledTimes(3);
    expect(fillTextSpy).toBeCalledTimes(3);
    expect(restoreSpy).toBeCalledTimes(3);

  });


  it('should load cable tray spool no labels to the canvas for above', () => {
    //asserts
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.ABOVE;

    loadCableTrayLabels(contextMock, tagsState, [spoolData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 75, 307);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 215, 170);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 405, 20);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray spool no labels to the canvas for center', () => {
    //asserts
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.CENTER;

    loadCableTrayLabels(contextMock, tagsState, [spoolData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 75, 325);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 233, 170);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 405, 39);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray spool no labels to the canvas for below', () => {
    //asserts
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.BELOW;

    loadCableTrayLabels(contextMock, tagsState, [spoolData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 75, 343);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 252, 170);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 405, 59);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable spool no labels to the canvas for invalid placement', () => {
    //asserts
    tagsState.spoolTag = true;
    spoolData.location = 'invalid';

    loadCableTrayLabels(contextMock, tagsState, [spoolData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load conduit settings size labels to the canvas for empty data', () => {
    //asserts
    tagsState.sizeTag = true;

    loadConduitSettingsLabels(contextMock, tagsState, []);

    expect(saveSpy).toBeCalledTimes(4);
    expect(translateSpy).toBeCalledTimes(4);
    expect(rotateSpy).toBeCalledTimes(4);
    expect(fillTextSpy).toBeCalledTimes(4);
    expect(restoreSpy).toBeCalledTimes(4);

  });

  it('should load conduit settings size labels to the canvas for size-change and above', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.ABOVE;

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 391, 27);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 480, 30);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 1000, 1000);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 1000, 1000);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings size labels to the canvas for size-change and center', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.CENTER;

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 391, 40);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 480, 40);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 1000, 1000);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 1000, 1000);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings size labels to the canvas for size-change and below', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.BELOW;

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 391, 55);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 480, 53);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 1000, 1000);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 1000, 1000);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings size labels to the canvas for size-change and invalid placement', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = 'invalid';

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load conduit settings size labels to the canvas for direction and above', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.ABOVE;

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 117, 333);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 277, 285);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 342, 27);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 557, 30);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings size labels to the canvas for direction and center', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.CENTER;

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 117, 347);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 292, 285);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 342, 40);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 557, 40);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings size labels to the canvas for direction and below', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.BELOW;

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 117, 360);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 305, 285);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 342, 55);
    expect(translateSpy).toHaveBeenNthCalledWith(4, 557, 53);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings size labels to the canvas for direction and invalid placement', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = 'invalid';

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load conduit settings size labels to the canvas for invalid occurrence', () => {
    //asserts
    tagsState.sizeTag = true;
    sizeData.option = 'invalid';

    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });


  it('should load conduit settings elevation labels to the canvas for empty data', () => {
    //asserts
    tagsState.elevationTag = true;

    loadConduitSettingsLabels(contextMock, tagsState, []);

    expect(saveSpy).toBeCalledTimes(2);
    expect(translateSpy).toBeCalledTimes(2);
    expect(rotateSpy).toBeCalledTimes(2);
    expect(fillTextSpy).toBeCalledTimes(2);
    expect(restoreSpy).toBeCalledTimes(2);

  });

  it('should load conduit settings elevation labels to the canvas for elevation-change and above', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.ABOVE;

    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 278, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 278, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for elevation-change and center', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.CENTER;

    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 291, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 291, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for elevation-change and below', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.BELOW;

    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 305, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 305, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for direction and invalid placement', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = 'invalid';

    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load conduit settings elevation labels to the canvas for invalid occurrence', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = 'invalid';

    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load conduit settings elevation labels to the canvas for direction and above', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.ABOVE;

    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 278, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 278, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for direction and center', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.CENTER;

    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 291, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 291, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for direction and below', () => {
    //asserts
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.BELOW;

    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 305, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 305, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings item no labels to the canvas for empty data', () => {
    //asserts
    tagsState.itemNumberTag = true;

    loadConduitSettingsLabels(contextMock, tagsState, []);

    expect(saveSpy).toBeCalledTimes(3);
    expect(translateSpy).toBeCalledTimes(3);
    expect(rotateSpy).toBeCalledTimes(3);
    expect(fillTextSpy).toBeCalledTimes(3);
    expect(restoreSpy).toBeCalledTimes(3);

  });

  it('should load conduit settings item no labels to the canvas for above', () => {
    //asserts
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.ABOVE;

    loadConduitSettingsLabels(contextMock, tagsState, [itemNoData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 276, 70);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 350, 27);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 530, 29);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings item no labels to the canvas for center', () => {
    //asserts
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.CENTER;

    loadConduitSettingsLabels(contextMock, tagsState, [itemNoData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 296, 70);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 350, 39);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 530, 39);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings item no labels to the canvas for below', () => {
    //asserts
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.BELOW;

    loadConduitSettingsLabels(contextMock, tagsState, [itemNoData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 314, 70);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 350, 55);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 530, 53);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings item no labels to the canvas for invalid placement', () => {
    //asserts
    tagsState.itemNumberTag = true;
    itemNoData.location = 'invalid';

    loadConduitSettingsLabels(contextMock, tagsState, [itemNoData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

  it('should load conduit settings spool no labels to the canvas for empty data', () => {
    //asserts
    tagsState.spoolTag = true;

    loadConduitSettingsLabels(contextMock, tagsState, []);

    expect(saveSpy).toBeCalledTimes(3);
    expect(translateSpy).toBeCalledTimes(3);
    expect(rotateSpy).toBeCalledTimes(3);
    expect(fillTextSpy).toBeCalledTimes(3);
    expect(restoreSpy).toBeCalledTimes(3);

  });

  it('should load conduit settings spool no labels to the canvas for above', () => {
    //asserts
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.ABOVE;

    loadConduitSettingsLabels(contextMock, tagsState, [spoolData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 68, 332);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 278, 250);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 499, 31);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings spool no labels to the canvas for center', () => {
    //asserts
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.CENTER;

    loadConduitSettingsLabels(contextMock, tagsState, [spoolData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 68, 347);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 291, 250);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 499, 40);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings spool no labels to the canvas for below', () => {
    //asserts
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.BELOW;

    loadConduitSettingsLabels(contextMock, tagsState, [spoolData]);

    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 68, 360);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 305, 250);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 499, 53);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit spool no labels to the canvas for invalid placement', () => {
    //asserts
    tagsState.spoolTag = true;
    spoolData.location = 'invalid';

    loadConduitSettingsLabels(contextMock, tagsState, [spoolData]);

    expect(saveSpy).toBeCalledTimes(0);
    expect(translateSpy).toBeCalledTimes(0);
    expect(rotateSpy).toBeCalledTimes(0);
    expect(fillTextSpy).toBeCalledTimes(0);
    expect(restoreSpy).toBeCalledTimes(0);

  });

});