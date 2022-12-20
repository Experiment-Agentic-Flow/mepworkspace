import { scopeLoader } from './transloco.scope';
import { HcuiTakeoffSharedFeatureModule } from './hcui-takeoff-shared-feature.module';

describe('EstimateTakeoff Feature transloco scope', () => {
  beforeEach(() => {
    HcuiTakeoffSharedFeatureModule.overrideTranslations({});
  });

  describe('Each Language Translation strings', () => {
    describe('assemblyDetails', () => {
      it('should check translation strings for US', async () => {
        const result = await scopeLoader['en-US']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            count: 'Count',
            length: 'Length',
          })
        );
      });

      it('should check translation strings for UK', async () => {
        const result = await scopeLoader['en-GB']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            count: 'Count',
            length: 'Length',
          })
        );
      });

      it('should check translation strings for Swiss German', async () => {
        const result = await scopeLoader['de']();
        expect(result.assemblyDetails).toEqual(
          jasmine.objectContaining({
            count: 'Anzahl',
            length: 'Länge',
          })
        );
      });

      it('should check translation strings for Swiss French', async () => {
        const result = await scopeLoader['fr']();
        expect(result.assemblyDetails).toEqual(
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
          assemblyDetails: {
            count: 'Assembly count',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.assemblyDetails.count).toEqual('Assembly count');
    });

    it('should not override value when UK translation called', async () => {
      HcuiTakeoffSharedFeatureModule.overrideTranslations({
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
