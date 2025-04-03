import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PerformanceSettings,
  PolarSettings,
  SettingsSection,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

@Component({
  selector: 'mep-settings-management',
  templateUrl: './settings-management.component.html',
  styleUrls: ['./settings-management.component.scss'],
  standalone: false,
})
export class SettingsManagementComponent implements OnInit, OnDestroy {
  alive = true;
  canvasSettings$: Observable<CanvasSettings>;
  canvasSettingsData: CanvasSettings;
  polarSettingsData: PolarSettings;
  performanceSettingsData: PerformanceSettings;
  keyboardShortcuts: KeyboardShortcuts;
  settingsToolbarSections: SettingsSection[] = [];
  selectedSettingLink: string;
  userSettings$: Observable<any>;

  popupVisible: boolean;

  constructor(
    private stateService: StateService,
    private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade,
    private location: Location,
    private userSettingsApi: UserSettingsApi,
  ) {
    this.userSettings$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$;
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
      this.polarSettingsData = canvasSettings?.polarSettings;
    });
    this.userSettings$.pipe(takeWhile(() => this.alive)).subscribe((userSettings) => {
      this.performanceSettingsData = userSettings?.performanceSettings;
      this.keyboardShortcuts = userSettings?.keyboardShortcuts;
    });

    this.stateService.enableAddersElevationFeature$
      .pipe(takeWhile(() => this.alive))
      .subscribe((enableAddersElevationFeature) => {
        if (enableAddersElevationFeature) {
          userSettingsSection.links.push({ template: 'canvasSettings', name: 'takeoff' });
        }
      });

    companySettingsSection.links.push({ template: 'scalesList', name: 'scales', dataProductAttribute: 'scalesTab' });
    companySettingsSection.links.push({
      template: 'customSymbolPoints',
      name: 'canvasSettings.customSymbolPoints',
      dataProductAttribute: 'symbolPointsTab',
    });

    companySettingsSection.links.push({
      template: 'stylesList',
      name: 'canvasSettings.stylesSettings',
      dataProductAttribute: 'stylesTab',
    });

    companySettingsSection.links.push({
      template: 'layerTemplates',
      name: 'canvasSettings.layerTemplatesSettings',
      dataProductAttribute: 'layerTemplatesTab',
    });

    userSettingsSection.links.push({
      template: 'keyboardShortcuts',
      name: 'keyboardShortcutsSettings.keyboardShortcuts',
    });
    userSettingsSection.links.push({ template: 'performance', name: 'performanceSettings.performance' });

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
      this.settingsToolbarSections.forEach((x) => {
        const link = x.links.find((link) => link.template === history.state.tabName);
        if (!!link) {
          foundLink = link.name;
        }
      });
      this.selectedSettingLink = !!foundLink ? foundLink : 'takeoff';
    }
  }

  onCanvasSettingsChanged(event) {
    this.userSettingsApi.updateUserSettings('canvasSettings', event.value?.canvasSettings);
  }

  onMaximumZoomLevelChanged(value: number) {
    this.userSettingsApi.updateUserSettings('canvasSettings', {
      ...this.canvasSettingsData,
      maxZoomLevel: value,
    });
  }

  onPolarSettingsChanged(event) {
    this.userSettingsApi.updateUserSettings('canvasSettings.polarSettings', event.value?.polarSettings);
  }

  onPerformanceSettingsChanged(event) {
    this.userSettingsApi.updateUserSettings('performanceSettings', event.value?.performanceSettings);
  }

  onSaveKeyboardShortcuts({ keyboardShortcuts }) {
    this.userSettingsApi.updateUserSettings('keyboardShortcuts', keyboardShortcuts);
  }

  onSelectSetting(event: any) {
    this.selectedSettingLink = event;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
