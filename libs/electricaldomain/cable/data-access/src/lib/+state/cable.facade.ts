import { inject, Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import {
  ElectricalConnectionType,
  MaxDisconnectionTimeMode,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import * as CableActions from './cable.actions';
import {
  AllowanceType,
  CableConfig,
  CableEuroClassification,
  CableLength,
  ConduitTrunkingMaterial,
  Cpc,
  CpcOptions,
  GenericCpcConductor,
  GroupingArrangement,
  InstallationMethod,
  ReducedNeutral,
  SeparateCpcConductor,
} from './cable.models';
import * as CableSelectors from './cable.selectors';

@Injectable()
export class CableFacade {
  private readonly store = inject(Store);

  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  fetchedProjectId$ = this.store.pipe(select(CableSelectors.fetchedProjectId));
  fetchedCableId$ = this.store.pipe(select(CableSelectors.fetchedCableId));
  isLoaded$ = this.store.pipe(select(CableSelectors.isLoaded));
  fetchedCable$ = this.store.pipe(select(CableSelectors.fetchedCable));
  fetchedCableTypeOptions$ = this.store.pipe(select(CableSelectors.fetchedCableTypeOptions));
  fetchedEuroClassificationOptions$ = this.store.pipe(select(CableSelectors.fetchedEuroClassificationOptions));
  fetchedLengthOptions$ = this.store.pipe(select(CableSelectors.fetchedLengthOptions));
  fetchedInstallationMethodOptions$ = this.store.pipe(select(CableSelectors.fetchedInstallationMethodOptions));
  fetchedInGroundPropertiesOptions$ = this.store.pipe(select(CableSelectors.fetchedInGroundPropertiesOptions));
  fetchedCalculatedCd$ = this.store.pipe(select(CableSelectors.fetchedCalculatedCd));
  fetchedCalculatedCs$ = this.store.pipe(select(CableSelectors.fetchedCalculatedCs));
  fetchedConfigurationOptions$ = this.store.pipe(select(CableSelectors.fetchedConfigurationOptions));
  fetchedthermalInsulationOptions$ = this.store.pipe(select(CableSelectors.fetchedthermalInsulationOptions));
  fetchedCalculatedCi$ = this.store.pipe(select(CableSelectors.fetchedCalculatedCi));
  fetchedCalculatedCa$ = this.store.pipe(select(CableSelectors.fetchedCalculatedCa));
  fetchedSizeOptions$ = this.store.pipe(select(CableSelectors.fetchedSizeOptions));
  fetchedCableThermalSettingsOptions$ = this.store.pipe(select(CableSelectors.fetchedCableThermalSettingsOptions));
  fetchedDefaultTemperature$ = this.store.pipe(select(CableSelectors.fetchedDefaultTemperature));
  fetchedCableNeutralSettingOptions$ = this.store.pipe(select(CableSelectors.fetchedCableNeutralSettingOptions));
  fetchedComplianceRulesOptions$ = this.store.pipe(select(CableSelectors.fetchedComplianceRulesOptions));
  fetchedEarthFaultDisconnectionTimeOptions$ = this.store.pipe(
    select(CableSelectors.fetchedEarthFaultDisconnectionTimeOptions)
  );
  fetchedParallelCablesSettingsOptions$ = this.store.pipe(select(CableSelectors.fetchedParallelCablesSettingsOptions));
  regulation$ = this.store.pipe(select(CableSelectors.regulation));

  cableTypeId$ = this.store.pipe(select(CableSelectors.cableTypeId));

  groupedCablesSettings$ = this.store.pipe(select(CableSelectors.groupedCablesSettings));
  groupedCablesSettingsOptions$ = this.store.pipe(select(CableSelectors.groupedCablesSettingsOptions));

  hasDetailsValidationErrorsSignal = this.store.selectSignal(CableSelectors.selectHasDetailsValidationErrors);
  hasConnectionValidationErrorsSignal = this.store.selectSignal(CableSelectors.selectHasConnectionValidationErrors);
  hasGroupingValidationErrorsSignal = this.store.selectSignal(CableSelectors.selectHasGroupingValidationErrors);
  hasCpcValidationErrorsSignal = this.store.selectSignal(CableSelectors.selectHasCpcValidationErrors);

  inputEnabledSignal = this.store.selectSignal(CableSelectors.isInputEnabled);
  applyEnabled$ = this.store.pipe(select(CableSelectors.isApplyEnabled));
  applying$ = this.store.pipe(select(CableSelectors.isApplying));

  cableEuroClass$ = this.store.pipe(select(CableSelectors.cableEuroClass));
  neutralSizeSetting$ = this.store.pipe(select(CableSelectors.neutralSizeSetting));

  installMethod$ = this.store.pipe(select(CableSelectors.instMethod));
  cableConfig$ = this.store.pipe(select(CableSelectors.cableConfig));

  thermalSettings$ = this.store.pipe(select(CableSelectors.thermalSettings));

  length$ = this.store.pipe(select(CableSelectors.length));
  size$ = this.store.pipe(select(CableSelectors.size));

  complianceRules$ = this.store.pipe(select(CableSelectors.complianceRules));
  inGroudProperties$ = this.store.pipe(select(CableSelectors.inGroundProperties));

  thermalInsulation$ = this.store.pipe(select(CableSelectors.thermalInsulation));

  parallelCables$ = this.store.pipe(select(CableSelectors.parallelCables));

  //=============================================================================================================================

  noInGroupWithOptionsSignal = this.store.selectSignal(CableSelectors.selectNoInGroupWithOptions);

  noInParallelWithOptionsSignal = this.store.selectSignal(CableSelectors.selectNoInParallelWithOptions);

  depthOfLayWithOptionsSignal = this.store.selectSignal(CableSelectors.selectDepthOfLayWithOptions);

  overrideCdWithOptionsSignal = this.store.selectSignal(CableSelectors.selectOverrideCdWithOptions);

  distanceWithOptionsSignal = this.store.selectSignal(CableSelectors.selectDistanceWithOptions);

  overrideCiWithOptionsSignal = this.store.selectSignal(CableSelectors.selectOverrideCiWithOptions);

  overrideCgWithOptionsSignal = this.store.selectSignal(CableSelectors.selectOverrideCgWithOptions);

  spacingWithRangeOptionsSignal = this.store.selectSignal(CableSelectors.selectSpacingWithRangeOptions);

  cableLengthWithOptionsSignal = this.store.selectSignal(CableSelectors.selectCableLengthWithOptions);

  overrideDesignAllowanceWithOptionsSignal = this.store.selectSignal(
    CableSelectors.selectOverrideDesignAllowanceWithOptions
  );

  soilThermalResistivityWithOptionsSignal = this.store.selectSignal(
    CableSelectors.selectSoilThermalResistivityWithOptions
  );

  overrideCsWithOptionsSignal = this.store.selectSignal(CableSelectors.selectOverrideCsWithOptions);

  temperatureWithOptionsSignal = this.store.selectSignal(CableSelectors.selectTemperatureWithOptions);

  overrideCaWithOptionsSignal = this.store.selectSignal(CableSelectors.selectOverrideCaWithOptions);

  overriddenDesignAllowanceSignal = this.store.selectSignal(CableSelectors.overriddenDesignAllowance);

  euroClassificationSignal = this.store.selectSignal(CableSelectors.euroClassification);

  neutralCableSizeIdSignal = this.store.selectSignal(CableSelectors.neutralCableSizeId);

  sizeIdSignal = this.store.selectSignal(CableSelectors.cableSizeId);

  projectIdSignal = this.store.selectSignal(CableSelectors.projectId);

  cableIdSignal = this.store.selectSignal(CableSelectors.cableId);

  cableTypeIdSignal = this.store.selectSignal(CableSelectors.cableTypeId);

  bulkCablesSignal = this.store.selectSignal(CableSelectors.selectBulkCables);

  bulkCablesLoadedSignal = this.store.selectSignal(CableSelectors.selectBulkCablesLoaded);

  //=============================================================================================================================

  groupedNoInGroup$ = this.store.pipe(select(CableSelectors.groupedNoInGroup));
  groupedNoInGroupOpts$ = this.store.pipe(select(CableSelectors.groupedNoInGroupOpts));

  groupedIsLiableToSimLoad$ = this.store.pipe(select(CableSelectors.groupedIsSimultaneousLoad));
  groupedIsLiableToSimLoadOpts$ = this.store.pipe(select(CableSelectors.groupedIsSimultaneousLoadOpts));

  groupingArrangement$ = this.store.pipe(select(CableSelectors.groupingArrangement));
  groupingArrangementOpts$ = this.store.pipe(select(CableSelectors.groupingArrangementOpts));

  groupedNoOfSupports$ = this.store.pipe(select(CableSelectors.groupedNoOfSupports));
  groupedNoOfSupportsOpts$ = this.store.pipe(select(CableSelectors.groupedNoOfSupportsOpts));

  calculatedCg$ = this.store.pipe(select(CableSelectors.calculatedCg));
  shouldOverrideCg$ = this.store.pipe(select(CableSelectors.shouldOverrideCg));
  shouldOverrideCgOpts$ = this.store.pipe(select(CableSelectors.shouldOverrideCgOpts));
  overrideCg$ = this.store.pipe(select(CableSelectors.overrideCg));
  overrideCgOpts$ = this.store.pipe(select(CableSelectors.overrideCgOpts));
  spacing$ = this.store.pipe(select(CableSelectors.spacing));
  spacingOpts$ = this.store.pipe(select(CableSelectors.spacingOpts));
  conduitTrunkingMaterial$ = this.store.pipe(select(CableSelectors.conduitTrunkingMaterial));
  conduitTrunkingMaterialOpts$ = this.store.pipe(select(CableSelectors.conduitTrunkingMaterialOpts));
  cpc$ = this.store.pipe(select(CableSelectors.cpc));
  cpcOpts$ = this.store.pipe(select(CableSelectors.cpcOptions));
  separateCpc$ = this.store.pipe(select(CableSelectors.separateCpc));
  separateCpcOpts$ = this.store.pipe(select(CableSelectors.separateCpcOptions));
  integralCpc$ = this.store.pipe(select(CableSelectors.integralCpc));
  integralCpcOpts$ = this.store.pipe(select(CableSelectors.integralCpcOptions));
  sheathedCpc$ = this.store.pipe(select(CableSelectors.sheathedCpc));
  sheathedCpcOpts$ = this.store.pipe(select(CableSelectors.sheathedCpcOptions));
  armouredCpc$ = this.store.pipe(select(CableSelectors.armouredCpc));
  armouredCpcOpts$ = this.store.pipe(select(CableSelectors.armouredCpcOptions));
  earthCpc$ = this.store.pipe(select(CableSelectors.earthCpc));
  earthCpcOpts$ = this.store.pipe(select(CableSelectors.earthCpcOptions));
  metallicConduitCpc$ = this.store.pipe(select(CableSelectors.metallicConduitCpc));
  metallicConduitCpcOpts$ = this.store.pipe(select(CableSelectors.metallicConduitCpcOptions));
  metallicTrunkingCpc$ = this.store.pipe(select(CableSelectors.metallicTrunkingCpc));
  metallicTrunkingCpcOpts$ = this.store.pipe(select(CableSelectors.metallicTrunkingCpcOptions));
  connectionType$ = this.store.pipe(select(CableSelectors.connectionType));
  connectionTypeOptions$ = this.store.pipe(select(CableSelectors.connectionTypeOptions));

  //Dispatch Actions
  typeIdChanged(typeId: number): void {
    this.store.dispatch(CableActions.initCpc());
    console.log('Facade dispatching setCableTypeId with value:', typeId);
    this.store.dispatch(CableActions.setCableTypeId({ cableTypeId: typeId }));
  }

  euroClassChanged(euroclass: CableEuroClassification, getCblEuroClassOptsReqd: boolean): void {
    console.log('Called the "setCableEuroClassification" action');
    this.store.dispatch(CableActions.setCableEuroClassification({ cableEuroClassification: euroclass }));

    //Only get the Cable Euro class options when required i.e. when the actual Euro Class is changed.
    if (getCblEuroClassOptsReqd) {
      console.log('Called the "getCableEuroClassificationOptions" action');
      this.store.dispatch(CableActions.getCableEuroClassificationOptions({ euroClass: euroclass.euroClass }));
    }
  }

  reducedNeutralMethodUpdated(reducedNeutral: ReducedNeutral): void {
    this.store.dispatch(CableActions.setReducedNeutral({ reducedNeutral }));
  }

  reducedNeutralSizeUpdated(reducedNeutralSizeId: number): void {
    this.store.dispatch(CableActions.setReducedNeutralSizeId({ reducedNeutralSizeId }));
  }

  instMethodUpdated(installationMethod: InstallationMethod): void {
    this.store.dispatch(CableActions.initCpc());
    this.store.dispatch(CableActions.setInstallationMethod({ installationMethod }));
  }

  configUpdated(config: CableConfig): void {
    this.store.dispatch(CableActions.setConfiguration({ configuration: config }));
  }

  tempUpdated(temperature: number): void {
    console.log('Setting temperature to:', temperature);
    this.store.dispatch(CableActions.setTemperature({ temperature }));
  }

  overrideCaUpdated(overrideCa: number): void {
    console.log('Setting override to:', overrideCa);
    this.store.dispatch(CableActions.setOverrideCa({ overrideCa }));
  }

  updateShouldOverrideCa(shouldOverrideCa: boolean): void {
    this.store.dispatch(CableActions.setShouldOverrideCa({ shouldOverrideCa }));
  }

  updateConnectionType(connectionType: ElectricalConnectionType): void {
    this.store.dispatch(CableActions.setConnectionType({ connectionType }));
  }

  updateCableLength(length: number): void {
    this.store.dispatch(CableActions.setCableLength({ length }));
  }

  updateOverrideDesignAllowance(overrideDesignAllowance: number): void {
    this.store.dispatch(CableActions.setOverrideDesignAllowance({ overrideDesignAllowance }));
  }

  updateShouldOverrideDesignAllowance(shouldOverrideDesignAllowance: boolean): void {
    this.store.dispatch(CableActions.setShouldOverrideDesignAllowance({ shouldOverrideDesignAllowance }));
  }

  updateOverrideDesignAllowanceType(overrideDesignAllowanceType: AllowanceType): void {
    this.store.dispatch(CableActions.setOverrideDesignAllowanceType({ overrideDesignAllowanceType }));
  }

  updateSizeIsAuto(isSizeAuto: boolean): void {
    this.store.dispatch(CableActions.setSizeIsAuto({ sizeIsAuto: isSizeAuto }));
  }

  updateSizeId(sizeId: number): void {
    this.store.dispatch(CableActions.setSizeId({ sizeId }));
  }

  updateComplies201204(doesComply: boolean): void {
    this.store.dispatch(CableActions.setCompliesTo5226201Or5226204({ compliesTo5226201Or5226204: doesComply }));
  }

  updateComplies202203(doesComply: boolean): void {
    this.store.dispatch(CableActions.setCompliesTo5226202Or5226203({ compliesTo5226202Or5226203: doesComply }));
  }

  updateComplies204(doesComply: boolean): void {
    this.store.dispatch(CableActions.setCompliesTo5226204({ compliesTo5226204: doesComply }));
  }

  depthOfLayUpdated(dol: number): void {
    this.store.dispatch(CableActions.setDepthOfLay({ depthOfLay: dol }));
  }

  overrideCdUpdated(overrideCd: number): void {
    this.store.dispatch(CableActions.setOverrideCd({ overrideCd }));
  }

  updateShouldOverrideCd(shouldOverrideCd: boolean): void {
    this.store.dispatch(CableActions.setShouldOverrideCd({ shouldOverrideCd }));
  }

  soilThermalResUpdated(str: number): void {
    this.store.dispatch(CableActions.setSoilThermalResistivity({ soilThermalResistivity: str }));
  }

  overrideCsUpdated(overrideCs: number): void {
    this.store.dispatch(CableActions.setOverrideCs({ overrideCs }));
  }

  updateShouldOverrideCs(shouldOverrideCs: boolean): void {
    this.store.dispatch(CableActions.setShouldOverrideCs({ shouldOverrideCs }));
  }

  distanceUpdated(distance: number): void {
    this.store.dispatch(CableActions.setDistance({ distance }));
  }

  overrideCiUpdated(overrideCi: number): void {
    this.store.dispatch(CableActions.setOverrideCi({ overrideCi }));
  }

  updateShouldOverrideCi(shouldOverrideCi: boolean): void {
    this.store.dispatch(CableActions.setShouldOverrideCi({ shouldOverrideCi }));
  }

  updateParallelCable(noInParallel: number) {
    this.store.dispatch(CableActions.setNoInParallel({ noInParallel }));
  }

  updateSpacedMoreThanTwo(isSpacedMoreThanTwo: boolean): void {
    this.store.dispatch(CableActions.setIsSpacedMoreThanTwo({ isSpacedMoreThanTwo }));
  }

  updateNoInGroup(noInGroup: number): void {
    this.store.dispatch(CableActions.setNoGroupedCircuits({ noGroupedCircuits: noInGroup }));
  }

  updateIsSimLoad(isSimLoad: boolean): void {
    this.store.dispatch(CableActions.setLiableToSimOverload({ isLiableToSimOverload: isSimLoad }));
  }

  updateGrpArrangement(grpArrangement: GroupingArrangement): void {
    this.store.dispatch(CableActions.setGroupingArrangement({ groupingArrangement: grpArrangement }));
  }

  updateNoOfSupports(noOfSupports: number): void {
    this.store.dispatch(CableActions.setNoOfSupports({ noOfSupports }));
  }

  updateShouldOverrideCg(shouldOverrideCg: boolean): void {
    this.store.dispatch(CableActions.setShouldOverrideCg({ shouldOverrideCg }));
  }

  updateOverrideCg(overrideCg: number): void {
    this.store.dispatch(CableActions.setOverrideCg({ overrideCg }));
  }

  updateSpacing(spacing: number): void {
    this.store.dispatch(CableActions.setSpacing({ spacing }));
  }

  updateSeparateCpc(cpc: SeparateCpcConductor): void {
    this.store.dispatch(CableActions.setSeparateCpc({ separateCpc: cpc }));
  }

  updateIntegralCpc(cpc: GenericCpcConductor): void {
    this.store.dispatch(CableActions.setIntegralCpc({ integralCpc: cpc }));
  }

  updateArmouredCpc(cpc: GenericCpcConductor): void {
    this.store.dispatch(CableActions.setArmouredCpc({ armouredCpc: cpc }));
  }

  updateSheathedCpc(cpc: GenericCpcConductor): void {
    this.store.dispatch(CableActions.setSheathedCpc({ sheathedCpc: cpc }));
  }

  updateEarthCpc(cpc: GenericCpcConductor): void {
    this.store.dispatch(CableActions.setEarthCpc({ earthCpc: cpc }));
  }

  updateEarthFaultDisconnectionLimit(maxDisconnectionTimeMode: MaxDisconnectionTimeMode): void {
    this.store.dispatch(
      CableActions.setMaxDisconnectionTimeMode({ maxDisconnectionTimeMode: maxDisconnectionTimeMode })
    );
  }

  updateMetallicTrunkingCpc(cpc: GenericCpcConductor): void {
    this.store.dispatch(CableActions.setMetallicTrunkingCpc({ metallicTrunkingCpc: cpc }));
  }

  updateMetallicConduitCpc(cpc: GenericCpcConductor): void {
    this.store.dispatch(CableActions.setMetallicConduitCpc({ metallicConduitCpc: cpc }));
  }

  updateCndTrnkMat(cndTrnkMat: ConduitTrunkingMaterial): void {
    this.store.dispatch(CableActions.initCpc());
    this.store.dispatch(CableActions.updateConduitTrunkingMaterial({ ctMat: cndTrnkMat }));
  }

  updateDetailsValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {
    this.store.dispatch(
      CableActions.validityChecked({
        isValid: isValid,
        validationSection: 'Details',
        validationGroup: validationGroup,
        controlName: controlName,
      })
    );
  }

  updateConnectionValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {
    this.store.dispatch(
      CableActions.validityChecked({
        isValid: isValid,
        validationSection: 'Connection',
        validationGroup: validationGroup,
        controlName: controlName,
      })
    );
  }

  updateGroupingValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {
    this.store.dispatch(
      CableActions.validityChecked({
        isValid: isValid,
        validationSection: 'Grouping',
        validationGroup: validationGroup,
        controlName: controlName,
      })
    );
  }

  updateCpcValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {
    this.store.dispatch(
      CableActions.validityChecked({
        isValid: isValid,
        validationSection: 'CPC',
        validationGroup: validationGroup,
        controlName: controlName,
      })
    );
  }

  getBulkCables(projectId: string): void {
    this.store.dispatch(CableActions.getBulkCables({ projectId }));
  }

  isSepAndIntChecked(cpc: Cpc, cpcOpts: CpcOptions): boolean {
    return (
      (cpcOpts.separateConductor?.isUsed.available ? cpc.separateConductor?.isUsed! : false) &&
      (cpcOpts.integralConductor?.isUsed.available ? cpc.integralConductor?.isUsed! : false)
    );
  }

  areNoneChecked(cpc: Cpc, cpcOpts: CpcOptions): boolean {
    return (
      (cpcOpts.armouredConductor?.isUsed.available! ? !cpc.armouredConductor?.isUsed! : true) &&
      (cpcOpts.earthConductor?.isUsed.available! ? !cpc.earthConductor?.isUsed! : true) &&
      (cpcOpts.integralConductor?.isUsed.available! ? !cpc.integralConductor?.isUsed! : true) &&
      (cpcOpts.metallicConduit?.isUsed.available! ? !cpc.metallicConduit?.isUsed! : true) &&
      (cpcOpts.metallicTrunking?.isUsed.available! ? !cpc.metallicTrunking?.isUsed! : true) &&
      (cpcOpts.separateConductor?.isUsed.available! ? !cpc.separateConductor?.isUsed! : true) &&
      (cpcOpts.sheathedConductor?.isUsed.available! ? !cpc.sheathedConductor?.isUsed! : true)
    );
  }
}
