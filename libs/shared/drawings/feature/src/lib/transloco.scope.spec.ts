import { SharedDrawingsFeatureModule } from './shared-drawings-feature.module';
import { scopeLoader } from './transloco.scope';

describe('drawing feature transloco scope', () => {
  beforeEach(() => {
    SharedDrawingsFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.drawings)).toEqual(["dragAndDrop", "browseFiles", "searchByDrawingName", "uploaded"]);
      expect(Object.keys(result.takeoff)).toEqual(["uploadNewDrawing", "drawingScaleMessage", "canBeginTakeoff", "annotateOnDrawingMessage", "customDrawingNotification", "footer", "drawingPopup", "drawingScale"]);
      expect(Object.keys(result.takeoff.footer)).toEqual(["unableToRotate", "rotateLeft", "rotateRight"]);
      expect(Object.keys(result.takeoff.drawingPopup)).toEqual(["uploadYourDrawings", "addDrawing", "drawingName", "drawingCode", "drawingNameRequired", "deleteDrawing", "noDrawing"]);
      expect(Object.keys(result.takeoff.drawingScale)).toEqual(["chooseAScale", "setScale", "or", "drawScale", "dimension", "unitOfMeasurement"]);
    })
  })

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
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

    it('Should not override value when UK translation called', async () => {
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
