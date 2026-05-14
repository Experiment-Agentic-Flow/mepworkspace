import {
  defaultData,
  defaultKeyboardShortcuts,
  KeyboardShortcuts,
  UserCompanySettings,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { userSettingsQuery } from '@hcworkspace/shared/platform/user-settings-data-access';
import { createSelector } from '@ngrx/store';
import { cloneDeep } from 'lodash';

const getUserCompanySettings = createSelector(
  userSettingsQuery.getUserSettings,
  (userSettings): UserCompanySettings => {
    if (!userSettings) {
      return { ...defaultData, keyboardShortcuts: cloneDeep(defaultKeyboardShortcuts) };
    }

    const keyboardShortcuts: KeyboardShortcuts = cloneDeep(defaultKeyboardShortcuts);

    if (userSettings.keyboardShortcuts) {
      Object.keys(keyboardShortcuts).forEach((keyboardShortcutKey) => {
        const keyboardShortcut = userSettings.keyboardShortcuts[keyboardShortcutKey];
        if (typeof keyboardShortcut === 'string') {
          keyboardShortcuts[keyboardShortcutKey].key = keyboardShortcut;
        } else {
          keyboardShortcuts[keyboardShortcutKey] = keyboardShortcut
            ? keyboardShortcut
            : defaultKeyboardShortcuts[keyboardShortcutKey];
        }
      });

      if (keyboardShortcuts['actualSize'].key === keyboardShortcuts['fitToWindow'].key) {
        keyboardShortcuts['fitToWindow'] = defaultKeyboardShortcuts['fitToWindow'];
      }
    }

    const settings: UserCompanySettings = {
      ...userSettings,
      canvasSettings: {
        ...userSettings.canvasSettings,
        verticalLength: userSettings.canvasSettings?.verticalLength ?? defaultData.canvasSettings.verticalLength,
        showSegmentLength:
          userSettings.canvasSettings?.showSegmentLength ?? defaultData.canvasSettings.showSegmentLength,
        showVerticalLength:
          userSettings.canvasSettings?.showVerticalLength ?? defaultData.canvasSettings.showVerticalLength,
        showPointText: userSettings.canvasSettings?.showPointText ?? defaultData.canvasSettings.showPointText,
        adderValue: userSettings.canvasSettings?.adderValue ?? defaultData.canvasSettings.adderValue,
        showOutline: userSettings.canvasSettings?.showOutline ?? defaultData.canvasSettings.showOutline,
        outlineColor: userSettings.canvasSettings?.outlineColor ?? defaultData.canvasSettings.outlineColor,
        strokeWidth: userSettings.canvasSettings?.strokeWidth ?? defaultData.canvasSettings.strokeWidth,
        polarSettings: userSettings.canvasSettings?.polarSettings ?? defaultData.canvasSettings.polarSettings,
        crossHairEnabled: userSettings.canvasSettings?.crossHairEnabled ?? defaultData.canvasSettings.crossHairEnabled,
        polarModeEnabled: userSettings.canvasSettings?.polarModeEnabled ?? defaultData.canvasSettings.polarModeEnabled,
        unlinkedTakeoffOpacity:
          userSettings.canvasSettings?.unlinkedTakeoffOpacity ?? defaultData.canvasSettings.unlinkedTakeoffOpacity,
      },
      keyboardShortcuts,
      performanceSettings: {
        ...userSettings.performanceSettings,
        performanceLevel:
          userSettings.performanceSettings?.performanceLevel ?? defaultData.performanceSettings.performanceLevel,
        useCaching: userSettings.performanceSettings?.useCaching ?? defaultData.performanceSettings.useCaching,
        isSkip: userSettings.performanceSettings?.isSkip ?? defaultData.performanceSettings.isSkip,
        isKeepCaching: userSettings.performanceSettings?.isKeepCaching ?? defaultData.performanceSettings.isKeepCaching,
        cacheDuration: userSettings.performanceSettings?.cacheDuration ?? defaultData.performanceSettings.cacheDuration,
      },
      overlaySettings: {
        ...userSettings.overlaySettings,
        initialDrawingColor:
          userSettings.overlaySettings?.initialDrawingColor ?? defaultData.overlaySettings.initialDrawingColor,
        revisedDrawingColor:
          userSettings.overlaySettings?.revisedDrawingColor ?? defaultData.overlaySettings.revisedDrawingColor,
      },
    };

    return settings;
  }
);

const getCanvasSettings = createSelector(getUserCompanySettings, (companySettings) => companySettings.canvasSettings);

export const sharedUserCompanySettingsQuery = {
  getUserCompanySettings,
  getCanvasSettings,
};
