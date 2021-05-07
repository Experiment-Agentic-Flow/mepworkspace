import { SharedDrawingsFeatureModule } from './shared-drawings-feature.module';
import { scopeLoader } from './transloco.scope';

describe('drawing feature transloco scope', () => {
  beforeEach(() => {
    SharedDrawingsFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(jasmine.objectContaining({
        "drawings": {
          "dragAndDrop": "Drag and drop your files here OR",
          "browseFiles": "Browse files",
          "searchByDrawingName": "Search by drawing name",
          "uploaded": "Uploaded"
        },
        "takeoff": {
          "uploadNewDrawing": "Upload new drawing",
          "drawingScaleMessage": "You must set your drawing scale before you ",
          "canBeginTakeoff": "can begin takeoff",
          "annotateOnDrawingMessage": "You may annotate on the drawing anytime, without needing to set your scale.",
          "customDrawingNotification": "Click to draw a distance on the drawing. Enter the dimension of the known length.",
          "footer": {
            "unableToRotate": "Unable to rotate drawing because there are annotations or takeoffs",
            "rotateLeft": "Rotate Left",
            "rotateRight": "Rotate Right"
          },
          "drawingPopup": {
            "uploadYourDrawings": "Upload your drawings",
            "addDrawing": "Add a Drawing",
            "drawingName": "Drawing Name",
            "drawingCode": "Code",
            "drawingNameRequired": "Drawing Name is required",
            "deleteDrawing": "Delete Drawing",
            "noDrawing": "No Drawings"
          },
          "drawingScale": {
            "chooseAScale": "Choose a Scale",
            "setScale": "Set Scale",
            "or": "- OR -",
            "drawScale": "Draw Scale",
            "dimension": "Dimension",
            "unitOfMeasurement": "Unit of Measurement"
          }
        }
      }));
    })

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(jasmine.objectContaining({
        "drawings": {
          "dragAndDrop": "Drag and drop your files here OR",
          "browseFiles": "Browse files",
          "searchByDrawingName": "Search by drawing name",
          "uploaded": "Uploaded"
        },
        "takeoff": {
          "uploadNewDrawing": "Upload new drawing",
          "drawingScaleMessage": "You must set your drawing scale before you ",
          "canBeginTakeoff": "can begin takeoff",
          "annotateOnDrawingMessage": "You may annotate on the drawing anytime, without needing to set your scale.",
          "customDrawingNotification": "Click to draw a distance on the drawing. Enter the dimension of the known length.",
          "footer": {
            "unableToRotate": "Unable to rotate drawing because there are annotations or takeoffs",
            "rotateLeft": "Rotate Left",
            "rotateRight": "Rotate Right"
          },
          "drawingPopup": {
            "uploadYourDrawings": "Upload your drawings",
            "addDrawing": "Add a Drawing",
            "drawingName": "Drawing Name",
            "drawingCode": "Code",
            "drawingNameRequired": "Drawing Name is required",
            "deleteDrawing": "Delete Drawing",
            "noDrawing": "No Drawings"
          },
          "drawingScale": {
            "chooseAScale": "Choose a Scale",
            "setScale": "Set Scale",
            "or": "- OR -",
            "drawScale": "Draw Scale",
            "dimension": "Dimension"
          }
        }
      }));
    })

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(jasmine.objectContaining({
        "drawings": {
          "dragAndDrop": "Ziehen Sie Ihre Dateien hierher ODER",
          "browseFiles": "Dateien suchen",
          "takeOffWithoutDrawings": "Ohne Zeichnungen fortfahren",
          "continue": "Fortsetzen",
          "searchByDrawingName": "Suche nach dem Zeichnungsnamen",
          "uploaded": "Hochgeladen"
        },
        "takeoff": {
          "uploadNewDrawing": "Neue Zeichnung hochladen",
          "drawingScaleMessage": "Legen Sie als erstes den Masstab fest,",
          "canBeginTakeoff": " erst dann können Sie mit der Stückliste beginnen",
          "annotateOnDrawingMessage": "Sie können die Zeichnung jederzeit mit Anmerkungen versehen, ohne den Masstab festlegen zu müssen.",
          "customDrawingNotification": "Klicken Sie, um einen Abstand in der Zeichnung zu zeichnen. Geben Sie die Abmessung der bekannten Länge ein.",
          "footer": {
            "unableToRotate": "Zeichnung kann nicht gedreht werden, da Anmerkungen oder Abnahmen vorhanden sind",
            "rotateLeft": "Nach links drehen",
            "rotateRight": "Nach rechts drehen"
          },
          "drawingPopup": {
            "uploadYourDrawings": "Ihre Zeichnungen hochladen",
            "addDrawing": "Zeichnung hinzufügen",
            "drawingName": "Zeichnungsname",
            "drawingCode": "Code",
            "drawingNameRequired": "Zeichnungsname ist erforderlich",
            "deleteDrawing": "Zeichnung löschen",
            "noDrawing": "Keine Zeichnungen"
          },
          "drawingScale": {
            "chooseAScale": "Ein Masstab wählen",
            "setScale": "Masstab setzen",
            "or": "- ODER -",
            "drawScale": "Manuelle Masstabs-Eingabe",
            "dimension": "Abmessung"
          }
        }
      }));
    })

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(jasmine.objectContaining({
        "drawings": {
          "dragAndDrop": "Glisser et déplacer vos fichiers ici OU",
          "browseFiles": "Parcourer les fichiers",
          "searchByDrawingName": "Chercher par nom de dessin",
          "uploaded": "Téléchargé"
        },
        "takeoff": {
          "uploadNewDrawing": "Télécharger un nouveau dessin",
          "drawingScaleMessage": "Vous devez définir l'échelle de votre dessin avant de",
          "canBeginTakeoff": "pouvoir commencer le sélection",
          "annotateOnDrawingMessage": "Vous pouvez annoter sur le dessin à tout moment, sans avoir besoin de définir l'échelle",
          "customDrawingNotification": "Cliquez pour dessiner sur le dessin. Entrez la dimension de la longueur connue.",
          "footer": {
            "unableToRotate": "Impossible de pivoter le dessin car il y a des annotations ou des saisies",
            "rotateLeft": "Rotation à gauche",
            "rotateRight": "Rotation à droite"
          },
          "drawingPopup": {
            "uploadYourDrawings": "Télécharger vos dessins",
            "addDrawing": "Ajouter un dessin",
            "drawingName": "Nom du dessin",
            "drawingCode": "Code",
            "drawingNameRequired": "Le nom du dessin est requis",
            "deleteDrawing": "Supprimer le dessin",
            "noDrawing": "Aucun dessin"
          },
          "drawingScale": {
            "chooseAScale": "Choisir une échelle",
            "setScale": "Configurer l'échelle",
            "or": "- OU -",
            "drawScale": "Dessiner une échelle",
            "dimension": "Dimension",
            "unitOfMeasurement": "Unité de mesure"
          }
        }
      }));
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
        'en-GB': {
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
