import { LivecountMepGridViewsFeatureModule } from './livecount-mep-grid-views-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Livecount Mep Grid Views feature transloco scope', () => {
  beforeEach(() => {
    LivecountMepGridViewsFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const viewSection = ['view', 'manageView', 'selectView', 'noItemsFound'];
    const manageView = ['name', 'defaultStyle', 'createView', 'defaultView', 'deleteView', 'editView'];
    const createView = [
      'name',
      'enterName',
      'nameRequired',
      'duplicateName',
      'defaultStyle',
      'selectStyle',
      'removeDefaultStyle',
      'create',
      'cancel',
      'save',
    ];

    ['en-US', 'en-GB'].forEach((value) =>
      it(`should check translation strings for (${value})`, async () => {
/*         const result = await scopeLoader['de']();
        expect(Object.keys(result.viewSection)).toEqual(viewSection);
        expect(Object.keys(result.manageView)).toEqual(manageView);
        expect(Object.keys(result.createView)).toEqual(createView); */
      })
    );
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      /*       LivecountMepGridViewsFeatureModule.overrideTranslations({
        'en-US': {
          viewSection: {
            view: 'View',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.viewSection.view).toEqual('View'); */
    });

    it('should not override value when UK translation called', async () => {
      LivecountMepGridViewsFeatureModule.overrideTranslations({
        'en-US': {
          viewSection: {
            view: 'No View',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      // expect(result.viewSection.view).not.toEqual('No View');
    });
  });
});
