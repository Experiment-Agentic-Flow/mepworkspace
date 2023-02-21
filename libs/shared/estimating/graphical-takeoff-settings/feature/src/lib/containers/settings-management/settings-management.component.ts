import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PerformanceSettings,
  PolarSettings,
  SettingsLinks,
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
  canvasSettings$: Observable<CanvasSettings>;
  canvasSettingsData: CanvasSettings;
  polarSettingsData: PolarSettings;
  performanceSettingsData: PerformanceSettings;
  enableSymbolPointsFeature$: Observable<boolean>;
  enablePerformanceFeature$: Observable<boolean>;
  enableKeyboardShortcutsFeature$: Observable<boolean>;
  keyboardShortcuts: KeyboardShortcuts;
  toolbarData: SettingsSection[] = [];
  selectedLink: string;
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
          userSettingsSection.links.push({ template: 'canvasSettings', name: SettingsLinks.takeoff });
        }
      });

    companySettingsSection.links.push({ template: 'scalesList', name: SettingsLinks.scales });

    companySettingsSection.links.push({ template: 'stylesList', name: SettingsLinks.styles });

    this.enableSymbolPointsFeature$.pipe(takeWhile(() => this.alive)).subscribe((enableSymbolPointsFeature) => {
      if (enableSymbolPointsFeature) {
        userSettingsSection.links.push({ template: 'symbolPoints', name: SettingsLinks.symbolPoints });
      }
    });

    this.enableKeyboardShortcutsFeature$.pipe(takeWhile(() => this.alive)).subscribe((keyboardShortcutsFeature) => {
      if (keyboardShortcutsFeature) {
        userSettingsSection.links.push({ template: 'keyboardShortcuts', name: SettingsLinks.keyboardShortcuts });
      }
    });

    this.enablePerformanceFeature$.pipe(takeWhile(() => this.alive)).subscribe((enablePerformanceFeature) => {
      if (enablePerformanceFeature) {
        userSettingsSection.links.push({ template: 'performance', name: SettingsLinks.performance });
      }
    });

    this.toolbarData.push(userSettingsSection);
    this.toolbarData.push(companySettingsSection);

    this.setLink();
  }

  goBack() {
    this.location.back();
  }

  setLink() {
    let foundLink = undefined;
    if (history.state && this.toolbarData.length > 0) {
      this.toolbarData.forEach((x) => {
        const link = x.links.find((link) => link.template === history.state.tabName);
        if (!!link) {
          foundLink = link.name;
        }
      });
      this.selectedLink = !!foundLink ? foundLink : SettingsLinks.takeoff;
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
    this.selectedLink = event;
  }

  get settingsLink(): typeof SettingsLinks {
    return SettingsLinks;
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
    this.stateService.saveUserSettings(objectToSave);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
