import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PerformanceSettings,
  PolarSettings,
  SettingsSection,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { combineLatest, Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-settings-management',
  templateUrl: './settings-management.component.html',
  styleUrls: ['./settings-management.component.scss'],
})
export class SettingsManagementComponent implements OnInit, OnDestroy {
  showuserSettings: boolean;
  alive = true;
  isJobStyleLevelVisible = false;
  canvasSettings$: Observable<CanvasSettings>;
  canvasSettingsData: CanvasSettings;
  polarSettingsData: PolarSettings;
  performanceSettingsData: PerformanceSettings;
  enableSymbolPointsFeature$: Observable<boolean>;
  enablePerformanceFeature$: Observable<boolean>;
  enableKeyboardShortcutsFeature$: Observable<boolean>;
  keyboardShortcuts: KeyboardShortcuts;
  settingsToolbarSections: SettingsSection[] = [];
  selectedSettingLink: string;
  userSettings$: Observable<any>;

  popupVisible: boolean;

  constructor(private stateService: StateService, private location: Location) {
    this.userSettings$ = this.stateService.userSettings$;
    this.enableSymbolPointsFeature$ = this.stateService.enableSymbolPointsFeature$;
    this.enablePerformanceFeature$ = this.stateService.enablePerformanceFeature$;
    this.enableKeyboardShortcutsFeature$ = this.stateService.enableKeyboardShortcutsFeature$;
  }

  ngOnInit() {
    let companySettingsSection: SettingsSection = { name: 'canvasSettings.companySettings', links: [] };
    let userSettingsSection: SettingsSection = { name: 'canvasSettings.userSettings', links: [] };

    this.canvasSettings$ = this.userSettings$.pipe(
      takeWhile(() => this.alive),
      map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
    );
    this.canvasSettings$.pipe(takeWhile(() => this.alive)).subscribe((canvasSettings) => {
      this.canvasSettingsData = canvasSettings;
    });
    this.canvasSettings$.pipe(takeWhile(() => this.alive)).subscribe((canvasSettings) => {
      this.polarSettingsData = canvasSettings?.polarSettings;
    });
    this.userSettings$.pipe(takeWhile(() => this.alive)).subscribe((userSettings) => {
      this.performanceSettingsData = userSettings?.performanceSettings;
    });
    this.userSettings$.pipe(takeWhile(() => this.alive)).subscribe((userSettings) => {
      this.keyboardShortcuts = userSettings?.keyboardShortcuts;
    });

    combineLatest([
      this.stateService.enableAddersElevationFeature$,
      this.stateService.enablePolarModeSettingsfeature$,
      this.stateService.enableShowOnDrawingFeature$,
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([enableAddersElevationFeature, enablePolarModeSettingsfeature, enableShowOnDrawingFeature]) => {
        if (enableAddersElevationFeature || enablePolarModeSettingsfeature || enableShowOnDrawingFeature) {
          userSettingsSection.links.push({ template: 'canvasSettings', name: "takeoff" });
        }
      });

    companySettingsSection.links.push({ template: 'scalesList', name: "scales" });

    companySettingsSection.links.push({ template: 'stylesList', name: "canvasSettings.stylesSettings" });

    this.enableSymbolPointsFeature$.pipe(takeWhile(() => this.alive)).subscribe((enableSymbolPointsFeature) => {
      if (enableSymbolPointsFeature) {
        userSettingsSection.links.push({ template: 'symbolPoints', name: "canvasSettings.symbolPointsSettings" });
      }
    });

    this.enableKeyboardShortcutsFeature$.pipe(takeWhile(() => this.alive)).subscribe((keyboardShortcutsFeature) => {
      if (keyboardShortcutsFeature) {
        userSettingsSection.links.push({ template: 'keyboardShortcuts', name: "keyboardShortcutsSettings.keyboardShortcuts" });
      }
    });

    this.enablePerformanceFeature$.pipe(takeWhile(() => this.alive)).subscribe((enablePerformanceFeature) => {
      if (enablePerformanceFeature) {
        userSettingsSection.links.push({ template: 'performance', name: "performanceSettings.performance" });
      }
    });

    this.settingsToolbarSections.push(userSettingsSection);
    this.settingsToolbarSections.push(companySettingsSection);

    this.setSelectedSettingLink();
  }

  goBack() {
    this.location.back();
  }

  setSelectedSettingLink() {
    let foundLink;
    if (history.state && this.settingsToolbarSections.length > 0) {
      this.isJobStyleLevelVisible = history.state.isJobStyleLevelVisible;
      this.settingsToolbarSections.forEach((x) => {
        const link = x.links.find((link) => link.template === history.state.tabName);
        if (!!link) {
          foundLink = link.name;
        }
      });
      this.selectedSettingLink = !!foundLink ? foundLink : "takeoff";
    }
  }

  onCanvasSettingsChanged(event) {
    this.stateService.updateUserSettings('canvasSettings', event.value?.canvasSettings);
  }

  onPolarSettingsChanged(event) {
    this.stateService.updateUserSettings('canvasSettings.polarSettings', event.value?.polarSettings);
  }

  onPerformanceSettingsChanged(event) {
    this.stateService.updateUserSettings('performanceSettings', event.value?.performanceSettings);
  }

  onSaveKeyboardShortcuts({ keyboardShortcuts }) {
    this.stateService.updateUserSettings('keyboardShortcuts', keyboardShortcuts);
  }

  onSelectSetting(event: any) {
    this.selectedSettingLink = event;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
