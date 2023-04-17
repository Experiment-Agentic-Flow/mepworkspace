import { HcuiSharedLegacyUiModule } from './hcui-shared-ui.module';
import { scopeLoader } from './transloco.scope';

describe('Content search transloco scope', () => {
  beforeEach(() => {
    HcuiSharedLegacyUiModule.overrideTranslations({});
  });

  describe('Each Language Translation strings for length-count-assembly component', () => {
    it('Should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(result.lengthCountAssembly).toEqual(
        jasmine.objectContaining({
          length: 'Length',
          count: 'Count',
          lengthPlaceholder: 'Enter Length',
          countPlaceholder: 'Enter Count',
          lengthValidationRangeMessage: 'Length must be a number between -9,999,999,999.999 and 9,999,999,999.999',
          lengthZeroValidationMessage: 'Length cannot be 0',
          countValidationRangeMessage: 'Count must be a number between -9,999,999,999.999 and 9,999,999,999.999',
          countZeroValidationMessage: 'Count cannot be 0',
        })
      );
    });

    it('Should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(result.lengthCountAssembly).toEqual(
        jasmine.objectContaining({
          length: 'Length',
          count: 'Count',
          lengthPlaceholder: 'Enter Length',
          countPlaceholder: 'Enter Count',
          lengthValidationRangeMessage: 'Length must be a number between -9,999,999,999.999 and 9,999,999,999.999',
          lengthZeroValidationMessage: 'Length cannot be 0',
          countValidationRangeMessage: 'Count must be a number between -9,999,999,999.999 and 9,999,999,999.999',
          countZeroValidationMessage: 'Count cannot be 0',
        })
      );
    });

    it('Should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(result.lengthCountAssembly).toEqual(
        jasmine.objectContaining({
          length: 'Länge',
          count: 'Anzahl',
          lengthPlaceholder: 'Länge eingeben',
          countPlaceholder: 'Anzahl eingeben',
          lengthValidationRangeMessage: 'Länge muss eine Zahl zwischen -9.999.999.999.999 und 9.999.999.999.999 sein',
          lengthZeroValidationMessage: 'Länge kann nicht 0 sein',
          countValidationRangeMessage: 'Anzahl muss eine Zahl zwischen -9.999.999.999.999 und 9.999.999.999.999 sein',
          countZeroValidationMessage: 'Anzahl kann nicht 0 sein',
        })
      );
    });

    it('Should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(result.lengthCountAssembly).toEqual(
        jasmine.objectContaining({
          length: 'Longueur',
          count: 'Nombre',
          lengthPlaceholder: 'Entrer une longueur',
          countPlaceholder: 'Entrer un nombre',
          lengthValidationRangeMessage:
            'La longueur doit être un nombre compris entre -9,999,999,999.999 et 9,999,999,999.999',
          lengthZeroValidationMessage: 'La longueur ne peut pas être 0',
          countValidationRangeMessage:
            'Le nombre doit être un nombre compris entre -9,999,999,999.999 et 9,999,999,999.999',
          countZeroValidationMessage: 'Le nombre ne peut pas être 0',
        })
      );
    });
  });

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      HcuiSharedLegacyUiModule.overrideTranslations({
        'en-US': {
          lengthCountAssembly: {
            lengthPlaceholder: 'Length placeholder',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.lengthCountAssembly.lengthPlaceholder).toEqual('Length placeholder');
    });

    it('Should not override value when UK translation called', async () => {
      HcuiSharedLegacyUiModule.overrideTranslations({
        'en-US': {
          lengthCountAssembly: {
            lengthPlaceholder: 'Length placeholder',
          },
        },
      });

      const result = await scopeLoader['en-GB']();
      expect(result.lengthCountAssembly.lengthPlaceholder).not.toEqual('Length placeholder');
    });
  });
});
