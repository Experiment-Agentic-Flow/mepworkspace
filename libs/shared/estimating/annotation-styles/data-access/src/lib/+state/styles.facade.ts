import { computed, effect, Injectable, Injector } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { Store } from '@ngrx/store';
import * as StylesActions from './styles.actions';
import { StylesPartialState } from './styles.reducer';
import { stylesQuery } from './styles.selectors';

const activeStyleName_settingsKey = 'activeStyleName';

@Injectable({ providedIn: 'root' })
export class StylesFacade {
  jobStyles$ = this.store.select(stylesQuery.getJobStyles);
  jobStyles = toSignal(this.jobStyles$);

  isStylesLoaded$ = this.store.select(stylesQuery.isStylesLoaded);
  activePopupType$ = this.store.select(stylesQuery.activePopupType);
  isStyleSaving$ = this.store.select(stylesQuery.isStyleSaving);
  menuItemDisabled$ = this.store.select(stylesQuery.menuItemDisabled);
  activeStyleId$ = this.store.select(stylesQuery.getActiveStyleId);
  activeStyleId = toSignal(this.activeStyleId$);
  selectedStyleId$ = this.store.select(stylesQuery.getSelectedStyleId);

  activeStyle$ = this.store.select(stylesQuery.getActiveStyle);
  activeStyle = toSignal(this.activeStyle$);

  private readonly activeStyleName = this.store.selectSignal(stylesQuery.getActiveStyleName);

  private readonly activeStyleNameSetting = computed(
    () => this.userSettingsApi.userSettings()[activeStyleName_settingsKey]
  );

  companyStyles$ = this.store.select(stylesQuery.getCompanyStyles);
  companyStyles = toSignal(this.companyStyles$);

  layerIdForNewStyle$ = this.store.select(stylesQuery.getLayerIdForNewStyle);
  layerNameForNewStyle$ = this.store.select(stylesQuery.getLayerNameForNewStyle);

  toggleCreateStyleDialog = () => this.store.dispatch(StylesActions.toggleCreateStyleDialog());

  toggleAddCompanyStylesDialog = () => this.store.dispatch(StylesActions.toggleAddCompanyStylesDialog());

  toggleCreateStyleForLayerDialog(layerId: string, layerName: string) {
    this.store.dispatch(StylesActions.toggleCreateStyleForLayerDialog({ layerId, layerName }));
  }

  forceClosePopupDialogs = () => this.store.dispatch(StylesActions.forceClosePopupDialogs());

  constructor(
    private store: Store<StylesPartialState>,
    private licenseApi: LicenseApi,
    private applicationSettingsApi: ApplicationSettingsApi,
    private injector: Injector,
    private userSettingsApi: UserSettingsApi
  ) {
    this.loadCompanyStyles();
    this.syncActiveStyleNameWithUserSettings();
  }

  private loadCompanyStyles() {
    effect(() => {
      const licenseAccountId = this.licenseApi.licenseAccountId();
      const region = this.applicationSettingsApi.region();

      // check for licenseAccountId updates when the user is switching companies on the same region
      if (licenseAccountId && region) {
        this.store.dispatch(StylesActions.loadCompanyStyles({ region }));
      }
    });
  }

  private async syncActiveStyleNameWithUserSettings() {
    await this.userSettingsApi.loadedPromise;

    const initialUserSettings = this.userSettingsApi.userSettings();
    if (activeStyleName_settingsKey in initialUserSettings) {
      const styleName = initialUserSettings[activeStyleName_settingsKey] as string;
      this.setActiveStyleName(styleName);
    }

    effect(
      () => {
        if (this.activeStyleName() !== this.activeStyleNameSetting()) {
          this.userSettingsApi.updateUserSettings(activeStyleName_settingsKey, this.activeStyleName());
        }
      },
      { injector: this.injector }
    );
  }

  loadJobStyles(jobId: string, industry: Industry) {
    this.store.dispatch(StylesActions.loadJobStyles({ jobId, industry }));
  }

  createCompanyStyle(style: Style) {
    this.store.dispatch(StylesActions.createCompanyStyle({ style }));
  }

  createJobStyle(style: Style) {
    this.store.dispatch(StylesActions.createJobStyle({ style }));
  }

  createCompanyStyleForNewLayer(style: Style, layerId: string, layerName: string) {
    this.store.dispatch(StylesActions.createCompanyStyleForNewLayer({ style, layerId, layerName }));
  }

  createJobStyleForNewLayer(style: Style, layerId: string, layerName: string) {
    this.store.dispatch(StylesActions.createJobStyleForNewLayer({ style, layerId, layerName }));
  }

  setActiveStyle(styleId: string) {
    this.store.dispatch(StylesActions.setActiveStyle({ styleId: styleId }));
  }

  private setActiveStyleName(styleName: string) {
    this.store.dispatch(StylesActions.setActiveStyleName({ styleName }));
  }

  setSelectedStyle(styleId: string) {
    this.store.dispatch(StylesActions.setSelectedStyle({ styleId: styleId }));
  }

  clearSelectedStyle() {
    this.store.dispatch(StylesActions.clearSelectedStyle());
  }

  clearJobStyles() {
    this.store.dispatch(StylesActions.clearJobStyles());
  }

  editCompanyStyle(style: Style) {
    this.store.dispatch(StylesActions.editCompanyStyle({ style }));
  }

  editJobStyle(style: Style) {
    this.store.dispatch(StylesActions.editJobStyle({ style }));
  }

  deleteCompanyStyle() {
    this.store.dispatch(StylesActions.deleteCompanyStyle());
  }

  deleteJobStyle() {
    this.store.dispatch(StylesActions.deleteJobStyle());
  }

  addCompanyStylesToJob(styleIds: string[], jobId: string) {
    this.store.dispatch(StylesActions.addCompanyStylesToJob({ styleIds, jobId }));
  }
}
