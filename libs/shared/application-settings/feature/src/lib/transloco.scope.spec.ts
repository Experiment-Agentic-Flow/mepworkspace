import { SharedApplicationSettingsFeatureModule } from './shared-application-settings-feature.module';
import { scopeLoader } from './transloco.scope';

//TODO: HON-19478
xdescribe('Shared Application Settings transloco scope', () => {  
  beforeEach(() => {
    SharedApplicationSettingsFeatureModule.overrideTranslations({});
  });
  
  describe('Each Language Translation strings', () => {    
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result).toEqual(jasmine.objectContaining({
        "UK": "United Kingdom",
        "US": "United States",
        "CA": "Canada",
        "CH": "Switzerland",
        "mechanical": "Mechanical",
        "electrical": "Electrical",
        "regionSelectBoxTitle": "Select Region",
        "regionSelectBoxText": "Choose your country",
        "industrySelectBoxTitle": "Select Industry",
        "industrySelectBoxText": "Choose your industry",
        "selectBoxTextReadOnly": "Region already selected as ",
        "title": "Company Settings",
        "continue": "Continue",
        "validationMessage": "You need to select a region before starting!",
        "cancel": "Cancel",
        "save": "Save",
        "industryResetSuccessfully": "Industry successfully reset",
        "industryResetError": "An error occurred, please try again."
      }));
    })

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result).toEqual(jasmine.objectContaining({
        "UK": "United Kingdom",
        "US": "United States",
        "CA": "Canada",
        "CH": "Switzerland",
        "mechanical": "Mechanical",
        "electrical": "Electrical",
        "regionSelectBoxTitle": "Select Region",
        "regionSelectBoxText": "Choose your country",
        "industrySelectBoxTitle": "Select Industry",
        "industrySelectBoxText": "Choose your industry",
        "selectBoxTextReadOnly": "Region already selected as ",
        "title": "Company Settings",
        "continue": "Continue",
        "validationMessage": "You need to select a region before starting!",
        "cancel": "Cancel",
        "save": "Save",
        "industryResetSuccessfully": "Industry successfully reset",
        "industryResetError": "An error occurred, please try again."
      }));
    })

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result).toEqual(jasmine.objectContaining({
        "UK": "Vereinigtes Königreich",
        "US": "Vereinigte Staaten",
        "CA": "Kanada",
        "CH": "Schweiz",
        "mechanical": "Gebäudetechnik",
        "electrical": "Elektro",
        "regionSelectBoxTitle": "Region auswählen",
        "regionSelectBoxText": "Ihr Land wählen",
        "industrySelectBoxTitle": "Branche wählen",
        "industrySelectBoxText": "Ihre Branche wählen",
        "selectBoxTextReadOnly": "Region bereits ausgewählt als ",
        "title": "Unternehmenseinstellungen",
        "continue": "Fortsetzen",
        "validationMessage": "Sie müssen vor dem Start eine Region auswählen!",
        "cancel": "Abbrechen",
        "save": "Speichern",
        "industryResetSuccessfully": "Branche erfolgreich zurückgesetzt",
        "industryResetError": "Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut."
      }));
    })

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result).toEqual(jasmine.objectContaining({
        "UK": "Royaume-Uni",
        "US": "Etats-Unis",
        "CA": "Canada",
        "CH": "Suisse",
        "mechanical": "CVS",
        "electrical": "Électricité",
        "regionSelectBoxTitle": "Sélectionner la région",
        "regionSelectBoxText": "Choisir votre pays",
        "industrySelectBoxTitle": "Sélectionner un secteur",
        "industrySelectBoxText": "Choisir votre secteur",
        "selectBoxTextReadOnly": "Région déjà sélectionnée comme ",
        "title": "Paramètres de l'entreprise",
        "continue": "Continuer",
        "validationMessage": "Vous devez sélectionner une région avant de commencer !",
        "cancel": "Annuler",
        "save": "Enregistrer",
        "industryResetSuccessfully": "Secteur réinitialisée avec succès",
        "industryResetError": "Un erreur s'est produite. Veuillez réessayer."
      }));
    })
  });

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      SharedApplicationSettingsFeatureModule.overrideTranslations({
        'en-US': {
          mechanical: "mechanical-en-US"
        }
      });

      const result = await scopeLoader['en-US']();

      expect(result.mechanical).toEqual("mechanical-en-US");
    });

    it('Should not override value when UK translation called', async () => {
      SharedApplicationSettingsFeatureModule.overrideTranslations({
        'en-US': {
          mechanical: "mechanical-en-US"
        }
      });

      const result = await scopeLoader['en-GB']();
      expect(result.mechanical).not.toEqual('mechanical-en-US');
    });
  })
});
