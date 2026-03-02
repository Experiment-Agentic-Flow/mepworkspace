import { Location } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, Signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserCompanySettingsFeatures } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PerformanceSettings,
  PolarSettings,
  SettingsSection,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { Observable } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../featureFlags';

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
  userSettings$ = this.sharedUserCompanySettingsFacade.userCompanySettings$;
  popupVisible: boolean;
  private readonly isTruEst_DEV_Company_Details: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_Company_Details
  );
  private router = inject(ActivatedRoute);

  constructor(
    private sharedUserCompanySettingsFacade: SharedUserCompanySettingsFacade,
    private location: Location,
    private readonly userSettingsApi: UserSettingsApi,
    private featureFlagsApi: FeatureFlagsApi,
    private userCompanySettingsFeatures: UserCompanySettingsFeatures,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures
  ) {}

  ngOnInit() {
    let companySettingsSection: SettingsSection = { name: 'canvasSettings.companySettings', links: [] };
    let userSettingsSection: SettingsSection = { name: 'canvasSettings.userSettings', links: [] };

    this.canvasSettings$ = this.userSettings$.pipe(
      takeWhile(() => this.alive),
      map((userSettings) => userSettings?.canvasSettings)
    );
    this.canvasSettings$.pipe(takeWhile(() => this.alive)).subscribe((canvasSettings) => {
      this.canvasSettingsData = canvasSettings;
      this.polarSettingsData = canvasSettings?.polarSettings;
    });
    this.userSettings$.pipe(takeWhile(() => this.alive)).subscribe((userSettings) => {
      this.performanceSettingsData = userSettings?.performanceSettings;
      this.keyboardShortcuts = userSettings?.keyboardShortcuts;
    });

    userSettingsSection.links.push({
      template: 'canvasSettings',
      name: 'takeoff',
      dataProductId: 'userSettingsTakeoffLink',
    });

    if (this.isTruEst_DEV_Company_Details() && this.userCompanySettingsFeatures.companyDetails()) {
      companySettingsSection.links.push({
        template: 'companyDetails',
        name: 'companyDetails',
        dataProductId: 'companySettingsDetailsLink',
      });
    }

    companySettingsSection.links.push({
      template: 'scalesList',
      name: 'scales',
      dataProductId: 'companySettingsScalesLink',
    });
    companySettingsSection.links.push({
      template: 'customSymbolPoints',
      name: 'canvasSettings.customSymbolPoints',
      dataProductId: 'companySettingsSymbolPointsLink',
    });

    companySettingsSection.links.push({
      template: 'stylesList',
      name: 'canvasSettings.stylesSettings',
      dataProductId: 'companySettingsStylesLink',
    });

    companySettingsSection.links.push({
      template: 'layerTemplates',
      name: 'canvasSettings.layerTemplatesSettings',
      dataProductId: 'companySettingsLayerTemplatesLink',
    });

    if (this.sharedGraphicalTakeoffFeatures.aiSymbolLibrary()) {
      companySettingsSection.links.push({
        template: 'aiSymbolLibrary',
        name: 'aiSymbolLibrary',
        dataProductId: 'companySettingsAiSymbolLibraryLink',
      });
    }

    userSettingsSection.links.push({
      template: 'keyboardShortcuts',
      name: 'keyboardShortcutsSettings.keyboardShortcuts',
      dataProductId: 'userSettingsKeyboardShortcutsLink',
    });
    userSettingsSection.links.push({
      template: 'performance',
      name: 'performanceSettings.performance',
      dataProductId: 'userSettingsPerformanceLink',
    });

    this.settingsToolbarSections.push(userSettingsSection);
    this.settingsToolbarSections.push(companySettingsSection);

    this.setSelectedSettingLink();

    this.router.queryParams.pipe(take(1)).subscribe((params) => {
      if (params['section']) {
        this.selectedSettingLink = params['section'];
      }
    });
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

  onCanvasSettingsChanged(event: { value: { canvasSettings: Partial<CanvasSettings> } }) {
    const updatedCanvasSettings = { ...this.canvasSettingsData, ...event.value?.canvasSettings };

    this.updateUserSettings('canvasSettings', updatedCanvasSettings);
  }

  onMaximumZoomLevelChanged(value: number) {
    this.updateUserSettings('canvasSettings', {
      ...this.canvasSettingsData,
      maxZoomLevel: Number(value),
    });
  }

  onPolarSettingsChanged(event: { value: { polarSettings: PolarSettings } }) {
    this.updateUserSettings('canvasSettings.polarSettings', event.value?.polarSettings);
  }

  onPerformanceSettingsChanged(event) {
    this.updateUserSettings('performanceSettings', event.value?.performanceSettings);
  }

  onSaveKeyboardShortcuts({ keyboardShortcuts }) {
    this.updateUserSettings('keyboardShortcuts', keyboardShortcuts);
  }

  private updateUserSettings(propertyKey: string, propertyValue: any) {
    this.userSettingsApi.updateUserSettings(propertyKey, propertyValue, {
      success: 'settings.canvasSettings.saveUserAppSettingsSuccess',
      error: 'settings.canvasSettings.updateUserAppSettingsError',
    });
  }

  onSelectSetting(event: any) {
    this.selectedSettingLink = event;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
