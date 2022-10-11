import { SharedGraphicalTakeoffSettingsFeatureModule } from './shared-graphical-takeoff-settings-feature.module';
import { scopeLoader } from './transloco.scope';

describe('Shared settings feature transloco scope', () => {
  beforeEach(() => {
    SharedGraphicalTakeoffSettingsFeatureModule.overrideTranslations({});
  });

  describe('Each language translation strings', () => {
    const canvasSettingsKeys = [
      'userSettings',
      'verticalLength',
      'elevation',
      'adder',
      'adderValue',
      'showOnCanvas',
      'verticalLengthRequired',
      'adderValueRequired',
      'showOnCanvasRequired',
      'adderValueValidation',
      'saveUserAppSettingsSuccess',
      'saveUserAppSettingsError',
      'stylesSettings',
      'symbolPointsSettings',
      'segmentLength',
      'pointText',
      'showWhenSelected',
      'showNever',
      'showAlways',
    ];
    const polarSettingsKeys = ['polarSettings', 'polarAngles', 'polarCountEnabled', 'only'];
    const symbolPointsKeys = [
      'applyChanges',
      'search',
      'noDataFound',
      'symbolPointsUpdated',
      'symbolPointsCouldNotBeUpdated',
    ];
    const measurementUnitsKeys = ['defaultMeasurementUnits', 'metricMeasurementUnits', 'imperialMeasurementUnits'];
    const performanceSettingsKeys = [
      'performance',
      'default',
      'defaultDescription',
      'faster',
      'fasterDescription',
      'fastest',
      'fastestDescription',
      'custom',
      'customDescription',
      'skip',
      'skipDescription',
      'keepCaching',
      'keepCachingDescription',
      'cacheMs',
      'cacheMsDescription',
      'cacheMsError',
    ];
    const keyboardShortcutsSettingsKeys = [
      'keyboardShortcuts',
      'pan',
      'select',
      'count',
      'length',
      'polygon',
      'search',
      'disconnect',
      'uncount',
      'polar',
      'undo',
      'copy',
      'paste',
      'fitToWindow',
      'crosshairs',
      'addToRun',
      'previousDrawing',
      'nextDrawing',
      'previouslySelectedDrawing',
      'nextSelectedDrawing',
      'setActiveStyle',
      'setActiveLayer',
      'previous',
      'save',
      'cancel',
      'restoreToDefaults',
      'duplicateKeyValidationMessage',
      'reservedKeyValidationMessage',
      'toggleAddersAndElevations',
    ];
    const selectionOutlineSettingsKeys = [
      'selectionOutline',
      'showOutline',
      'outlineColor',
      'strokeWidth',
      'strokeWidthPlaceholderText',
      'strokeWidthRequired',
      'strokeWidthValidation',
    ];

    it('should check translation strings for US', async () => {
      const result = await scopeLoader['en-US']();
      expect(Object.keys(result.canvasSettings)).toEqual(canvasSettingsKeys);
      expect(Object.keys(result.polarSettings)).toEqual(polarSettingsKeys);
      expect(Object.keys(result.symbolPoints)).toEqual(symbolPointsKeys);
      expect(Object.keys(result.measurementUnits)).toEqual(measurementUnitsKeys);
      expect(Object.keys(result.performanceSettings)).toEqual(performanceSettingsKeys);
      expect(Object.keys(result.keyboardShortcutsSettings)).toEqual(keyboardShortcutsSettingsKeys);
      expect(Object.keys(result.selectionOutlineSettings)).toEqual(selectionOutlineSettingsKeys);
    });

    it('should check translation strings for UK', async () => {
      const result = await scopeLoader['en-GB']();
      expect(Object.keys(result.canvasSettings)).toEqual(canvasSettingsKeys);
      expect(Object.keys(result.polarSettings)).toEqual(polarSettingsKeys);
      expect(Object.keys(result.symbolPoints)).toEqual(symbolPointsKeys);
      expect(Object.keys(result.measurementUnits)).toEqual(measurementUnitsKeys);
      expect(Object.keys(result.performanceSettings)).toEqual(performanceSettingsKeys);
      expect(Object.keys(result.keyboardShortcutsSettings)).toEqual(keyboardShortcutsSettingsKeys);
      expect(Object.keys(result.selectionOutlineSettings)).toEqual(selectionOutlineSettingsKeys);
    });

    it('should check translation strings for Swiss German', async () => {
      const result = await scopeLoader['de']();
      expect(Object.keys(result.canvasSettings)).toEqual(canvasSettingsKeys);
      expect(Object.keys(result.polarSettings)).toEqual(polarSettingsKeys);
      expect(Object.keys(result.symbolPoints)).toEqual(symbolPointsKeys);
      expect(Object.keys(result.measurementUnits)).toEqual(measurementUnitsKeys);
      expect(Object.keys(result.performanceSettings)).toEqual(performanceSettingsKeys);
      expect(Object.keys(result.keyboardShortcutsSettings)).toEqual(keyboardShortcutsSettingsKeys);
      expect(Object.keys(result.selectionOutlineSettings)).toEqual(selectionOutlineSettingsKeys);
    });

    it('should check translation strings for Swiss French', async () => {
      const result = await scopeLoader['fr']();
      expect(Object.keys(result.canvasSettings)).toEqual(canvasSettingsKeys);
      expect(Object.keys(result.polarSettings)).toEqual(polarSettingsKeys);
      expect(Object.keys(result.symbolPoints)).toEqual(symbolPointsKeys);
      expect(Object.keys(result.measurementUnits)).toEqual(measurementUnitsKeys);
      expect(Object.keys(result.performanceSettings)).toEqual(performanceSettingsKeys);
      expect(Object.keys(result.keyboardShortcutsSettings)).toEqual(keyboardShortcutsSettingsKeys);
      expect(Object.keys(result.selectionOutlineSettings)).toEqual(selectionOutlineSettingsKeys);
    });
  });

  describe('Translation override', () => {
    it('should override value when US translation called', async () => {
      SharedGraphicalTakeoffSettingsFeatureModule.overrideTranslations({
        'en-US': {
          canvasSettings: {
            showOnCanvasRequired: 'Show On Canvas is required',
          },
        },
      });

      const result = await scopeLoader['en-US']();
      expect(result.canvasSettings.showOnCanvasRequired).toEqual('Show On Canvas is required');
    });

    it('should not override value when UK translation called', async () => {
      SharedGraphicalTakeoffSettingsFeatureModule.overrideTranslations({
        'en-US': {
          canvasSettings: {
            showOnCanvasRequired: 'Show On Canvas is required',
          },
        },
      });
      const result = await scopeLoader['en-GB']();
      expect(result.canvasSettings.showOnCanvasRequired).not.toEqual('Show On Canvas is required');
    });
  });
});
