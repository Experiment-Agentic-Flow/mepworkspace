import { SharedDrawingsFeatureModule } from './shared-drawings-feature.module';
import { scopeLoader } from './transloco.scope';
//TODO: HON-19478
xdescribe('Shared drawing feature transloco scope', () => {
  beforeEach(() => {
    SharedDrawingsFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const drawingsKeys = [
      'deleteDrawing',
      'cannotDeleteMessage',
      'cannotDeleteHeader',
      'sureToDelete',
      'dragAndDrop',
      'browseFiles',
      'searchByDrawingName',
      'uploaded',
      'takeOffWithDrawings',
      'takeOffWithoutDrawings',
      'continue',
      'selectSystems',
      'nextTakeOff',
      'noScaleSet',
    ];
    const takeoffKeys = [
      'uploadNewDrawing',
      'drawingScaleMessage',
      'canBeginTakeoff',
      'manageDrawingList',
      'annotateOnDrawingMessage',
      'customDrawingNotification',
      'footer',
      'drawingPopup',
      'drawingScale',
    ];
    const footerKeys = ['unableToRotate', 'rotateLeft', 'rotateRight'];
    const drawingPopupKeys = [
      'uploadYourDrawings',
      'addDrawing',
      'drawingName',
      'drawingCode',
      'drawingNameRequired',
      'deleteDrawing',
      'noDrawing',
      'uniqueDrawingName',
      'removeDrawing',
      'removeInUseDrawing',
      'removeSavedDrawingFirstPart',
      'removeSavedDrawingSecondPart',
    ];
    const drawingScaleKeys = [
      'chooseAScale',
      'setScale',
      'or',
      'drawScale',
      'dimension',
      'noScale',
      'unitOfMeasurement',
      'isometricScaleName',
      'meters',
      'feet',
    ];
    const newDrawingListKeys = [
      'download',
      'name',
      'status',
      'scale',
      'uploaded',
      'uploadDrawing',
      'dateFormat',
      'search',
      'drawingNameRequired',
      'noScaleSelected',
      'uniqueNameValidation',
      'drawingStatus',
      'editDrawingStatusError',
      'selectContextMenu',
      'hasAnnotationsTitle',
      'deleteDrawing',
      'setScale',
      'cannotSetScaleMultipleDrawings',
    ];
    const graphicalTakeoffKeys = [
      'filterList',
      'footer',
      'drawingScale',
      'upload',
      'uploadYourDrawingsModalTitle',
      'isometricMultiPageWarningToast',
      'detachedWindowTooltip',
    ];
    const drawingScalesKeys = ['isometricScaleName', 'meters', 'feet'];

    it('should check translation strings for en-US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.drawings)).toEqual(drawingsKeys);
      expect(Object.keys(result.takeoff)).toEqual(takeoffKeys);
      expect(Object.keys(result.takeoff.footer)).toEqual(footerKeys);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(drawingPopupKeys);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(drawingScaleKeys);
      expect(Object.keys(result.newDrawingList)).toEqual(newDrawingListKeys);
      expect(Object.keys(result.graphicalTakeoff)).toEqual(graphicalTakeoffKeys);
    });
    it('should check translation strings for en-GB', async () => {
      const result = await scopeLoader['en-GB']();
      expect(Object.keys(result.drawings)).toEqual(drawingsKeys);
      expect(Object.keys(result.takeoff)).toEqual(takeoffKeys);
      expect(Object.keys(result.takeoff.footer)).toEqual(footerKeys);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(drawingPopupKeys);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(drawingScaleKeys);
      expect(Object.keys(result.newDrawingList)).toEqual(newDrawingListKeys);
      expect(Object.keys(result.graphicalTakeoff)).toEqual(graphicalTakeoffKeys);
    });
    it('should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(Object.keys(result.drawings)).toEqual(drawingsKeys);
      expect(Object.keys(result.takeoff)).toEqual(takeoffKeys);
      expect(Object.keys(result.takeoff.footer)).toEqual(footerKeys);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(drawingPopupKeys);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(drawingScaleKeys);
      expect(Object.keys(result.newDrawingList)).toEqual(newDrawingListKeys);
      expect(Object.keys(result.graphicalTakeoff)).toEqual(graphicalTakeoffKeys);
    });
    it('should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(Object.keys(result.drawings)).toEqual(drawingsKeys);
      expect(Object.keys(result.takeoff)).toEqual(takeoffKeys);
      expect(Object.keys(result.takeoff.footer)).toEqual(footerKeys);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(drawingPopupKeys);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(drawingScaleKeys);
      expect(Object.keys(result.newDrawingList)).toEqual(newDrawingListKeys);
      expect(Object.keys(result.graphicalTakeoff)).toEqual(graphicalTakeoffKeys);
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedDrawingsFeatureModule.overrideTranslations({
        'en-US': {
          takeoff: {
            uploadNewDrawing: 'No results found spec',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.takeoff.uploadNewDrawing).toEqual('No results found spec');
    });

    it('should not override value when UK translation called', async () => {
      SharedDrawingsFeatureModule.overrideTranslations({
        'en-US': {
          takeoff: {
            uploadNewDrawing: 'No results found spec',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.takeoff.uploadNewDrawing).not.toEqual('No results found spec');
    });
  });
});
