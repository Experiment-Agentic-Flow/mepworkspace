import { HcuiEstimateTakeoffFeatureModule } from './hcui-estimate-takeoff-feature.module';
import { scopeLoader } from './transloco.scope';

describe('EstimateTakeoff Feature transloco scope', () => {
  beforeEach(() => {
    HcuiEstimateTakeoffFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    describe('assemblyDetails', () => {
      it('Should check translation strings for US', async () => {
        const result = await scopeLoader['en-US']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            "count": "Count",
            "length": "Length"
          })
        );
      });

      it('Should check translation strings for UK', async () => {
        const result = await scopeLoader['en-GB']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            "count": "Count",
            "length": "Length"
          })
        );
      });

      it('Should check translation strings for Swiss German', async () => {
        const result = await scopeLoader['de']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            "count": "Anzahl",
            "length": "Länge"
          })
        );
      });

      it('Should check translation strings for Swiss French', async () => {
        const result = await scopeLoader['fr']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            "count": "Nombre",
            "length": "Longueur"
          })
        );
      });
    });
  });

  describe('Translation Override', () => {
    it('Should override value when US translation called', async () => {
      HcuiEstimateTakeoffFeatureModule.overrideTranslations({
        'en-US': {
          assemblyDetails: {
            count: 'Assembly count',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.assemblyDetails.count).toEqual('Assembly count');
    });

    it('Should not override value when UK translation called', async () => {
      HcuiEstimateTakeoffFeatureModule.overrideTranslations({
        'en-US': {
          assemblyDetails: {
            count: 'Assembly count',
          },
        },
      });

      const result = await scopeLoader['en-GB']();
      expect(result.assemblyDetails.count).not.toEqual('Assembly count');
    });
  });
});
