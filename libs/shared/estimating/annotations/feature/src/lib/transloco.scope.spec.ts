import { SharedAnnotationsFeatureModule } from './shared-annotations-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared annotations feature transloco scope', () => {
  beforeEach(() => {
    SharedAnnotationsFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const filters = [
      'annotationFilters',
      'users',
      'layers',
      'layerDefault',
      'annotationType',
      'nonTakeoff',
      'linked',
      'unlinked',
    ];
    const annotationDetails = [
      'annotationProperties',
      'style',
      'highlighter',
      'highlighterLine',
      'stickyNote',
      'arrow',
      'rectangleWorkspace',
      'polygonWorkspace',
      'dimensionLine',
      'pointGroup',
      'searchResults',
      'connectedLine',
      'connectedPolygon',
      'areaAnnotation',
      'rectangle',
      'circle',
      'user',
      'unknown',
      'totalLength',
      'totalCount',
      'of',
      'totalSegments',
      'area',
      'perimeter',
      'includeInCount',
      'text',
      'nameLabel',
      'namePlaceholder',
      'nameRequired',
      'scaleLabel',
      'pointText',
      'pointTextPlaceholder',
      'adderLabel',
      'elevationLabel',
      'multipleValues',
      'includeInLength',
      'linked',
      'unlinked',
      'stylePresetLabel',
    ];
    const sidebar = ['annotationDetails', 'apply', 'close', 'fill-label', 'outline-label', 'line-label'];
    const canvas = ['calibratedScaleName'];
    const drawings = [
      'deleteDrawing',
      'cannotDeleteMessage',
      'cannotDeleteHeader',
      'sureToDelete',
      'delete',
      'calibrate',
    ];
    const calibrate = ['title', 'titleWorkspace', 'message', 'labelUS', 'labelMetric', 'placeholder', 'setScale'];
    const workspaceProperties = [
      'createWorkspace',
      'cancelButton',
      'saveButton',
      'nameLabel',
      'namePlaceholder',
      'nameRequired',
      'scaleLabel',
      'doNotAskAgainThisSession',
    ];
    const deleteTakeoff = ['title', 'deleteButton', 'cancelButton', 'deleteMessage'];
    const quantityPopup = [
      'lengthMeasurement',
      'enterTotalLength',
      'quantity',
      'enterQuantity',
      'quantityRequired',
      'save',
      'cancel',
    ];
    const drawingCompare = [
      'title',
      'savedOverlays',
      'compareButton',
      'cancelButton',
      'exitButton',
      'manualAlignButton',
      'manualAlignAgainButton',
      'saveOverlay',
      'copyAllAnnotationsButton',
      'drawingCompareSelectionHint',
      'name',
      'scale',
      'uploaded',
      'noDrawings',
      'noScaleSet',
      'autoAlignSuccessToastMsg',
      'manualAlignSuccessToastMsg',
      'firstManualAlignToastMsg',
      'secondManualAlignToastMsg',
      'next',
      'old',
      'completeMsg',
      'failedMsg',
      'scaleChangeNotificationMsg',
      'errorNotification',
    ];

    it('should check translation strings for en-US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.filters)).toEqual(jasmine.objectContaining(filters));
      expect(Object.keys(result.annotationDetails)).toEqual(jasmine.objectContaining(annotationDetails));
      expect(Object.keys(result.sidebar)).toEqual(jasmine.objectContaining(sidebar));
      expect(Object.keys(result.canvas)).toEqual(jasmine.objectContaining(canvas));
      expect(Object.keys(result.drawings)).toEqual(jasmine.objectContaining(drawings));
      expect(Object.keys(result.drawings.calibrate)).toEqual(jasmine.objectContaining(calibrate));
      expect(Object.keys(result.workspaceProperties)).toEqual(jasmine.objectContaining(workspaceProperties));
      expect(Object.keys(result.deleteTakeoff)).toEqual(jasmine.objectContaining(deleteTakeoff));
      expect(Object.keys(result.quantityPopup)).toEqual(jasmine.objectContaining(quantityPopup));
      expect(Object.keys(result.drawingCompare)).toEqual(jasmine.objectContaining(drawingCompare));
    });
    it('should check translation strings for en-GB', async () => {
      const result = await scopeLoader['en-GB']();
      expect(Object.keys(result.filters)).toEqual(jasmine.objectContaining(filters));
      expect(Object.keys(result.annotationDetails)).toEqual(jasmine.objectContaining(annotationDetails));
      expect(Object.keys(result.sidebar)).toEqual(jasmine.objectContaining(sidebar));
      expect(Object.keys(result.canvas)).toEqual(jasmine.objectContaining(canvas));
      expect(Object.keys(result.drawings)).toEqual(jasmine.objectContaining(drawings));
      expect(Object.keys(result.drawings.calibrate)).toEqual(jasmine.objectContaining(calibrate));
      expect(Object.keys(result.workspaceProperties)).toEqual(jasmine.objectContaining(workspaceProperties));
      expect(Object.keys(result.deleteTakeoff)).toEqual(jasmine.objectContaining(deleteTakeoff));
      expect(Object.keys(result.quantityPopup)).toEqual(jasmine.objectContaining(quantityPopup));
      expect(Object.keys(result.drawingCompare)).toEqual(jasmine.objectContaining(drawingCompare));
    });
    it('should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(Object.keys(result.filters)).toEqual(jasmine.objectContaining(filters));
      expect(Object.keys(result.annotationDetails)).toEqual(jasmine.objectContaining(annotationDetails));
      expect(Object.keys(result.sidebar)).toEqual(jasmine.objectContaining(sidebar));
      expect(Object.keys(result.canvas)).toEqual(jasmine.objectContaining(canvas));
      expect(Object.keys(result.drawings)).toEqual(jasmine.objectContaining(drawings));
      expect(Object.keys(result.drawings.calibrate)).toEqual(jasmine.objectContaining(calibrate));
      expect(Object.keys(result.workspaceProperties)).toEqual(jasmine.objectContaining(workspaceProperties));
      expect(Object.keys(result.deleteTakeoff)).toEqual(jasmine.objectContaining(deleteTakeoff));
      expect(Object.keys(result.quantityPopup)).toEqual(jasmine.objectContaining(quantityPopup));
      expect(Object.keys(result.drawingCompare)).toEqual(jasmine.objectContaining(drawingCompare));
    });
    it('should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(Object.keys(result.filters)).toEqual(jasmine.objectContaining(filters));
      expect(Object.keys(result.annotationDetails)).toEqual(jasmine.objectContaining(annotationDetails));
      expect(Object.keys(result.sidebar)).toEqual(jasmine.objectContaining(sidebar));
      expect(Object.keys(result.canvas)).toEqual(jasmine.objectContaining(canvas));
      expect(Object.keys(result.drawings)).toEqual(jasmine.objectContaining(drawings));
      expect(Object.keys(result.drawings.calibrate)).toEqual(jasmine.objectContaining(calibrate));
      expect(Object.keys(result.workspaceProperties)).toEqual(jasmine.objectContaining(workspaceProperties));
      expect(Object.keys(result.deleteTakeoff)).toEqual(jasmine.objectContaining(deleteTakeoff));
      expect(Object.keys(result.quantityPopup)).toEqual(jasmine.objectContaining(quantityPopup));
      expect(Object.keys(result.drawingCompare)).toEqual(jasmine.objectContaining(drawingCompare));
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedAnnotationsFeatureModule.overrideTranslations({
        'en-US': {
          filters: {
            users: 'USERS_TEST',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.filters.users).toEqual('USERS_TEST');
    });

    it('should not override value when UK translation called', async () => {
      SharedAnnotationsFeatureModule.overrideTranslations({
        'en-US': {
          filters: {
            users: 'NO USERS',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.filters.users).not.toEqual('NO USERS');
    });
  });
});
