import { scopeLoader } from './transloco.scope';
import { HcuiTakeoffSharedFeatureModule } from './hcui-takeoff-shared-feature.module';

describe('EstimateTakeoff Feature transloco scope', () => {
  beforeEach(() => {
    HcuiTakeoffSharedFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    describe('takeoffMeasure', () => {
      it('should check translation strings for US', async () => {
        const result = await scopeLoader['en-US']();
        expect(result.takeoffMeasure).toEqual(
          jasmine.objectContaining({
            count: 'Count',
            length: 'Length',
          })
        );
      });

      it('should check translation strings for UK', async () => {
        const result = await scopeLoader['en-GB']();
        expect(result.takeoffMeasure).toEqual(
          jasmine.objectContaining({
            count: 'Count',
            length: 'Length',
          })
        );
      });

      it('should check translation strings for Swiss German', async () => {
        const result = await scopeLoader['de']();
        expect(result.takeoffMeasure).toEqual(
          jasmine.objectContaining({
            count: 'Anzahl',
            length: 'Länge',
          })
        );
      });

      it('should check translation strings for Swiss French', async () => {
        const result = await scopeLoader['fr']();
        expect(result.takeoffMeasure).toEqual(
          jasmine.objectContaining({
            count: 'Nombre',
            length: 'Longueur',
          })
        );
      });
    });
  });

  describe('Translation Override', () => {
    it('should override value when US translation called', async () => {
      HcuiTakeoffSharedFeatureModule.overrideTranslations({
        'en-US': {
          takeoffMeasure: {
            noResultsText: 'No results found spec',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.takeoffMeasure.noResultsText).toEqual('No results found spec');
    });

    it('should not override value when UK translation called', async () => {
      HcuiTakeoffSharedFeatureModule.overrideTranslations({
        'en-US': {
          takeoffMeasure: {
            noResultsText: 'No results found spec',
          },
        },
      });

      const result = await scopeLoader['en-GB']();
      expect(result.takeoffMeasure.noResultsText).not.toEqual('No results found spec');
    });
  });
});
