import { SharedDrawingsFeatureModule } from './shared-drawings-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared drawing feature transloco scope', () => {
  beforeEach(() => {
    SharedDrawingsFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    it('should check translation strings for en-US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.drawings)).toEqual(["dragAndDrop", "browseFiles", "searchByDrawingName", "uploaded"]);
      expect(Object.keys(result.takeoff)).toEqual(["uploadNewDrawing", "drawingScaleMessage", "canBeginTakeoff", "annotateOnDrawingMessage", "customDrawingNotification", "footer", "drawingPopup", "drawingScale"]);
      expect(Object.keys(result.takeoff.footer)).toEqual(["unableToRotate", "rotateLeft", "rotateRight"]);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(["uploadYourDrawings", "addDrawing", "drawingName", "drawingCode", "drawingNameRequired", "deleteDrawing", "noDrawing"]);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(["chooseAScale", "setScale", "or", "drawScale", "dimension", "unitOfMeasurement"]);
    })
    it('should check translation strings for en-GB', async () => {
      const result = await scopeLoader['en-GB']();
      expect(Object.keys(result.drawings)).toEqual(["dragAndDrop", "browseFiles", "searchByDrawingName", "uploaded"]);
      expect(Object.keys(result.takeoff)).toEqual(["uploadNewDrawing", "drawingScaleMessage", "canBeginTakeoff", "annotateOnDrawingMessage", "customDrawingNotification", "footer", "drawingPopup", "drawingScale"]);
      expect(Object.keys(result.takeoff.footer)).toEqual(["unableToRotate", "rotateLeft", "rotateRight"]);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(["uploadYourDrawings", "addDrawing", "drawingName", "drawingCode", "drawingNameRequired", "deleteDrawing", "noDrawing"]);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(["chooseAScale", "setScale", "or", "drawScale", "dimension", "unitOfMeasurement"]);
    })
    it('should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(Object.keys(result.drawings)).toEqual(["dragAndDrop", "browseFiles", "searchByDrawingName", "uploaded"]);
      expect(Object.keys(result.takeoff)).toEqual(["uploadNewDrawing", "drawingScaleMessage", "canBeginTakeoff", "annotateOnDrawingMessage", "customDrawingNotification", "footer", "drawingPopup", "drawingScale"]);
      expect(Object.keys(result.takeoff.footer)).toEqual(["unableToRotate", "rotateLeft", "rotateRight"]);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(["uploadYourDrawings", "addDrawing", "drawingName", "drawingCode", "drawingNameRequired", "deleteDrawing", "noDrawing"]);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(["chooseAScale", "setScale", "or", "drawScale", "dimension", "unitOfMeasurement"]);
    })
    it('should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(Object.keys(result.drawings)).toEqual(["dragAndDrop", "browseFiles", "searchByDrawingName", "uploaded"]);
      expect(Object.keys(result.takeoff)).toEqual(["uploadNewDrawing", "drawingScaleMessage", "canBeginTakeoff", "annotateOnDrawingMessage", "customDrawingNotification", "footer", "drawingPopup", "drawingScale"]);
      expect(Object.keys(result.takeoff.footer)).toEqual(["unableToRotate", "rotateLeft", "rotateRight"]);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(["uploadYourDrawings", "addDrawing", "drawingName", "drawingCode", "drawingNameRequired", "deleteDrawing", "noDrawing"]);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(["chooseAScale", "setScale", "or", "drawScale", "dimension", "unitOfMeasurement"]);
    })
  })

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedDrawingsFeatureModule.overrideTranslations({
        'en-US': {
          takeoff: {
            uploadNewDrawing: 'No results found spec'
          }
        }
      });

      const result = await scopeLoader['en-US']();
      console.log(result);
      expect(result.takeoff.uploadNewDrawing).toEqual('No results found spec');
    });

    it('should not override value when UK translation called', async () => {
      SharedDrawingsFeatureModule.overrideTranslations({
        'en-US': {
          takeoff: {
            uploadNewDrawing: 'No results found spec'
          }
        }
      });
      const result = await scopeLoader['en-GB']();
      expect(result.takeoff.uploadNewDrawing).not.toEqual('No results found spec');
    });
  })
});
