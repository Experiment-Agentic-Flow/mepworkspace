import { SharedStylesFeatureModule } from './shared-styles-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared drawing feature transloco scope', () => {
  beforeEach(() => {
    SharedStylesFeatureModule.overrideTranslations({});
  });

  //TODO: HON-19478
  xdescribe('Each language translation strings', () => {
    const styleListKeys = [
      'name',
      'pointStyle',
      'pointSize',
      'strokeWidth',
      'lineColor',
      'linePattern',
      'highlighterColor',
      'highlighterWidth',
      'search',
    ];
    const styleKeys = [
      'createStyle',
      'editStyle',
      'edit',
      'name',
      'enterName',
      'nameRequired',
      'pointStyle',
      'selectPointStyle',
      'circle',
      'circleOutline',
      'cross',
      'diagonalCross',
      'square',
      'squareOutline',
      'triangle',
      'triangleOutline',
      'pointStyleRequired',
      'linePattern',
      'selectLinePattern',
      'solid',
      'dashed',
      'dotted',
      'dashDot',
      'linePatternRequired',
      'pointSize',
      'enterPointSize',
      'pointSizeRequired',
      'pointSizeValidation',
      'strokeWidth',
      'enterStrokeWidth',
      'strokeWidthRequired',
      'strokeWidthValidation',
      'highlighterWidth',
      'enterHighlighterWidth',
      'highlighterWidthRequired',
      'highlighterValidation',
      'pointText',
      'enterPointText',
      'transparency',
      'pointColor',
      'fillColor',
      'lineColor',
      'highlighterColor',
      'create',
      'cancel',
      'save',
      'duplicateName',
      'pointPreviewText',
      'deleteStyleDescription',
      'fontStyle',
      'fontSize',
      'fontWeight',
      'fontWeightRegular',
      'fontWeightBold',
    ];
    const styleSelectorKeys = ['manageStyles'];

    it('should check translation strings for en-US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.stylesList)).toEqual(styleListKeys);
      expect(Object.keys(result.style)).toEqual(styleKeys);
      expect(Object.keys(result.styleSelector)).toEqual(styleSelectorKeys);
    });

    it('should check translation strings for en-GB', async () => {
      const result = await scopeLoader['en-GB']();
      expect(Object.keys(result.stylesList)).toEqual(styleListKeys);
      expect(Object.keys(result.style)).toEqual(styleKeys);
      expect(Object.keys(result.styleSelector)).toEqual(styleSelectorKeys);
    });

    it('should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(Object.keys(result.stylesList)).toEqual(styleListKeys);
      expect(Object.keys(result.style)).toEqual(styleKeys);
      expect(Object.keys(result.styleSelector)).toEqual(styleSelectorKeys);
    });

    it('should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(Object.keys(result.stylesList)).toEqual(styleListKeys);
      expect(Object.keys(result.style)).toEqual(styleKeys);
      expect(Object.keys(result.styleSelector)).toEqual(styleSelectorKeys);
    });
  });

  //TODO: HON-19478
  xdescribe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedStylesFeatureModule.overrideTranslations({
        'en-US': {
          stylesList: {
            pointStyle: 'Point Style',
          },
        },
      });
      const result = await scopeLoader['en-US']();
      expect(result.stylesList.pointStyle).toEqual('Point Style');
    });

    it('should not override value when UK translation called', async () => {
      SharedStylesFeatureModule.overrideTranslations({
        'en-US': {
          stylesList: {
            pointStyle: 'No Point Style',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.stylesList.pointStyle).not.toEqual('not Point Style');
    });
  });
});
