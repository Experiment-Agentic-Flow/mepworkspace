import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PerformanceSettings,
  PolarSettings,
} from '@hcworkspace/shared/estimating/user-settings/model';
import { combineLatest, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/estimating/user-settings/data-access';
import { StateService } from '../../application-services/state.service';
import { Location } from '@angular/common';

@Component({
  selector: 'mep-settings-management',
  templateUrl: './settings-management.component.html',
  styleUrls: ['./settings-management.component.scss'],
})
export class SettingsManagementComponent implements OnInit, OnDestroy {
  showuserSettings: boolean;
  alive = true;
  tabs = [];
  canvasSettings$: Observable<CanvasSettings>;
  polarSettings$: Observable<PolarSettings>;
  performanceSettings$: Observable<PerformanceSettings>;
  keyboardShortcuts$: Observable<KeyboardShortcuts>;

  canvasSettingsData: CanvasSettings;
  polarSettingsData: PolarSettings;
  performanceSettingsData: PerformanceSettings;
  enableStylesFeature$: Observable<boolean>;
  enableSymbolPointsFeature$: Observable<boolean>;
  enablePerformanceFeature$: Observable<boolean>;
  enableKeyboardShortcutsFeature$: Observable<boolean>;
  keyboardShortcuts: KeyboardShortcuts;

  popupVisible: boolean;
  selectedTabIndex = 0;

  constructor(
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
    private stateService: StateService,
    private location: Location
  ) {
    this.canvasSettings$ = this.sharedUserSettingsFacade.canvasSettings$;
    this.polarSettings$ = this.sharedUserSettingsFacade.polarSettings$;
    this.enableStylesFeature$ = this.stateService.enableStylesFeature$;
    this.enableSymbolPointsFeature$ = this.stateService.enableSymbolPointsFeature$;
    this.enablePerformanceFeature$ = this.stateService.enablePerformanceFeature$;
    this.performanceSettings$ = this.sharedUserSettingsFacade.performanceSettings$;
    this.keyboardShortcuts$ = this.sharedUserSettingsFacade.keyboardShortcuts$;
    this.enableKeyboardShortcutsFeature$ = this.stateService.enableKeyboardShortcutsFeature$;
  }

  ngOnInit() {
    this.canvasSettings$.pipe(takeWhile(() => this.alive)).subscribe((canvasSettings) => {
      this.canvasSettingsData = canvasSettings;
    });
    this.polarSettings$.pipe(takeWhile(() => this.alive)).subscribe((polarSettings) => {
      this.polarSettingsData = polarSettings;
    });
    this.performanceSettings$.pipe(takeWhile(() => this.alive)).subscribe((performanceSettings) => {
      this.performanceSettingsData = performanceSettings;
    });
    this.keyboardShortcuts$.pipe(takeWhile(() => this.alive)).subscribe((shortcuts) => {
      this.keyboardShortcuts = shortcuts;
    });

    combineLatest([
      this.stateService.enableAddersElevationFeature$,
      this.stateService.enablePolarModeSettingsfeature$,
      this.stateService.enableShowOnDrawingFeature$,
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([enableAddersElevationFeature, enablePolarModeSettingsfeature, enableShowOnDrawingFeature]) => {
        if (enableAddersElevationFeature || enablePolarModeSettingsfeature || enableShowOnDrawingFeature) {
          this.tabs.push({
            name: 'canvasSettings.userSettings',
            disabled: false,
            template: 'canvasSettings',
          });
        }
      });

    this.tabs.push({
      name: 'scales',
      disabled: false,
      template: 'scalesList',
    });

    this.enableStylesFeature$.pipe(takeWhile(() => this.alive)).subscribe((enableStylesFeature) => {
      if (enableStylesFeature) {
        this.tabs.push({
          name: 'canvasSettings.stylesSettings',
          disabled: false,
          template: 'stylesList',
        });
      }
    });

    this.enableSymbolPointsFeature$.pipe(takeWhile(() => this.alive)).subscribe((enableSymbolPointsFeature) => {
      if (enableSymbolPointsFeature) {
        this.tabs.push({
          name: 'canvasSettings.symbolPointsSettings',
          disabled: false,
          template: 'symbolPoints',
        });
      }
    });

    this.enableKeyboardShortcutsFeature$.pipe(takeWhile(() => this.alive)).subscribe((keyboardShortcutsFeature) => {
      if (keyboardShortcutsFeature) {
        this.tabs.push({
          name: 'keyboardShortcutsSettings.keyboardShortcuts',
          disabled: false,
          template: 'keyboardShortcuts',
        });
      }
    });

    this.enablePerformanceFeature$.pipe(takeWhile(() => this.alive)).subscribe((enablePerformanceFeature) => {
      if (enablePerformanceFeature) {
        this.tabs.push({
          name: 'performanceSettings.performance',
          disabled: false,
          template: 'performance',
        });
      }
    });

    this.setTabIndex();
  }
  goBack() {
    this.location.back();
  }

  setTabIndex() {
    if (history.state.tabName && this.tabs.length > 0) {
      const tabIndex = this.tabs.findIndex((x) => x.template === history.state.tabName);
      this.selectedTabIndex = tabIndex > -1 ? tabIndex : 0;
    }
  }

  onCanvasSettingsChanged(event) {
    this.canvasSettingsData = event.value?.canvasSettings;
    this.saveSettings();
  }

  onPolarSettingsChanged(event) {
    this.polarSettingsData = event.value?.polarSettings;
    this.saveSettings();
  }

  onPerformanceSettingsChanged(event) {
    this.performanceSettingsData = event.value?.performanceSettings;
    this.saveSettings();
  }

  onSaveKeyboardShortcuts({ keyboardShortcuts }) {
    this.keyboardShortcuts = keyboardShortcuts;
    this.saveSettings();
  }

  saveSettings() {
    const objectToSave = {
      canvasSettings: {
        ...this.canvasSettingsData,
        polarSettings: { ...this.polarSettingsData },
      },
      performanceSettings: this.performanceSettingsData,
      keyboardShortcuts: this.keyboardShortcuts,
    };
    this.sharedUserSettingsFacade.saveUserSettings(objectToSave);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
