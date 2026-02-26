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
  let data: Annotation[] = [
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SIZE_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ELEVATION_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.ITEM_NUMBER_ANNOTATION_NAME, '2022'),
    new Annotation(GlobalConstants.CABLE_TRAY_TAB_NAME, GlobalConstants.SPOOL_ANNOTATION_NAME, '2022')
 ];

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
    jest.clearAllMocks();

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
    // Arrange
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

    // Act
    manager.loadImageByTabAndState(tabName, tagsState, data);

    // Call the onload callback function
    onloadCallback();

    // Assert
    expect(manager).toBeTruthy();
    expect(manager).toBeDefined();
    expect(manager).not.toBeNull();
  });

  it('should correctly load image by tab and state', () => {
    // Arrange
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

    // Act
    manager.loadImageByTabAndState(tabName, tagsState, data);

    // Call the onload callback function
    onloadCallback();

    // Assert
    expect(manager).toBeTruthy();
    expect(manager).toBeDefined();
    expect(manager).not.toBeNull();
  });

  it('should correctly load image and labels to the canvas', () => {
    // Arrange
    const clearRectSpy = jest.spyOn(contextMock, 'clearRect');
    const drawImageSpy = jest.spyOn(contextMock, 'drawImage').mockImplementation(() => { });
    const imageMock = new Image();
    imageMock.src = 'assets/img/CableTraySpool.jpg';

    // Act
    onLoadImage(contextMock, canvasMock, imageMock, tabName, tagsState, data);

    // Assert
    expect(clearRectSpy).toHaveBeenCalled();
    expect(drawImageSpy).toHaveBeenCalled();
  });

  it('should correctly load image and labels to the canvas', () => {
    // Arrange
    tabName = GlobalConstants.CONDUIT_SETTINGS_TAB_NAME;
    const clearRectSpy = jest.spyOn(contextMock, 'clearRect');
    const drawImageSpy = jest.spyOn(contextMock, 'drawImage').mockImplementation(() => { });
    const imageMock = new Image();
    imageMock.src = 'assets/img/CableTraySpool.jpg';

    // Act
    onLoadImage(contextMock, canvasMock, imageMock, tabName, tagsState, data);

    // Assert
    expect(clearRectSpy).toHaveBeenCalled();
    expect(drawImageSpy).toHaveBeenCalled();
  });

  it('should correctly add text to the canvas', () => {
    // Arrange
    let tagLabel = new AnnotationSettingsTagTextLabel('label', 0, 0, 0);

    // Act
    addText(contextMock, tagLabel);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenCalledWith(tagLabel.xLocation, tagLabel.yLocation);
    expect(rotateSpy).toHaveBeenCalledWith(tagLabel.angle * Math.PI / 180);
    expect(contextMock?.font).toEqual('10px sans-serif');
    expect(contextMock?.fillStyle).toEqual('#000000');
    expect(fillTextSpy).toHaveBeenCalledWith(tagLabel.labelName, 0, 0);
    expect(restoreSpy).toHaveBeenCalled();
  });

  it('should load cable tray size labels to the canvas for null context', () => {
    // Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.ABOVE;

    // Act
    loadCableTrayLabels(null as unknown as CanvasRenderingContext2D, tagsState, [sizeData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load cable tray size labels to the canvas for null tag state', () => {
    // Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.ABOVE;

    // Act
    loadCableTrayLabels(contextMock, null as unknown as TagsState, [sizeData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load cable tray size labels to the canvas for empty data', () => {
    //  Arrange
    tagsState.sizeTag = true;

    // Act
    loadCableTrayLabels(contextMock, tagsState, []);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(4);
    expect(translateSpy).toHaveBeenCalledTimes(4);
    expect(rotateSpy).toHaveBeenCalledTimes(4);
    expect(fillTextSpy).toHaveBeenCalledTimes(4);
    expect(restoreSpy).toHaveBeenCalledTimes(4);

  });

  it('should load cable tray size labels to the canvas for size-change and above', () => {
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.ABOVE;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.CENTER;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.BELOW;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = 'invalid';

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load cable tray size labels to the canvas for direction and above', () => {
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.ABOVE;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.CENTER;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.BELOW;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = 'invalid';

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load cable tray size labels to the canvas for invalid occurrence', () => {
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = 'invalid';

    // Act
    loadCableTrayLabels(contextMock, tagsState, [sizeData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load cable tray elevation labels to the canvas for empty data', () => {
    // Arrange
    tagsState.elevationTag = true;

    // Act
    loadCableTrayLabels(contextMock, tagsState, []);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(2);
    expect(translateSpy).toHaveBeenCalledTimes(2);
    expect(rotateSpy).toHaveBeenCalledTimes(2);
    expect(fillTextSpy).toHaveBeenCalledTimes(2);
    expect(restoreSpy).toHaveBeenCalledTimes(2);

  });


  it('should load cable tray elevation labels to the canvas for elevation-change and above', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.ABOVE;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 218, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 218, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for elevation-change and center', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.CENTER;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 235, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 235, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for elevation-change and below', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.BELOW;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 250, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 250, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for direction and invalid placement', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = 'invalid';

    // Act
    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load cable tray elevation labels to the canvas for invalid occurrence', () => {
    //public
    tagsState.elevationTag = true;
    elevationData.option = 'invalid';

    // Act
    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load cable tray elevation labels to the canvas for direction and above', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.ABOVE;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 218, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 218, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for direction and center', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.CENTER;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 235, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 235, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray elevation labels to the canvas for direction and below', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.BELOW;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 250, 286);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 250, 228);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray item no labels to the canvas for empty data', () => {
    // Arrange
    tagsState.itemNumberTag = true;

    // Act
    loadCableTrayLabels(contextMock, tagsState, []);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(3);
    expect(translateSpy).toHaveBeenCalledTimes(3);
    expect(rotateSpy).toHaveBeenCalledTimes(3);
    expect(fillTextSpy).toHaveBeenCalledTimes(3);
    expect(restoreSpy).toHaveBeenCalledTimes(3);

  });

  it('should load cable tray item no labels to the canvas for above', () => {
    // Arrange
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.ABOVE;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [itemNoData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 220, 63);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 312, 22);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 512, 28);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray item no labels to the canvas for center', () => {
    // Arrange
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.CENTER;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [itemNoData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 235, 63);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 312, 38);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 512, 38);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray item no labels to the canvas for below', () => {
    //  Arrange
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.BELOW;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [itemNoData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 250, 63);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 312, 58);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 512, 53);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray item no labels to the canvas for invalid placement', () => {
    //  Arrange
    tagsState.itemNumberTag = true;
    itemNoData.location = 'invalid';

    // Act
    loadCableTrayLabels(contextMock, tagsState, [itemNoData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load cable tray spool no labels to the canvas for empty data', () => {
    // Arrange
    tagsState.spoolTag = true;

    // Act
    loadCableTrayLabels(contextMock, tagsState, []);

    //  
    expect(saveSpy).toHaveBeenCalledTimes(3);
    expect(translateSpy).toHaveBeenCalledTimes(3);
    expect(rotateSpy).toHaveBeenCalledTimes(3);
    expect(fillTextSpy).toHaveBeenCalledTimes(3);
    expect(restoreSpy).toHaveBeenCalledTimes(3);

  });


  it('should load cable tray spool no labels to the canvas for above', () => {
    //  Arrange
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.ABOVE;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [spoolData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 75, 307);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 215, 170);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 405, 20);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray spool no labels to the canvas for center', () => {
    //  Arrange
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.CENTER;

    // Act
    loadCableTrayLabels(contextMock, tagsState, [spoolData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 75, 325);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 233, 170);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 405, 39);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable tray spool no labels to the canvas for below', () => {
    // Arrange
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.BELOW;

    //  Act
    loadCableTrayLabels(contextMock, tagsState, [spoolData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 75, 343);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 252, 170);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 405, 59);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load cable spool no labels to the canvas for invalid placement', () => {
    // Arrange
    tagsState.spoolTag = true;
    spoolData.location = 'invalid';

    //  Act
    loadCableTrayLabels(contextMock, tagsState, [spoolData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load conduit settings size labels to the canvas for empty data', () => {
    // Arrange
    tagsState.sizeTag = true;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, []);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(4);
    expect(translateSpy).toHaveBeenCalledTimes(4);
    expect(rotateSpy).toHaveBeenCalledTimes(4);
    expect(fillTextSpy).toHaveBeenCalledTimes(4);
    expect(restoreSpy).toHaveBeenCalledTimes(4);

  });

  it('should load conduit settings size labels to the canvas for size-change and above', () => {
    // Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.ABOVE;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    // Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.CENTER;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    // Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = GlobalConstants.BELOW;
  
    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    // Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.SIZE_CHANGE;
    sizeData.location = 'invalid';

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load conduit settings size labels to the canvas for direction and above', () => {
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.ABOVE;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.CENTER;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    // Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = GlobalConstants.BELOW;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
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
    // Arrange
    tagsState.sizeTag = true;
    sizeData.option = GlobalConstants.DIRECTION;
    sizeData.location = 'invalid';

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load conduit settings size labels to the canvas for invalid occurrence', () => {
    //  Arrange
    tagsState.sizeTag = true;
    sizeData.option = 'invalid';

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [sizeData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });


  it('should load conduit settings elevation labels to the canvas for empty data', () => {
    // Arrange
    tagsState.elevationTag = true;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, []);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(2);
    expect(translateSpy).toHaveBeenCalledTimes(2);
    expect(rotateSpy).toHaveBeenCalledTimes(2);
    expect(fillTextSpy).toHaveBeenCalledTimes(2);
    expect(restoreSpy).toHaveBeenCalledTimes(2);

  });

  it('should load conduit settings elevation labels to the canvas for elevation-change and above', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.ABOVE;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 278, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 278, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for elevation-change and center', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.CENTER;

    //  Act
    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 291, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 291, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for elevation-change and below', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.ELEVATION_CHANGE;
    elevationData.location = GlobalConstants.BELOW;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 305, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 305, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for direction and invalid placement', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = 'invalid';

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load conduit settings elevation labels to the canvas for invalid occurrence', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = 'invalid';

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load conduit settings elevation labels to the canvas for direction and above', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.ABOVE;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 278, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 278, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for direction and center', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.CENTER;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 291, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 291, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings elevation labels to the canvas for direction and below', () => {
    // Arrange
    tagsState.elevationTag = true;
    elevationData.option = GlobalConstants.DIRECTION;
    elevationData.location = GlobalConstants.BELOW;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [elevationData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 305, 283);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 305, 204);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings item no labels to the canvas for empty data', () => {
    //  Arrange
    tagsState.itemNumberTag = true;

    // Act  
    loadConduitSettingsLabels(contextMock, tagsState, []);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(3);
    expect(translateSpy).toHaveBeenCalledTimes(3);
    expect(rotateSpy).toHaveBeenCalledTimes(3);
    expect(fillTextSpy).toHaveBeenCalledTimes(3);
    expect(restoreSpy).toHaveBeenCalledTimes(3);

  });

  it('should load conduit settings item no labels to the canvas for above', () => {
    // Arrange
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.ABOVE;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [itemNoData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 276, 70);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 350, 27);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 530, 29);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings item no labels to the canvas for center', () => {
    // Arrange
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.CENTER;

    //  Act
    loadConduitSettingsLabels(contextMock, tagsState, [itemNoData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 296, 70);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 350, 39);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 530, 39);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings item no labels to the canvas for below', () => {
    // Arrange
    tagsState.itemNumberTag = true;
    itemNoData.location = GlobalConstants.BELOW;

    //  Act
    loadConduitSettingsLabels(contextMock, tagsState, [itemNoData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 314, 70);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 350, 55);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 530, 53);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings item no labels to the canvas for invalid placement', () => {
    // Arrange
    tagsState.itemNumberTag = true;
    itemNoData.location = 'invalid';

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [itemNoData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

  it('should load conduit settings spool no labels to the canvas for empty data', () => {
    // Arrange
    tagsState.spoolTag = true;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, []);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(3);
    expect(translateSpy).toHaveBeenCalledTimes(3);
    expect(rotateSpy).toHaveBeenCalledTimes(3);
    expect(fillTextSpy).toHaveBeenCalledTimes(3);
    expect(restoreSpy).toHaveBeenCalledTimes(3);

  });

  it('should load conduit settings spool no labels to the canvas for above', () => {
    // Arrange
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.ABOVE;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [spoolData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 68, 332);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 278, 250);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 499, 31);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings spool no labels to the canvas for center', () => {
    // Arrange
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.CENTER;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [spoolData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 68, 347);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 291, 250);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 499, 40);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit settings spool no labels to the canvas for below', () => {
    // Arrange
    tagsState.spoolTag = true;
    spoolData.location = GlobalConstants.BELOW;

    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [spoolData]);

    // Assert
    expect(saveSpy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenNthCalledWith(1, 68, 360);
    expect(translateSpy).toHaveBeenNthCalledWith(2, 305, 250);
    expect(translateSpy).toHaveBeenNthCalledWith(3, 499, 53);
    expect(rotateSpy).toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalled();
    expect(restoreSpy).toHaveBeenCalled();

  });

  it('should load conduit spool no labels to the canvas for invalid placement', () => {
    // Arrange
    tagsState.spoolTag = true;
    spoolData.location = 'invalid';


    // Act
    loadConduitSettingsLabels(contextMock, tagsState, [spoolData]);

    // Assert
    expect(saveSpy).toHaveBeenCalledTimes(0);
    expect(translateSpy).toHaveBeenCalledTimes(0);
    expect(rotateSpy).toHaveBeenCalledTimes(0);
    expect(fillTextSpy).toHaveBeenCalledTimes(0);
    expect(restoreSpy).toHaveBeenCalledTimes(0);

  });

});