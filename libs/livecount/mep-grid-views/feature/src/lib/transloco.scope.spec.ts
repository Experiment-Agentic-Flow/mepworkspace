import { LivecountMepGridViewsFeatureModule } from './livecount-mep-grid-views-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Livecount Mep Grid Views feature transloco scope', () => {
  beforeEach(() => {
    LivecountMepGridViewsFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const manageView = ['saveNewView'];
    const createView = ['name', 'enterName', 'nameRequired', 'saveView', 'cancel', 'saveMepGridViewSuccess'];

    ['en-US', 'en-GB'].forEach((value) =>
      it(`should check translation strings for (${value})`, async () => {
        const result = await scopeLoader['en-GB']();
        expect(Object.keys(result.manageView)).toEqual(manageView);
        expect(Object.keys(result.createView)).toEqual(createView);
      })
    );
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      LivecountMepGridViewsFeatureModule.overrideTranslations({
        'en-US': {
          manageView: {
            saveNewView: 'Create New View',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.manageView.saveNewView).toEqual('Create New View');
    });

    it('should not override value when UK translation called', async () => {
      LivecountMepGridViewsFeatureModule.overrideTranslations({
        'en-US': {
          manageView: {
            saveNewView: 'No Save New View',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.manageView.saveNewView).not.toEqual('No Save New View');
    });
  });
});
