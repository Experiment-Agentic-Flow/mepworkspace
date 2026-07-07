import { CommonModule } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, OnDestroy, OnInit, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { BulkEditApplyService, BulkEditColumnOptions, BulkEditFacade, BulkEditFilterProviderService, BulkEditGridOptions, DesignAllowance, DisplayableComplianceRules, DisplayableViewCable, NumberValidation, ViewCablePatch } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { CableEuroClassification, CableSizeOptions, ComplianceRule, InstallationMethodSelectionOption, NeutralSizeConductorOptions, ReducedNeutral, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { getNumberOfCircuitsPerSupport, MaxDisconnectionTimeMode } from '@hcworkspace/electricaldomain/common/data-access';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import CustomStore from 'devextreme/data/custom_store';
import { EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { firstValueFrom } from 'rxjs';
import { filter, map, pairwise, skipWhile, take } from 'rxjs/operators';
import { mapExtraColumnsToGridOptions } from '../../utils/extraInfo.utils';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { getConnectionTypeColumn, setupConnectionTypeEditorOptions } from '../common/bulkedit-connectiontype-helper';
import { decodeEarthFaultValue, encodeEarthFaultValue, getEarthFaultColumn, setupEarthFaultEditorOptions } from '../common/bulkedit-earthfault-helper';
import { createLookupFilterExpression, validateNumber } from '../common/helper';
import { getCpcColumn } from './cpc/bulkedit-cpc-helper';
import { getDesignAllowanceColumn, getTotalLengthColumn } from './designAllowance/bulkedit-designallowance-helper';

@Component({
  selector: 'ed-bulkedit-cable',
  imports: [CommonModule, TranslocoDirective, DxDataGridModule, BulkEditGridComponent],
  templateUrl: './bulkedit-cable.component.html',
  styleUrls: ['./bulkedit-cable.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditCableComponent implements OnInit, OnDestroy {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly applyService = inject(BulkEditApplyService);
  private readonly filterProvider = inject(BulkEditFilterProviderService);
  private readonly translocoService = inject(TranslocoService);

  bulkCablesSignal = this.bulkEditFacade.bulkCablesSignal;
  bulkCablesLoadedSignal = this.bulkEditFacade.bulkCablesLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  private extraColumnsSignal = this.bulkEditFacade.extraColumnsSignal;
  private extraColumnsValuesSignal = this.bulkEditFacade.extraColumnsValuesSignal;

  bulkEditGrid = viewChild(BulkEditGridComponent);
  // Track selected row keys for multi-edit propagation
  selectedRowKeys = signal<string[]>([]);

  bulkEditFilter: string[] | undefined = undefined;

  /**
   * True when any background operation (batch update or batch apply)
   * is in progress. Used to lock the grid and prevent edits.
   */
  readonly gridLocked = computed(() =>
    this.bulkEditFacade.batchUpdatingSignal() || this.bulkEditFacade.batchApplyingSignal()
  );

  readonly gridLoadingMessage = computed(() => {
    if (this.bulkEditFacade.batchUpdatingSignal()) return this.translocoService.translate('bulkedit.window.updatingState');
    if (this.bulkEditFacade.batchApplyingSignal()) return this.translocoService.translate('bulkedit.window.applyingState');
    return false as const;
  });
  
  /**
   * Columns that support multi-edit propagation to other selected rows.
   */
    private readonly multiEditColumns = ['name', 'description', 'cableTypeId', 'installationMethodId', 'euroClassification', 'cpc', 'connectionType',
    'cableNeutralSettingValue', 'length', 'designAllowance', 'temperature', 'distance', 'ciMode', 'ciOverride', 'sizeValue', 'earthFaultValue',
    'compliesTo5226201Or5226204', 'compliesTo5226202Or5226203', 'compliesTo5226204', 'depthOfLay', 'biccThermalResistivityValue', 'groundThermalResistivityValue',
    'configurationValue', 'conduitTrunkingMaterialValue', 'noInParallel', 'isSpacedMoreThanTwo', 'noInGroup', 'groupingArrangementValue',
    'noOfSupports', 'spacing'] as const;

  /**
   * Observable of rowOptions — only needed for the CustomStore's async load().
   * Signals can't be awaited, so we convert once here.
   */
  private rowOptions$ = toObservable(this.bulkEditFacade.rowOptionsSignal);
  private readonly batchUpdating$ = toObservable(this.bulkEditFacade.batchUpdatingSignal);
  private readonly batchApplying$ = toObservable(this.bulkEditFacade.batchApplyingSignal);

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  constructor() {
    /**
     * In order to wire up the filter provider, we need to request the filter and subscribe to the observable which gets updated when the filter is provided.
     * The BulkEditFilterProviderService handles the logic of whether to actually wait for the filter or not based on the query param, so we can call requestFilter unconditionally here.
     */
    this.filterProvider.requestFilter("cable");
    this.filterProvider.filter$.pipe(takeUntilDestroyed()).subscribe((filter) => {
      this.bulkEditFilter = filter?.include as string[] | undefined;
      // Only call the API when it should wait for the filter and we have received the filter signal. If shouldWaitForFilter is false, it means we are not waiting for a filter and can call the API immediately on init (see ngOnInit).
      // If shouldWaitForFilter is true but we haven't received the filter signal yet, we should not call the API until we receive the signal to avoid calling the API with an incomplete filter.
      if (this.projectId && this.filterProvider.shouldWaitForFilter && !this.isWaitingForFilterSignal()) {
        this.bulkEditFacade.getBulkCables(this.projectId, this.bulkEditFilter);
      }
    });
    /* 
      Observe the batchApplyingSignal transition from true → false to know when the batch apply has completed 
      and repaint the grid to reflect any changes from the batch apply.
    */
    this.batchApplying$
      .pipe(
        pairwise(),
        filter(([prev, curr]) => prev === true && curr === false),
        takeUntilDestroyed()
      )
      .subscribe(() => this.bulkEditGrid()?.repaint());
  }

  /**
   * Build a lookup map: cableTypeId → display string, from ALL cached row options.
   * This allows the grid to resolve a numeric cableTypeId to a readable label
   * even when the row is not actively selected/edited.
   */
  private cableTypeLookupMap = computed(() => {
    const allRowOptions = this.bulkEditFacade.rowOptionsSignal();
    const lookupMap = new Map<number, string>();

    for (const cableId of Object.keys(allRowOptions)) {
      const opts = allRowOptions[cableId]?.options?.cableType?.id?.availableOptions;
      if (!opts) continue;
      for (const opt of opts) {
        if (!lookupMap.has(opt.value)) {
          lookupMap.set(opt.value, this.formatCableTypeDisplay(opt.description, opt.material, opt.codes));
        }
      }
    }
    return lookupMap;
  });

  gridDataSource = computed(() =>
    this.bulkCablesSignal().map((cable) => {
      const cableId = cable.id ?? '';
      const rowOptions = this.bulkEditFacade.rowOptionsSignal()[cableId];
      const groundThermalResistivityAvailable = this.isGroundThermalResistivityAvailable(cable, rowOptions);
      const biccThermalResistivityAvailable = this.isBiccThermalResistivityAvailable(cable, rowOptions);

      return ({
      // TODO
      // TODO: add more properties
      // TODO
      id: cableId,
      name: cable.name ?? '',
      description: cable.description ?? '',

      // Store the numeric cable type ID for lookup-based editing
      cableTypeId: cable.cableType?.id ?? null,
      cableTypeDescription: cable.cableTypeDisplayName?.descriptionDisplayName ?? '',
      cableTypeMaterial: cable.cableTypeDisplayName?.materialDisplayName ?? '',
      cableTypeCodes: cable.cableTypeDisplayName?.codesDisplayName ?? '',

      // Store the numeric installation method ID for lookup-based editing
      installationMethodId: cable.installationMethod?.id ?? null,
      installationMethodDescription: cable.installationMethodDisplayName ?? '',

      // Store the connectionType for lookup-based editing
      connectionType: cable.connectionType ?? null,
      connectionTypeDisplay: cable.connectionTypeDisplayName ?? '',

      //Euro Classification
      euroClassification: cable.euroClassification ?? null,
  
      euroClassificationDisplay: (() => {
        const undefinedString = this.translocoService.translate('bulkedit.cable.euroClass.undefined');
        const dpNameParts = [
          cable.euroClassificationDisplayName?.euroClassDisplayName,
          cable.euroClassificationDisplayName?.smokeProductionDisplayName,
          cable.euroClassificationDisplayName?.flamingDropletsDisplayName,
          cable.euroClassificationDisplayName?.acidityDisplayName,
        ].filter((v): v is string => v !== null && v !== undefined && v !== '' && v !== undefinedString);
        return dpNameParts.length > 0 ? dpNameParts.join(', ') : undefinedString;
      })(),
  

      //Cpc
      cpc: cable.cpc ?? null,
      cpcDisplayName: cable.cpcDisplayName ?? null,
      calculatedSeparateCpcSizeDisplay: cable.displayableCableCalculation?.calculatedSeparateCpcSizeDisplayName ?? null,

      length: cable.cableLength?.length ?? null,
      lengthValidation: cable.cableLengthDisplayName?.lengthValidation ?? null,
      designAllowance: { overrideDesignAllowance: cable.cableLength?.overrideDesignAllowance ?? null,
                         overrideDesignAllowanceType: cable.cableLength?.overrideDesignAllowanceType ?? null,
                         shouldOverrideDesignAllowance: cable.cableLength?.shouldOverrideDesignAllowance ?? false 
                       } as DesignAllowance,              
      isThermalSettingsAvailable: cable.cableThermalSettingsDisplayName?.available ?? false,
      isInGroundDisplay: (cable.cableThermalSettingsDisplayName?.available ?? false)
        ? (cable.cableThermalSettingsDisplayName?.isInGround === true
          ? this.translocoService.translate('bulkedit.cable.thermalSettings.ground')
          : this.translocoService.translate('bulkedit.cable.thermalSettings.air'))
        : null,
      temperature: (cable.cableThermalSettingsDisplayName?.available ?? false)
        ? cable.cableThermalSettings?.temperature ?? null 
        : null,
      temperatureValidation: cable.cableThermalSettingsDisplayName?.temperatureValidation ?? null,

      // Composite size value for the dropdown: "auto" or "id:{sizeId}"
      sizeValue: this.encodeCableSizeValue(cable),
      sizeDisplay: cable.sizeDisplayName ?? '',
      calculatedPhaseSizeDisplay: cable.displayableCableCalculation?.calculatedPhaseSizeDisplayName ?? null,

      // Composite neutral setting value for the dropdown
      cableNeutralSettingValue: this.encodeCableNeutralValue(cable),
      cableNeutralSettingDisplay: this.getCableNeutralDisplay(cable),
      // Whether the neutral setting is available for this cable
      cableNeutralSettingAvailable: cable.cableNeutralSettingDisplayName?.available ?? false,
      calculatedNeutralSizeDisplay: cable.displayableCableCalculation?.calculatedNeutralSizeDisplayName ?? null,

      depthOfLay: (cable.displayableInGroundProperties?.depthOfLayAvailable ?? false)
        ? cable.inGroundProperties?.depthOfLay ?? null
        : null,
      depthOfLayAvailable: cable.displayableInGroundProperties?.depthOfLayAvailable ?? false,
      depthOfLayValidation: cable.displayableInGroundProperties?.depthOfLayValidation ?? null,
      biccThermalResistivityValue: biccThermalResistivityAvailable
        ? (cable.inGroundProperties?.soilThermalResistivity ?? null)
        : null,
      biccThermalResistivityAvailable,
      groundThermalResistivityValue: groundThermalResistivityAvailable
        ? (cable.inGroundProperties?.soilThermalResistivity ?? null)
        : null,
      groundThermalResistivityAvailable,

      isThermalInsulationAvailable: cable.displayableCableThermalInsulation?.available ?? false,
      distance: cable.thermalInsulation?.distance ?? null,
      distanceValidation: cable.displayableCableThermalInsulation?.distanceValidation ?? null,
      // Ci (thermal insulation correction factor)
      ciMode: (cable.displayableCableThermalInsulation?.available ?? false)
        ? (cable.thermalInsulation?.shouldOverrideCi ?? null)
        : null,
      ciOverride: (cable.displayableCableThermalInsulation?.available ?? false)
        ? (cable.thermalInsulation?.overrideCi ?? null)
        : null,
      ciOverrideValidation: cable.displayableCableThermalInsulation?.overrideCiValidation ?? null,

      // Composite earth fault disconnection time value for the dropdown: "auto" or "fixed:{time}"
      earthFaultValue: encodeEarthFaultValue(cable.earthFaultDisconnectionTime),
      earthFaultDisplay: cable.earthFaultDisconnectionTime?.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto
        ? (cable.earthFaultDisconnectionTimeDisplayName?.maxDisconnectionTimeModeDisplayName ?? '')
        : (cable.earthFaultDisconnectionTimeDisplayName?.disconnectionTimeDisplayNameValue ?? ''),

      availableInCeilingsOrFloors: cable.displayableComplianceRules?.availableInCeilingsOrFloors ?? false,
      compliesTo5226201Or5226204: (cable.displayableComplianceRules?.availableInCeilingsOrFloors ?? false)
        ? cable.complianceRules?.concealedInCeilingsOrFloorsComplianceRule?.compliesTo5226201Or5226204 === true
        : null,
      availableInWallsOrPartitions: cable.displayableComplianceRules?.availableInWallsOrPartitions ?? false,
      compliesTo5226202Or5226203: (cable.displayableComplianceRules?.availableInWallsOrPartitions ?? false)
        ? cable.complianceRules?.concealedInWallsOrPartitionsComplianceRule?.compliesTo5226202Or5226203 === true
        : null,
      compliesTo5226204: (cable.displayableComplianceRules?.availableInWallsOrPartitions ?? false)
        ? cable.complianceRules?.concealedInWallsOrPartitionsComplianceRule?.compliesTo5226204 === true
        : null,
      complianceRulesResult: this.getComplianceRulesResult(
        cable.displayableComplianceRules,
        cable.complianceRules
      ),

      configurationValue: (cable.displayableConfiguration?.available ?? false)
        ? (cable.configuration ?? null)
        : null,
      configurationDisplay: cable.displayableConfiguration?.configurationDisplayName ?? '',
      configurationAvailable: cable.displayableConfiguration?.available ?? false,

      conduitTrunkingMaterialValue: (cable.displayableConduitTrunkingMaterial?.available ?? false)
        ? (cable.conduitTrunkingMaterial ?? null)
        : null,
      conduitTrunkingMaterialDisplay: cable.displayableConduitTrunkingMaterial?.conduitTrunkingMaterialDisplayName ?? '',
      conduitTrunkingMaterialAvailable: cable.displayableConduitTrunkingMaterial?.available ?? false,

      // Parallel Cables Settings
      noInParallel: cable.parallelCablesSettings?.noInParallel ?? null,
      noInParallelValidation: cable.displayableParallelCablesSettings?.noInParallelValidation ?? null,
      isSpacedMoreThanTwo: (cable.displayableParallelCablesSettings?.isSpacedMoreThanTwoAvailable ?? false)
        ? cable.parallelCablesSettings?.isSpacedMoreThanTwo === true
        : null,
      isSpacedMoreThanTwoAvailable: cable.displayableParallelCablesSettings?.isSpacedMoreThanTwoAvailable ?? false,

      // Grouped Cables Settings
      noInGroup: cable.groupedCablesSettings?.noInGroup ?? null,
      noInGroupValidation: cable.displayableGroupedCablesSettings?.noInGroupValidation ?? null,
      groupingArrangementValue: (cable.displayableGroupedCablesSettings?.groupingArrangementAvailable ?? false)
        ? (cable.groupedCablesSettings?.groupingArrangement ?? null)
        : null,
      groupingArrangementDisplay: cable.displayableGroupedCablesSettings?.groupingArrangementDisplayName ?? '',
      groupingArrangementAvailable: cable.displayableGroupedCablesSettings?.groupingArrangementAvailable ?? false,
      noOfSupports: (cable.displayableGroupedCablesSettings?.noOfSupportsAvailable ?? false)
        ? (cable.groupedCablesSettings?.noOfSupports ?? null)
        : null,
      noOfSupportsAvailable: cable.displayableGroupedCablesSettings?.noOfSupportsAvailable ?? false,
      numberOfSupportsPerGroup: (cable.displayableGroupedCablesSettings?.noOfSupportsAvailable ?? false)
        ? getNumberOfCircuitsPerSupport(cable.groupedCablesSettings?.noOfSupports ?? null, cable.groupedCablesSettings?.noInGroup ?? null, "N/A")
        : '',
      spacing: (cable.displayableGroupedCablesSettings?.spacingModeSelectionAvailable ?? false)
        ? (cable.groupedCablesSettings?.spacing ?? null)
        : null,
      spacingModeSelectionAvailable: cable.displayableGroupedCablesSettings?.spacingModeSelectionAvailable ?? false,
      // Spread extra column values for this cable row (keyed by column name)
      ...(this.extraColumnsValuesSignal()?.[cableId] ?? {}),
    });
    })
  );

  readonly showBiccThermalResistivityColumn = computed(() =>
    this.gridDataSource().some((row) => row.biccThermalResistivityAvailable === true)
  );

  readonly showGroundThermalResistivityColumn = computed(() =>
    this.gridDataSource().some((row) => row.groundThermalResistivityAvailable === true)
  );

  private readonly columnStrings = {
    name: this.translocoService.translate('bulkedit.cable.columns.name'),
    description: this.translocoService.translate('bulkedit.cable.columns.description'),
    cableTypeId: this.translocoService.translate('bulkedit.cable.columns.cableTypeId'),
    installationMethodId: this.translocoService.translate('bulkedit.cable.columns.installationMethodId'),
    euroClassification: this.translocoService.translate('bulkedit.cable.columns.euroClassification'),
    sizeValue: this.translocoService.translate('bulkedit.cable.columns.sizeValue'),
    configurationValue: this.translocoService.translate('bulkedit.cable.columns.configurationValue'),
    conduitTrunkingMaterialValue: this.translocoService.translate('bulkedit.cable.columns.conduitTrunkingMaterialValue'),
    depthOfLay: this.translocoService.translate('bulkedit.cable.columns.depthOfLay'),
    soilThermalResistivityGroup: this.translocoService.translate('bulkedit.cable.columns.soilThermalResistivityGroup'),
    biccThermalResistivityValue: this.translocoService.translate('bulkedit.cable.columns.biccThermalResistivityValue'),
    groundThermalResistivityValue: this.translocoService.translate('bulkedit.cable.columns.groundThermalResistivityValue'),
    isInGroundDisplay: this.translocoService.translate('bulkedit.cable.columns.isInGroundDisplay'),
    temperature: this.translocoService.translate('bulkedit.cable.columns.temperature'),
    earthFaultValue: this.translocoService.translate('bulkedit.cable.columns.earthFaultValue'),
    distance: this.translocoService.translate('bulkedit.cable.columns.distance'),
    ciMode: this.translocoService.translate('bulkedit.cable.columns.ciMode'),
    ciOverride: this.translocoService.translate('bulkedit.cable.columns.ciOverride'),
    cableNeutralSettingValue: this.translocoService.translate('bulkedit.cable.columns.cableNeutralSettingValue'),
    connectionType: this.translocoService.translate('bulkedit.cable.columns.connectionType'),
    compliesTo5226201Or5226204: this.translocoService.translate('bulkedit.cable.columns.compliesTo5226201Or5226204'),
    compliesTo5226202Or5226203: this.translocoService.translate('bulkedit.cable.columns.compliesTo5226202Or5226203'),
    compliesTo5226204: this.translocoService.translate('bulkedit.cable.columns.compliesTo5226204'),
    complianceRulesResult: this.translocoService.translate('bulkedit.cable.columns.complianceRulesResult'),
    length: this.translocoService.translate('bulkedit.cable.columns.length'),
    noInParallel: this.translocoService.translate('bulkedit.cable.columns.noInParallel'),
    isSpacedMoreThanTwo: this.translocoService.translate('bulkedit.cable.columns.isSpacedMoreThanTwo'),
    noInGroup: this.translocoService.translate('bulkedit.cable.columns.noInGroup'),
    groupingArrangementValue: this.translocoService.translate('bulkedit.cable.columns.groupingArrangementValue'),
    noOfSupports: this.translocoService.translate('bulkedit.cable.columns.noOfSupports'),
    numberOfSupportsPerGroup: this.translocoService.translate('bulkedit.cable.columns.numberOfSupportsPerGroup'),
    spacing: this.translocoService.translate('bulkedit.cable.columns.spacing'),
    yes: this.translocoService.translate('bulkedit.common.yes'),
    no: this.translocoService.translate('bulkedit.common.no'),
    auto: this.translocoService.translate('bulkedit.common.auto'),
    manualThermalInsulation: this.translocoService.translate('bulkedit.cable.thermalInsulation.manual'),
    complianceRulesCompliant: this.translocoService.translate('bulkedit.cable.complianceRules.compliant'),
    complianceRulesNonCompliant: this.translocoService.translate('bulkedit.cable.complianceRules.nonCompliant'),
    complianceRulesCompliantWithWarning: this.translocoService.translate('bulkedit.cable.complianceRules.compliantWithWarning')
  } as const;
  /**
   * Converts extra columns from the store into grid column definitions.
   */
  private extraGridColumns = computed<BulkEditColumnOptions[]>(() => mapExtraColumnsToGridOptions(this.extraColumnsSignal()));

  private baseGridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    columns: [
      // TODO
      // TODO: add more properties
      // TODO
      {
        dataField: 'name',
        caption: this.columnStrings.name,
        cssClass: 'column-header readonly-column-header',
        allowEditing: false,
        width: 140,
        minWidth: 100,
        sortOrder: 'asc', // Initial sort by name ascending
        sortIndex: 0, // Make it the primary sort column
        fixed: true,
        fixedPosition: 'left'
      },
      {
        dataField: 'description',
        caption: this.columnStrings.description,
        cssClass: 'column-header',
        allowEditing: true,
        width: 150,
        minWidth: 120,
        fixed: true,
        fixedPosition: 'left'
      },
      {
        dataField: 'cableTypeId',
        caption: this.columnStrings.cableTypeId,
        cssClass: 'column-header',
        allowEditing: true,
        allowFiltering: true,
        allowHeaderFiltering: true,
        width: 350,
        minWidth: 300,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateFilterExpression: createLookupFilterExpression((rowData: any) => this.resolveCableTypeDisplayText(rowData)),
        // Use calculateDisplayValue so the grid always shows readable text,
        // even when the lookup dataSource hasn't been populated yet for that row
        calculateDisplayValue: (rowData: any) => this.resolveCableTypeDisplayText(rowData)
      },
      {
        dataField: 'installationMethodId',
        caption: this.columnStrings.installationMethodId,
        cssClass: 'column-header',
        allowEditing: true,
        allowFiltering: true,
        allowHeaderFiltering: true,
        width: 300,
        minWidth: 250,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateFilterExpression: createLookupFilterExpression((rowData: any) => this.resolveInstallationMethodDisplayText(rowData)),
        calculateDisplayValue: (rowData: any) => this.resolveInstallationMethodDisplayText(rowData)
      },
      getCpcColumn(this.translocoService),
      {
        dataField: 'euroClassification',
        caption: this.columnStrings.euroClassification,
        cssClass: 'column-header',
        allowEditing: true,
        width: 200,
        minWidth: 150,        
        calculateDisplayValue: (rowData: any) => this.resolveEuroClassificationDisplayText(rowData),
        editCellTemplate: 'euroClassCellTemplate',
      },
      {
        dataField: 'sizeValue',
        caption: this.columnStrings.sizeValue,
        cssClass: 'column-header',
        allowEditing: true,
        allowFiltering: true,
        allowHeaderFiltering: true,
        width: 160,
        minWidth: 100,
        calculateFilterExpression: createLookupFilterExpression((rowData: any) => this.resolveCableSizeDisplayText(rowData)),
        calculateDisplayValue: (rowData: any) => this.resolveCableSizeDisplayText(rowData),
      },
          
      {
        dataField: 'configurationValue',
        caption: this.columnStrings.configurationValue,
        cssClass: 'column-header',
        allowEditing: true,
        width: 150,
        minWidth: 140,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => this.resolveConfigurationDisplayText(rowData)
      },
      {
        dataField: 'conduitTrunkingMaterialValue',
        caption: this.columnStrings.conduitTrunkingMaterialValue,
        cssClass: 'column-header',
        allowEditing: true,
        width: 130,
        minWidth: 130,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => this.resolveConduitTrunkingMaterialDisplayText(rowData)
      },

      {
        dataField: 'depthOfLay',
        caption: this.columnStrings.depthOfLay,
        cssClass: 'column-header',
        allowEditing: true,
        width: 120,
        minWidth: 80,
        calculateDisplayValue: (rowData: any) => {
          if (!rowData?.depthOfLayAvailable) return '';
          return rowData.depthOfLay != null ? rowData.depthOfLay : '';
        },
        validationRules: [
          {
            type: 'custom',
            validationCallback: (options: { data: any; value: any; rule: any }) => {
              if (!options.data?.depthOfLayAvailable) return true;
              const validation = options.data?.depthOfLayValidation as NumberValidation | null;
              return validateNumber(options.value, validation, this.columnStrings.depthOfLay, options.rule, this.translocoService);
            }
          },
        ],
      },
      {
        caption: this.columnStrings.soilThermalResistivityGroup,
        cssClass: 'group-column-header',
        columns: [
          {
            dataField: 'biccThermalResistivityValue',
            caption: this.columnStrings.biccThermalResistivityValue,
            cssClass: 'column-header',
            allowEditing: true,
            dataType: 'number',
            width: 135,
            minWidth: 110,
            calculateDisplayValue: (rowData: any) => this.resolveBiccThermalResistivityDisplayText(rowData),
            validationRules: [
              {
                type: 'custom',
                // Custom validation rule for biccThermalResistivityValue
                validationCallback: (options: { data: any; value: any; rule: any }) => {
                  // No validation needed if biccThermalResistivityAvailable is false
                  if (!options.data?.biccThermalResistivityAvailable) {
                    return true;
                  }
                  
                  // Validate the input value using the validateNumber function with the provided validation rules
                  return validateNumber(
                    options.value,
                    this.biccThermalResistivityValidation,
                    this.columnStrings.biccThermalResistivityValue,
                    options.rule,
                    this.translocoService
                  );
                }
              },
            ],
          },
          {
            dataField: 'groundThermalResistivityValue',
            caption: this.columnStrings.groundThermalResistivityValue,
            cssClass: 'column-header',
            allowEditing: true,
            lookup: {
              dataSource: [],
              valueExpr: 'value',
              displayExpr: 'description',
            },
            width: 135,
            minWidth: 110,
            calculateDisplayValue: (rowData: any) => this.resolveGroundThermalResistivityDisplayText(rowData),
            validationRules: [
              {
                type: 'custom',
                // Custom validation rule for groundThermalResistivityValue
                validationCallback: (options: { data: any; value: any; rule: any }) => {
                  // No validation needed if groundThermalResistivityAvailable is false
                  if (!options.data?.groundThermalResistivityAvailable) {
                    return true;
                  }

                  // Validate that the value is not empty (undefined, null, or empty string)
                  if (options.value === undefined || options.value === null || options.value === '') {
                    // Set a custom error message for the validation rule
                    options.rule.message = this.translocoService.translate('bulkedit.common.validation.required', {
                      propertyName: this.columnStrings.groundThermalResistivityValue,
                    });

                    // Return false to indicate validation failure
                    return false;
                  }

                  return true;
                }
              },
            ],
          },
        ]
      },

      // {
      //   caption: 'Ambient Temperature',
      //   cssClass: 'group-column-header',
      //   columns: [
          {
            dataField: 'isInGroundDisplay',
            caption: this.columnStrings.isInGroundDisplay,
            cssClass: 'column-header readonly-column-header',
            allowEditing: false,
            disable: true,
            width: 110,
            minWidth: 80,
            calculateDisplayValue: (rowData: any) => {
              if (!rowData?.isThermalSettingsAvailable) return '';
              return rowData.isInGroundDisplay != null ? rowData.isInGroundDisplay : '';
            },
          },
          { 
            dataField: 'temperature', 
            caption: this.columnStrings.temperature,
            cssClass: 'column-header',
            allowEditing: true,
            width: 110,
            minWidth: 80,
            calculateDisplayValue: (rowData: any) => {
              if (!rowData?.isThermalSettingsAvailable) return '';
              return rowData.temperature != null ? rowData.temperature : '';
            },
            validationRules: [
              {
                type: 'custom',
                validationCallback: (options: { data: any; value: any; rule: any }) => {
                  if (!options.data?.isThermalSettingsAvailable) return true;
                  const validation = options.data?.temperatureValidation as NumberValidation | null;
                  return validateNumber(options.value, validation, this.columnStrings.temperature, options.rule, this.translocoService);
                }
              },
            ],
          },
      //   ]
      // },

      getEarthFaultColumn(this.columnStrings.earthFaultValue),

      // {
      //   caption: 'Distance through insulation',
      //   cssClass: 'group-column-header',
      //   columns: [
          {
            dataField: 'distance',
            caption: this.columnStrings .distance,
            cssClass: 'column-header',
            allowEditing: true,
            width: 110,
            minWidth: 100,
            calculateDisplayValue: (rowData: any) => {
              if (!rowData?.isThermalInsulationAvailable) return '';
              return rowData.distance != null ? rowData.distance : '';
            },
            validationRules: [
              {
                type: 'custom',
                validationCallback: (options: { data: any; value: any; rule: any }) => {
                  if (!options.data?.isThermalInsulationAvailable) return true;
                  const validation = options.data?.distanceValidation as NumberValidation | null;
                  return validateNumber(options.value, validation, this.columnStrings.distance, options.rule, this.translocoService);
                }
              },
            ],
          },
          {
            dataField: 'ciMode',
            caption: this.columnStrings.ciMode,
            cssClass: 'column-header',
            allowEditing: true,
            width: 100,
            minWidth: 80,
            lookup: {
              dataSource: [
                { value: false, description: this.columnStrings.auto },
                { value: true, description: this.columnStrings.manualThermalInsulation },
              ],
              valueExpr: 'value',
              displayExpr: 'description',
            },
            // TODO: maybe investigate a better way to determine the width of the dropdown,
            // as the text can be translated to various lengths in different languages. 
            editorOptions: { dropDownOptions: { minWidth: 120 } },
            calculateDisplayValue: (rowData: any) => {
              if (!rowData?.isThermalInsulationAvailable) return '';
              return rowData.ciMode == null
                ? ''
                : rowData.ciMode
                  ? this.columnStrings.manualThermalInsulation
                  : this.columnStrings.auto
            },
            visible: false, // Hide the column by default;
          },
          {
            dataField: 'ciOverride',
            caption: this.columnStrings.ciOverride,
            cssClass: 'column-header',
            allowEditing: true,
            width: 80,
            minWidth: 60,
            calculateDisplayValue: (rowData: any) => {
              if (this.hideCiOverride(rowData?.isThermalInsulationAvailable, rowData?.ciMode)) return '';
              return rowData.ciOverride != null ? rowData.ciOverride : '';
            },
            validationRules: [
              {
                type: 'custom',
                validationCallback: (options: { data: any; value: any; rule: any }) => {
                  if (this.hideCiOverride(options.data?.isThermalInsulationAvailable, options.data?.ciMode)) return true;
                  const validation = options.data?.ciOverrideValidation as NumberValidation | null;
                  return validateNumber(options.value, validation, this.columnStrings.ciOverride, options.rule, this.translocoService);
                }
              },
            ],
            visible: false, // Hide the column by default;
          },
      //   ]
      // },

      {
        dataField: 'cableNeutralSettingValue',
        caption: this.columnStrings.cableNeutralSettingValue,
        cssClass: 'column-header',
        allowEditing: true,
        allowFiltering: true,
        allowHeaderFiltering: true,
        width: 140,
        minWidth: 110,
        calculateFilterExpression: createLookupFilterExpression((rowData: any) => this.resolveCableNeutralDisplayText(rowData)),
        calculateDisplayValue: (rowData: any) => this.resolveCableNeutralDisplayText(rowData)
      },
      getConnectionTypeColumn(this.columnStrings.connectionType),

      {
        dataField: 'compliesTo5226201Or5226204',
        headerCellTemplate: (container) => {
          // Title of the column header
          container.textContent = this.columnStrings.compliesTo5226201Or5226204;
          // Tooltip text associated with the column header
          container.title = this.columnStrings.compliesTo5226201Or5226204;
        },
        cssClass: 'narrow-column-header',
        allowEditing: true,
        width: 110,
        minWidth: 70,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no }
          ],
          valueExpr: 'value',
          displayExpr: 'text'
        },
      },
      {
        dataField: 'compliesTo5226202Or5226203',
        headerCellTemplate: (container) => {
          // Title of the column header
          container.textContent = this.columnStrings.compliesTo5226202Or5226203;
          // Tooltip text associated with the column header
          container.title = this.columnStrings.compliesTo5226202Or5226203;
        },
        cssClass: 'narrow-column-header',
        allowEditing: true,
        width: 110,
        minWidth: 70,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no }
          ],
          valueExpr: 'value',
          displayExpr: 'text'
        },
      },
      {
        dataField: 'compliesTo5226204',
        headerCellTemplate: (container) => {
          // Title of the column header
          container.textContent = this.columnStrings.compliesTo5226204;
          // Tooltip text associated with the column header
          container.title = this.columnStrings.compliesTo5226204;
        },
        cssClass: 'narrow-column-header',
        allowEditing: true,
        width: 110,
        minWidth: 70,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no }
          ],
          valueExpr: 'value',
          displayExpr: 'text'
        },
      },
      {
        dataField: 'complianceRulesResult',
        caption: this.columnStrings.complianceRulesResult,
        cssClass: 'column-header readonly-column-header',
        allowEditing: false,
        width: 130,
        minWidth: 120,
        calculateDisplayValue: (rowData: any) => rowData.complianceRulesResult ?? '',
      },

      { dataField: 'length', 
        caption: this.columnStrings.length, 
        cssClass: 'column-header',
        allowEditing: true,
        dataType: 'number',
        width: 120,
        minWidth: 70,
        validationRules: [
          {
            type: 'custom',
            validationCallback: (options: { data: any; value: any; rule: any }) => {
              const validation = options.data?.lengthValidation as NumberValidation | null;
              return validateNumber(options.value, validation, this.columnStrings.length, options.rule, this.translocoService);
            }
          },
        ],
      },
      getDesignAllowanceColumn(this.translocoService),
      getTotalLengthColumn(this.translocoService),
      { dataField: 'noInParallel', 
        headerCellTemplate: (container) => {
          // Title of the column header
          container.textContent = this.columnStrings.noInParallel;
          // Tooltip text associated with the column header
          container.title = this.columnStrings.noInParallel;
        },
        cssClass: 'narrow-column-header',
        allowEditing: true,
        width: 120,
        minWidth: 120,
        editorOptions: { showSpinButtons: true, step: 1},
        validationRules: [
          {
            type: 'custom',
            validationCallback: (options: { data: any; value: any; rule: any }) => {
              const validation = options.data?.noInParallelValidation as NumberValidation | null;
              return validateNumber(options.value, validation, this.columnStrings.noInParallel, options.rule, this.translocoService);
            }
          },
        ],
      },
      {
        dataField: 'isSpacedMoreThanTwo',
        headerCellTemplate: (container) => {
          // Title of the column header
          container.textContent = this.columnStrings.isSpacedMoreThanTwo;
          // Tooltip text associated with the column header
          container.title = this.columnStrings.isSpacedMoreThanTwo;
        },
        cssClass: 'narrow-column-header',
        allowEditing: true,
        width: 100,
        minWidth: 100,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no }
          ],
          valueExpr: 'value',
          displayExpr: 'text'
        },
      },

      {
        dataField: 'noInGroup',
        headerCellTemplate: (container) => {
          // Title of the column header
          container.textContent = this.columnStrings.noInGroup;
          // Tooltip text associated with the column header
          container.title = this.columnStrings.noInGroup;
        },
        cssClass: 'narrow-column-header',
        allowEditing: true,
        width: 120,
        minWidth: 120,
        editorOptions: { showSpinButtons: true, step: 1 },
        validationRules: [
          {
            type: 'custom',
            validationCallback: (options: { data: any; value: any; rule: any }) => {
              const validation = options.data?.noInGroupValidation as NumberValidation | null;
              return validateNumber(options.value, validation, this.columnStrings.noInGroup, options.rule, this.translocoService);
            }
          },
        ],
      },
      {
        dataField: 'groupingArrangementValue',
        caption: this.columnStrings.groupingArrangementValue,
        cssClass: 'column-header',
        allowEditing: true,
        width: 180,
        minWidth: 150,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => this.resolveGroupingArrangementDisplayText(rowData)
      },
      {
        dataField: 'noOfSupports',
        caption: this.columnStrings.noOfSupports,
        cssClass: 'column-header',
        allowEditing: true,
        width: 150,
        minWidth: 120,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => this.resolveNoOfSupportsDisplayText(rowData)
      },
      {
        dataField: 'numberOfSupportsPerGroup',
        caption: this.columnStrings.numberOfSupportsPerGroup,
        cssClass: 'column-header readonly-column-header',
        allowEditing: false,
        disable: true,
        width: 150,
        minWidth: 120,
      },
      {
        dataField: 'spacing',
        caption: this.columnStrings.spacing,
        cssClass: 'column-header',
        allowEditing: true,
        width: 150,
        minWidth: 120,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => this.resolveSpacingDisplayText(rowData)
      },
    ],
    paging: {
      enabled: true,
    },
    editing: {
      mode: 'cell',
      allowUpdating: true,
    },
    selection: {
      mode: 'multiple',
      showCheckBoxesMode: 'always',
    },
    scrolling: {
      showScrollbar: 'never', 
    },
    columnFixing: {
      enabled: true,
    },

    onRowClick: (event) => this.onRowClick(event),
    onRowUpdating: (event) => this.onRowUpdating(event),
    onEditingStart: (event) => this.onEditingStart(event),
    onEditorPreparing: (event) => this.onEditorPreparing(event),
    onSelectionChanged: (event) => this.onSelectionChanged(event),
  };

  /**
   * Final grid options that merge the static base columns with dynamic extra columns.
   * Recomputed whenever extra columns change in the store.
   */
  gridOptions = computed<BulkEditGridOptions>(() => {
    const extraCols = this.extraGridColumns();
    // Apply thermal resistivity column visibility logic to the base columns before merging with extra columns
    const visibleColumns = this.applyThermalResistivityColumnVisibility(this.baseGridOptions.columns);
    const allColumns = [...visibleColumns, ...extraCols];
    return {
      ...this.baseGridOptions,
      columns: allColumns,
    };
  });

  ngOnInit(): void {

    const projectId = this.projectId;
    // If shouldWaitForFilter is false, it means we are not waiting for a filter and can call the API immediately on init. 
    // If shouldWaitForFilter is true, we should wait for the filter signal before calling the API, which is handled in the filter$ subscription in the constructor.
    if (projectId && !this.filterProvider.shouldWaitForFilter) {
      this.bulkEditFacade.getBulkCables(projectId);
    }

    // Register cable-specific apply handler
    this.applyService.register(() => this.applyCableChanges());

  }

  ngOnDestroy(): void {
    this.applyService.unregister();
  }

  /**
   * Fires on every selection changed (e.g. selecting a row via the checkbox from the first column)
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  onSelectionChanged(event: any): void {
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const keys = (event.selectedRowKeys ?? []) as string[];
    this.selectedRowKeys.set(keys);

    // Only get options for individual checkbox clicks (1 row at a time).
    // Note: "Select All" checkbox is skipped to avoid N concurrent API calls.
    /**
     * Note: For now it is not required to fetch options on selection change,
     * because options are fetched on row click/edit which is the main entry point for users to interact with the options.
     * However, if we want to fetch options on selection change in the future, we can use the following code as a reference:
     * 
     * const newlySelected: string[] = (event.currentSelectedRowKeys ?? []) as string[];
     * if (newlySelected.length !== 1) return;
     * 
     * for (const cableId of newlySelected) {
     *   const rowData = this.gridDataSource().find((r) => r.id === cableId);
     *   if (rowData) {
     *     this.ensureRowOptionsLoaded(cableId, rowData);
     *   }
     * }
     */
  }

  /**
   * Fires on every row click.
   * In cell-edit mode, DevExtreme suppresses onRowClick when clicking editable cells
   * (the click is consumed by editor activation), so this only fires for non-editable cells.
   * Editable cells are covered by onEditingStart instead.
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  onRowClick(event: any): void {
    if (event.rowType !== 'data') return;

    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const cableId = event.data?.id as string;
    if (!cableId) return;

    this.ensureRowOptionsLoaded(cableId, event.data);
  }

  /**
   * Fires whenever a cell enters edit mode — covers all editable columns
   * (text, number, lookup).
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  onEditingStart(event: any): void {
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const cableId = event.data?.id as string;
    if (!cableId) return;

    this.ensureRowOptionsLoaded(cableId, event.data);
  }

  /**
   * Dynamically sets the dropdown dataSource for the combobox columns
   * when the editor is about to open. This ensures the lookup reflects
   * the options fetched for the specific row being edited.
   *
   * Note: ensureRowOptionsLoaded is already called by onEditingStart,
   * so we don't need to call it again here.
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  onEditorPreparing(event: EditorPreparingEvent): void {
    if (event.parentType !== 'dataRow') return;

    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const cableId = event.row?.data?.id as string;
    if (!cableId) return;

    if (event.dataField === 'cableTypeId') {
      const currentCableTypeId = event.row?.data?.cableTypeId as number | null;
      const currentDisplayText = this.resolveCableTypeDisplayText(event.row?.data);

      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createCableTypeCustomStore(cableId, currentCableTypeId, currentDisplayText),
        searchEnabled: true,
        itemTemplate: (itemData: any, _itemIndex: number, itemElement: any) => {
          const line1 = document.createElement('div');
          line1.textContent = itemData.descriptionLine ?? itemData.description ?? '';
          line1.style.whiteSpace = 'normal'; // Allow wrapping
          itemElement.appendChild(line1);
    
          const materialWithCodesLineText = itemData.materialWithCodesLine ?? '';
          if (materialWithCodesLineText) {
            const line2 = document.createElement('div');
            line2.textContent = materialWithCodesLineText;
            line2.style.whiteSpace = 'normal'; // Allow wrapping
            line2.style.fontSize = '0.85em';
            line2.style.opacity = '0.7';
            itemElement.appendChild(line2);
          }
        },
      };
    }

    if (event.dataField === 'installationMethodId') {
      const currentInstMethodId = event.row?.data?.installationMethodId as number | null;
      const currentDisplayText = this.resolveInstallationMethodDisplayText(event.row?.data);

      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createInstallationMethodCustomStore(cableId, currentInstMethodId, currentDisplayText),
        searchEnabled: true,
        itemTemplate: (itemData: any, _itemIndex: number, itemElement: any) => {
          const line1 = document.createElement('div');
          line1.textContent = itemData.description ?? '';
          line1.style.whiteSpace = 'normal'; // Allow wrapping
          itemElement.appendChild(line1);
        },
      };
    }

    setupConnectionTypeEditorOptions(
      event, cableId,
      () => this.bulkEditFacade.rowOptionsSignal(),
      this.rowOptions$,
      (rowOpt) => rowOpt?.options?.connectionType?.availableOptions
    );

    if (event.dataField === 'euroClassificationDisplay' && !event.row?.data?.euroClassification) {
      event.cancel = true;
      return;
    }

    if (event.dataField === 'cableNeutralSettingValue') {
      if (!event.row?.data?.cableNeutralSettingAvailable) {
        event.cancel = true;
        return;
      }

      const currentCompositeValue = event.row?.data?.cableNeutralSettingValue as string | null;
      const currentDisplayText = this.resolveCableNeutralDisplayText(event.row?.data);
      const calculatedSize = event.row?.data?.calculatedNeutralSizeDisplay as string | null;

      // We use "event.editorName = 'dxSelectBox'" here instead of a column lookup (e.g., lookup: { dataSource: [], valueExpr: 'value', displayExpr: 'description' })
      // because the neutral conductor sizing column may have the same id with different display texts.
      // E.g. for the "Auto" neutral setting, the display text could be "Auto (10 mm²)" or "Auto (16 mm²)" depending on the Calculated Size.
      // Using 'dxSelectBox' ensures the dropdown renders the correct options for each row,
      // whereas a static lookup would not handle these context-dependent display values correctly.
      event.editorName = 'dxSelectBox';

      // Copy all properties from event.editorOptions into safeEditorOptions while deliberately leaving the deprecated "valueChangeEvent" property out
      // -> valueChangeEvent is an optional property that DevExtreme uses to decide which DOM event triggers the widget's value change
      //    (e.g., 'change', 'keyup', 'input'). It's not required for dxSelectBox to function.
      // -> For a dxSelectBox (dropdown), the value changes when the user selects an item from the list — 
      //    that's handled by DevExtreme's own internal click handler, completely independent of valueChangeEvent.
      //    The valueChangeEvent option only matters for text-input widgets where you want to react on every keystroke ('keyup') vs on blur ('change').
      // -> That's exactly why DevExtreme deprecated "valueChangeEvent" on dxSelectBox in 22.2 — it doesn't make semantic sense for a select box in the first place.
      const { valueChangeEvent: _discarded, ...safeEditorOptions } = event.editorOptions ?? {};
      event.editorOptions = {
        ...safeEditorOptions,
        dataSource: this.createCableNeutralCustomStore(cableId, currentCompositeValue, currentDisplayText, calculatedSize),
        valueExpr: 'value',
        displayExpr: 'description',
        searchEnabled: true,
        dropDownOptions: { minWidth: 200 },
      };
    }

    if (event.dataField === 'depthOfLay' && !event.row?.data?.depthOfLayAvailable) {
      event.cancel = true;
      return;
    }

    if (event.dataField === 'biccThermalResistivityValue') {
      if (!event.row?.data?.biccThermalResistivityAvailable) {
        event.cancel = true;
        return;
      }
    }

    if (event.dataField === 'groundThermalResistivityValue') {
      if (!event.row?.data?.groundThermalResistivityAvailable) {
        event.cancel = true;
        return;
      }

      const currentSoilValue = event.row?.data?.groundThermalResistivityValue as number | null;
      const currentSoilDisplayText = this.resolveGroundThermalResistivityDisplayText(event.row?.data);

      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createSoilThermalResistivityCustomStore(cableId, currentSoilValue, currentSoilDisplayText),
        searchEnabled: true,
      };
    }

    if (event.dataField === 'temperature' && !event.row?.data?.isThermalSettingsAvailable) {
      event.cancel = true;
      return;
    }

    if ((event.dataField === 'distance' || event.dataField === 'ciMode') && !event.row?.data?.isThermalInsulationAvailable) {
      event.cancel = true;
      return;
    }
    
    if (event.dataField === 'ciOverride' &&
      this.hideCiOverride(event.row?.data?.isThermalInsulationAvailable ?? false, event.row?.data?.ciMode ?? false)) {
      event.cancel = true;
      return;
    }

    if (event.dataField === 'sizeValue') {
      const currentCompositeValue = event.row?.data?.sizeValue as string | null;
      const currentDisplayText = this.resolveCableSizeDisplayText(event.row?.data);
      const calculatedSize = event.row?.data?.calculatedPhaseSizeDisplay as string | null;

      // We use "event.editorName = 'dxSelectBox'" here instead of a column lookup (e.g., lookup: { dataSource: [], valueExpr: 'value', displayExpr: 'description' })
      // because the size column may have the same id with different display texts depending on cable properties (such as installation method).
      // For example, id "9" could display as "16 mm² 216 A" or "16 mm² 167 A". Using 'dxSelectBox' ensures the dropdown renders the correct options for each row,
      // whereas a static lookup would not handle these context-dependent display values correctly.
      event.editorName = 'dxSelectBox';

      // Copy all properties from event.editorOptions into safeEditorOptions while deliberately leaving the deprecated "valueChangeEvent" property out
      // -> valueChangeEvent is an optional property that DevExtreme uses to decide which DOM event triggers the widget's value change
      //    (e.g., 'change', 'keyup', 'input'). It's not required for dxSelectBox to function.
      // -> For a dxSelectBox (dropdown), the value changes when the user selects an item from the list — 
      //    that's handled by DevExtreme's own internal click handler, completely independent of valueChangeEvent.
      //    The valueChangeEvent option only matters for text-input widgets where you want to react on every keystroke ('keyup') vs on blur ('change').
      // -> That's exactly why DevExtreme deprecated "valueChangeEvent" on dxSelectBox in 22.2 — it doesn't make semantic sense for a select box in the first place.
      const { valueChangeEvent: _discarded, ...safeEditorOptions } = event.editorOptions ?? {};
      event.editorOptions = {
        ...safeEditorOptions,
        dataSource: this.createCableSizeCustomStore(cableId, currentCompositeValue, currentDisplayText, calculatedSize),
        valueExpr: 'value',
        displayExpr: 'description',
        searchEnabled: true,
        dropDownOptions: { minWidth: 200 }, // TODO: maybe investigate a better way to determine the width of the dropdown,
                                            // as the text can be translated to various lengths in different languages. 
      };
    }

    setupEarthFaultEditorOptions(
      event, cableId,
      this.columnStrings.auto,
      () => this.bulkEditFacade.rowOptionsSignal(),
      this.rowOptions$,
      (rowOpt) => rowOpt?.options?.earthFaultDisconnectionTime
    );

    if (event.dataField === 'compliesTo5226201Or5226204'&& !event.row?.data?.availableInCeilingsOrFloors) {
      event.cancel = true;
      return;
    }

    if ((event.dataField === 'compliesTo5226202Or5226203' || event.dataField === 'compliesTo5226204')
      && !event.row?.data?.availableInWallsOrPartitions) {
      event.cancel = true;
      return;
    }

    if (event.dataField === 'configurationValue') {
      if (!event.row?.data?.configurationAvailable) {
        event.cancel = true;
        return;
      }
      const currentConfigValue = event.row?.data?.configurationValue as number | null;
      const currentConfigDisplayText = this.resolveConfigurationDisplayText(event.row?.data);
      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createConfigurationCustomStore(cableId, currentConfigValue, currentConfigDisplayText),
        searchEnabled: true,
      };
    }

    if (event.dataField === 'conduitTrunkingMaterialValue') {
      if (!event.row?.data?.conduitTrunkingMaterialAvailable) {
        event.cancel = true;
        return;
      }
      const currentValue = event.row?.data?.conduitTrunkingMaterialValue as number | null;
      const currentDisplayText = this.resolveConduitTrunkingMaterialDisplayText(event.row?.data);
      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createConduitTrunkingMaterialCustomStore(cableId, currentValue, currentDisplayText),
        searchEnabled: true,
      };
    }

    if (event.dataField === 'isSpacedMoreThanTwo' && !event.row?.data?.isSpacedMoreThanTwoAvailable) {
      event.cancel = true;
      return;
    }

    if (event.dataField === 'groupingArrangementValue') {
      if (!event.row?.data?.groupingArrangementAvailable) {
        event.cancel = true;
        return;
      }
      const currentValue = event.row?.data?.groupingArrangementValue as number | null;
      const currentDisplayText = this.resolveGroupingArrangementDisplayText(event.row?.data);
      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createGroupingArrangementCustomStore(cableId, currentValue, currentDisplayText),
        searchEnabled: true,
      };
    }

    if (event.dataField === 'noOfSupports') {
      if (!event.row?.data?.noOfSupportsAvailable) {
        event.cancel = true;
        return;
      }
      const currentValue = event.row?.data?.noOfSupports as number | null;
      const currentDisplayText = currentValue != null ? String(currentValue) : '';
      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createNoOfSupportsCustomStore(cableId, currentValue, currentDisplayText),
        searchEnabled: true,
      };
    }

    if (event.dataField === 'spacing') {
      if (!event.row?.data?.spacingModeSelectionAvailable) {
        event.cancel = true;
        return;
      }
      const currentValue = event.row?.data?.spacing as number | null;
      const currentDisplayText = currentValue != null ? String(currentValue) : '';
      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createSpacingCustomStore(cableId, currentValue, currentDisplayText),
        searchEnabled: true,
      };
    }
  }

  /**
   * Fired before a cell edit is committed. Maps grid field changes
   * to a ViewCablePatch and calls the batch update endpoint.
   * Also propagates changes to other selected rows if multi-edit applies.
   */
  onRowUpdating(event: any): void {
    const cableId = event.key as string;
    if (!cableId) return;

    const newData = event.newData ?? {};

    // Step 0. Build the local changes for optimistic update
    const originalCable = this.bulkCablesSignal().find((c) => c.id === cableId);
    const localChanges = originalCable
      ? this.buildOptimisticCableRowChanges(originalCable, newData)
      : {};

    // Step 1. Optimistic local update so the grid reflects the change immediately
    if (Object.keys(localChanges).length > 0) {
      this.bulkEditFacade.updateBulkCableRow(cableId, localChanges);
    }

    const patch: ViewCablePatch = {};
    
    const fieldsToAvoidForBatchUpdate = ['name', 'description'];
    const changedFieldToAvoidForBatchUpdate = fieldsToAvoidForBatchUpdate.some((f) => f in newData);

    let preEditViewCable;
    if (!changedFieldToAvoidForBatchUpdate) {
      // Capture the ORIGINAL cable BEFORE any update 
      // This is the pre-edit ViewCable that the backend expects in the request body.
      preEditViewCable = this.stripDisplayProperties(originalCable);
    }

    // Cable Type
    if ('cableTypeId' in newData) {
      patch.cableType = { id: newData.cableTypeId };
    }

    // Installation Method
    if ('installationMethodId' in newData) {
      patch.installationMethod = { id: newData.installationMethodId };
    }

    // Connection Type
    if ('connectionType' in newData) {
      patch.connectionType = newData.connectionType;
    }

    if ('cpc' in newData) {
      patch.cpc = newData.cpc;
    }

    // IMPORTANT: process cableLength before designAllowance so the spread
    // in the designAllowance block picks up the updated length value.
    if ('length' in newData || 'designAllowance' in newData) {
      patch.cableLength = {
        ...patch.cableLength,
        ...('length' in newData ? { length: newData.length } : {}),
        ...('designAllowance' in newData
          ? {
              overrideDesignAllowance: newData.designAllowance.overrideDesignAllowance,
              overrideDesignAllowanceType: newData.designAllowance.overrideDesignAllowanceType,
              shouldOverrideDesignAllowance: newData.designAllowance.shouldOverrideDesignAllowance,
            }
          : {}),
      };
    }

    // Cable Neutral Setting
    if ('cableNeutralSettingValue' in newData) {
      const compositeValue = newData.cableNeutralSettingValue as string;
      const decoded = this.decodeCableNeutralValue(compositeValue);

      patch.cableNeutralSetting = {
        reducedNeutral: decoded.reducedNeutral,
        reducedNeutralSizeId: decoded.reducedNeutralSizeId,
      };
    }

    // Depth of Lay
    if ('depthOfLay' in newData) {
      patch.inGroundProperties = { ...patch.inGroundProperties, depthOfLay: newData.depthOfLay };
    }

    // Soil Thermal Resistivity
    const editedThermalResistivity = 'biccThermalResistivityValue' in newData
      ? newData.biccThermalResistivityValue
      : ('groundThermalResistivityValue' in newData ? newData.groundThermalResistivityValue : undefined);

    if (editedThermalResistivity !== undefined) {
      patch.inGroundProperties = { ...patch.inGroundProperties, soilThermalResistivity: editedThermalResistivity };
    }

    // Temperature
    if ('temperature' in newData) {
      patch.cableThermalSettings = { temperature: newData.temperature };
    }

    // Distance
    if ('distance' in newData) {
      patch.thermalInsulation = { ...patch.thermalInsulation, distance: newData.distance };
    }

    // Ci Mode
    if ('ciMode' in newData) {
      patch.thermalInsulation = {
        ...patch.thermalInsulation,
        shouldOverrideCi: newData.ciMode,
        // Remark: one could argue that this could be a feature,
        //         basically changing the Ci Mode in MultiEdit would have consequences for the Ci Override.
        //         but for now we are avoiding this part, in order to not cause confusion to the user.
        // When switching to Auto (i.e. ciMode is false) clear the override.
        // When switching to Manual (i.e. ciMode is true), keep existing.
        //overrideCi: newData.ciMode === true ? (originalCable?.thermalInsulation?.overrideCi ?? null) : null,
      };
    }
    
    // Ci Override
    if ('ciOverride' in newData) {
      patch.thermalInsulation = {
        ...patch.thermalInsulation,
        shouldOverrideCi: true,
        overrideCi: newData.ciOverride,
      };
    }

    // Cable Size
    if ('sizeValue' in newData) {
      const compositeValue = newData.sizeValue as string;
      const decoded = this.decodeCableSizeValue(compositeValue);

      patch.size = {
        id: decoded.isAuto ? null : decoded.id,
        isAuto: decoded.isAuto,
      };
    }

    // Earth Fault Disconnection Time
    if ('earthFaultValue' in newData) {
      const compositeValue = newData.earthFaultValue as string;
      const decoded = decodeEarthFaultValue(compositeValue);

      patch.earthFaultDisconnectionTime = {
        maxDisconnectionTimeMode: decoded.maxDisconnectionTimeMode,
        disconnectionTime: decoded.disconnectionTime,
      };
    }

    //  Complies to 522.6.201 and/or 522.6.204
    if ('compliesTo5226201Or5226204' in newData) {
      patch.complianceRules = {
        ...patch.complianceRules,
        concealedInCeilingsOrFloorsComplianceRule: {
          compliesTo5226201Or5226204: newData.compliesTo5226201Or5226204,
        },
      };
    }

    // Complies to 522.6.202/203
    if ('compliesTo5226202Or5226203' in newData) {
      patch.complianceRules = {
        ...patch.complianceRules,
        concealedInWallsOrPartitionsComplianceRule: {
          ...patch.complianceRules?.concealedInWallsOrPartitionsComplianceRule,
          compliesTo5226202Or5226203: newData.compliesTo5226202Or5226203,
        },
      };
    }

    // Complies to 522.6.204
    if ('compliesTo5226204' in newData) {
      patch.complianceRules = {
        ...patch.complianceRules,
        concealedInWallsOrPartitionsComplianceRule: {
          ...patch.complianceRules?.concealedInWallsOrPartitionsComplianceRule,
          compliesTo5226204: newData.compliesTo5226204,
        },
      };
    }

    if ('euroClassification' in newData) {
      patch.euroClassification =
        newData.euroClassification != null ? (newData.euroClassification.ec as CableEuroClassification | null) : null;
    }

    // Configuration
    if ('configurationValue' in newData) {
      patch.configuration = newData.configurationValue;
    }

    // Conduit / Trunking
    if ('conduitTrunkingMaterialValue' in newData) {
      patch.conduitTrunkingMaterial = newData.conduitTrunkingMaterialValue;
    }

    // Number in Parallel
    if ('noInParallel' in newData) {
      patch.parallelCablesSettings = { ...patch.parallelCablesSettings, noInParallel: newData.noInParallel };
    }

    // Is Spaced More Than Two
    if ('isSpacedMoreThanTwo' in newData) {
      patch.parallelCablesSettings = { ...patch.parallelCablesSettings, isSpacedMoreThanTwo: newData.isSpacedMoreThanTwo };
    }

    // Number in Group
    if ('noInGroup' in newData) {
      patch.groupedCablesSettings = { ...patch.groupedCablesSettings, noInGroup: newData.noInGroup };
    }

    // Grouping Arrangement
    if ('groupingArrangementValue' in newData) {
      patch.groupedCablesSettings = { ...patch.groupedCablesSettings, groupingArrangement: newData.groupingArrangementValue };
    }

    // No. of Supports
    if ('noOfSupports' in newData) {
      patch.groupedCablesSettings = { ...patch.groupedCablesSettings, noOfSupports: newData.noOfSupports };
    }

    // Spacing
    if ('spacing' in newData) {
      patch.groupedCablesSettings = { ...patch.groupedCablesSettings, spacing: newData.spacing };
    }

    // Step 2. Determine which multi-edit column was changed
    const changedMultiEditColumn = this.multiEditColumns.find((col) => col in newData);
    const selectedKeys = this.selectedRowKeys();
    const isMultiEdit = changedMultiEditColumn
      && selectedKeys.includes(cableId)
      && selectedKeys.length > 1;

    // Step 3. Collect all the necessary data for an update
    const allPreEditViewCables: ViewCable[] = preEditViewCable ? [preEditViewCable] : [];

    if (isMultiEdit) {
      const otherSelectedKeys = selectedKeys.filter((key) => key !== cableId);
      // Step 4. Propagate optimistic local changes to other selected rows
      for (const otherKey of otherSelectedKeys) {
        const otherCable = this.bulkCablesSignal().find((c) => c.id === otherKey);
        if (!otherCable) continue;

        if (!changedFieldToAvoidForBatchUpdate) {
          const otherRowOptions = this.bulkEditFacade.rowOptionsSignal()[otherKey];

          // Skip rows where Neutral Setting is not available
          if ('cableNeutralSettingValue' in newData && !otherCable.cableNeutralSettingDisplayName?.available) continue;

          // Skip rows where Depth of Lay is not available
          if ('depthOfLay' in newData && !otherCable.displayableInGroundProperties?.depthOfLayAvailable) continue;

          // Skip rows where Soil Thermal Resistivity is not available
          if ('groundThermalResistivityValue' in newData && !this.isGroundThermalResistivityAvailable(otherCable, otherRowOptions)) continue;

          // Skip rows where BICC Thermal Resistivity is not available
          if ('biccThermalResistivityValue' in newData && !this.isBiccThermalResistivityAvailable(otherCable, otherRowOptions)) continue;

          // Skip rows where Thermal Settings is not available
          if ('temperature' in newData && !otherCable.cableThermalSettingsDisplayName?.available) continue;

          // Skip rows where Thermal Insulation is not available
          if (('distance' in newData || 'ciMode' in newData || 'ciOverride' in newData) && !otherCable.displayableCableThermalInsulation?.available) continue;

          // Skip rows where Ceilings or Floors Compliance Rules are not available
          if ('compliesTo5226201Or5226204' in newData && !otherCable.displayableComplianceRules?.availableInCeilingsOrFloors) continue;

          // Skip rows where Walls or Partitions Compliance Rules are not available
          if (('compliesTo5226202Or5226203' in newData || 'compliesTo5226204' in newData) && !otherCable.displayableComplianceRules?.availableInWallsOrPartitions) continue;

          // Skip rows where Configuration is not available
          if ('configurationValue' in newData && !otherCable.displayableConfiguration?.available) continue;

          // Skip rows where Conduit / Trunking is not available
          if ('conduitTrunkingMaterialValue' in newData && !otherCable.displayableConduitTrunkingMaterial?.available) continue;

          // Skip rows where isSpacedMoreThanTwo is not available
          if ('isSpacedMoreThanTwo' in newData && !otherCable.displayableParallelCablesSettings?.isSpacedMoreThanTwoAvailable) continue;

          // Skip rows where Grouping Arrangement is not available
          if ('groupingArrangementValue' in newData && !otherCable.displayableGroupedCablesSettings?.groupingArrangementAvailable) continue;
          
          // Skip rows where No. of Supports is not available
          if ('noOfSupports' in newData && !otherCable.displayableGroupedCablesSettings?.noOfSupportsAvailable) continue;

          // Skip rows where Spacing is not available
          if ('spacing' in newData && !otherCable.displayableGroupedCablesSettings?.spacingModeSelectionAvailable) continue;

          // Capture pre-edit state before optimistic update
          const otherPreEdit = this.stripDisplayProperties(otherCable);
          if (otherPreEdit) {
            allPreEditViewCables.push(otherPreEdit);
          }
        }

        const otherLocalChanges = this.buildOptimisticCableRowChanges(otherCable, newData);
        if (Object.keys(otherLocalChanges).length > 0) {
          this.bulkEditFacade.updateBulkCableRow(otherKey, otherLocalChanges);
        }
      }
    }

    // Only proceed if there's actually a patch to send
    if (Object.keys(patch).length === 0) return;

    // 5. Call the batch update endpoint with ALL affected cables
    if (!changedFieldToAvoidForBatchUpdate && allPreEditViewCables.length > 0) {
      this.bulkEditFacade.batchUpdateCables(
        this.projectId,
        allPreEditViewCables,
        patch
      );
    }
  }

  //
  // Validation
  //

  /**
   * Callback function that is called whenever validation errors change in the grid.
   */
  onValidationErrorsChanged(hasErrors: boolean): void {
    this.bulkEditFacade.setValidationErrors(hasErrors);
  }
  
  /**
   * Validates the value as a number.
   * Returns true if the value is valid, false otherwise.
   * If validation fails, the rule.message is set to a user-friendly error message indicating the expected range.
   */
  private validateNumber(
    value: any,
    validation: NumberValidation | null | undefined,
    propertyName: string,
    rule: { message: string }
  ): boolean {
    if (!validation) return true;

    if (value === undefined || value === null || value === '') {
      rule.message = this.translocoService.translate('bulkedit.cable.validation.required', { propertyName });
      return false;
    }

    if (isNaN(value)) {
      rule.message = this.translocoService.translate('bulkedit.cable.validation.mustBeNumber', { propertyName });
      return false;
    }

    const numericValue = Number(value);

    if (validation.mustBeInteger && !Number.isInteger(numericValue)) {
      rule.message = this.translocoService.translate('bulkedit.cable.validation.mustBeInteger', { propertyName });
      return false;
    }   

    const { minValue, maxValue, minValueInclusive, maxValueInclusive } = validation;

    if (minValue != null && maxValue != null) {
      const minOp = minValueInclusive ? '≤' : '<';
      const maxOp = maxValueInclusive ? '≤' : '<';
      const minOk = minValueInclusive ? numericValue >= minValue : numericValue > minValue;
      const maxOk = maxValueInclusive ? numericValue <= maxValue : numericValue < maxValue;
      if (!minOk || !maxOk) {
        rule.message = `${minValue} ${minOp} ${propertyName} ${maxOp} ${maxValue}`;
        return false;
      }
      return true;
    }

    if (minValue != null) {
      const minOk = minValueInclusive ? numericValue >= minValue : numericValue > minValue;
      if (!minOk) {
        rule.message = `${propertyName} ${minValueInclusive ? '≥' : '>'} ${minValue}.`;
        return false;
      }
    }

    if (maxValue != null) {
      const maxOk = maxValueInclusive ? numericValue <= maxValue : numericValue < maxValue;
      if (!maxOk) {
        rule.message = `${propertyName} ${maxValueInclusive ? '≤' : '<'} ${maxValue}.`;
        return false;
      }
    }

    return true;
  }

  //
  // Cable Type helpers
  //

  /**
   * Formats the cable type display string as "Description Material Codes".
   * Handles missing/null values gracefully.
   */
  private formatCableTypeDisplay(description?: string, material?: string, codes?: string | string[]): string {
    const codesText = Array.isArray(codes)
      ? (codes.length ? ' ' + codes.map(c => `(${c})`).join(' ') : '')
      : (codes ? ' ' + codes : '');
    if (description && material) {
      return `${description} ${material}${codesText}`;
    }
    return (description || material || '') + codesText;
  }

  private formatCableTypeMaterialWithCodes(material?: string, codes?: string[]): string {
    const codesText = codes?.length ? ' ' + codes.map(c => `(${c})`).join(' ') : '';
    return (material ?? '') + codesText;
  }

  /**
   * Resolves the display text for the current cable type from the row data.
   */
  private resolveCableTypeDisplayText(rowData: any): string {
    if (!rowData) return '';
    const lookupMap = this.cableTypeLookupMap();
    if (rowData.cableTypeId != null && lookupMap.has(rowData.cableTypeId)) {
      return lookupMap.get(rowData.cableTypeId)!;
    }
    const desc = rowData.cableTypeDescription || '';
    const mat = rowData.cableTypeMaterial || '';
    const codes = rowData.cableTypeCodes || '';
    return this.formatCableTypeDisplay(desc, mat, codes);
  }

  private resolveEuroClassificationDisplayText(rowData: any): string | null {
    
    if (!rowData) return '';
    return rowData.euroClassificationDisplay || '';
  }

  /**
   * Creates a simple hash string from the relevant fields of a bulk-edit cable row.
   * Used to detect whether the row state has changed since we last fetched options.
   */
  private computeRowStateHash(rowData: Record<string, any>): string {
    // Include only the fields that affect which options the backend returns
    // TODO
    // TODO: Add more properties
    // TODO
    const relevantFields = {
      cableTypeId: rowData['cableTypeId'] ?? null,
      installationMethodId: rowData['installationMethodId'] ?? null,
      connectionType: rowData['connectionType'] ?? null,
      sizeValue: rowData['sizeValue'] ?? null,
      cableNeutralSettingValue: rowData['cableNeutralSettingValue'] ?? null,
      configurationValue: rowData['configurationValue'] ?? null,
      conduitTrunkingMaterialValue: rowData['conduitTrunkingMaterialValue'] ?? null,
      noInParallel: rowData['noInParallel'] ?? null,
      isSpacedMoreThanTwo: rowData['isSpacedMoreThanTwo'] ?? null,
      noInGroup: rowData['noInGroup'] ?? null,
      groupingArrangementValue: rowData['groupingArrangementValue'] ?? null,
      noOfSupports: rowData['noOfSupports'] ?? null,
      spacing: rowData['spacing'] ?? null,
    };
    return JSON.stringify(relevantFields);
  }

  /**
   * Ensures options are being fetched for the given row (deferred to avoid DevExtreme cycle issues).
   */
  private ensureRowOptionsLoaded(cableId: string, rowData: any): void {
    const stateHash = this.computeRowStateHash(rowData ?? {});
    const currentState = this.buildViewCableFromRow(rowData ?? {});
    setTimeout(() => {
      this.bulkEditFacade.getRowCableOptionsWithCurrentState(this.projectId, cableId, stateHash, currentState);
    });
    
  }

  //
  // Installation Method helper
  //

  /**
   * Resolves the display text for the current installation method from the row data.
   */
  private resolveInstallationMethodDisplayText(rowData: any): string {
    if (!rowData) return '';
    return rowData.installationMethodDescription || '';
  }

  //
  // Cable Neutral Setting helpers
  //

  /**
   * Encodes the cable's neutral setting into a composite string key
   * for the dropdown:
   * "type:0" (Auto)
   * "type:1" (Double)
   * "size:25" (Manual + sizeId) (e.g.)
   */
  private encodeCableNeutralValue(cable: DisplayableViewCable): string | null {
    const setting = cable.cableNeutralSetting;
    if (!setting) return null;
    if (!cable.cableNeutralSettingDisplayName?.available) return null;

    if (setting.reducedNeutral === ReducedNeutral.Auto || setting.reducedNeutral === ReducedNeutral.Double) {
      return `type:${setting.reducedNeutral}`;
    }
    // Manual → use the size ID
    return `size:${setting.reducedNeutralSizeId}`;
  }

  /**
   * Returns the display text for the neutral setting.
   */
  private getCableNeutralDisplay(cable: DisplayableViewCable): string {
    const setting = cable.cableNeutralSetting;
    if (!setting) return '';

    const display = cable.cableNeutralSettingDisplayName;

    if (setting.reducedNeutral === ReducedNeutral.Auto) {
      const autoLabel = display?.reducedNeutralDisplayName ?? '';
      const calculatedSize = cable.displayableCableCalculation?.calculatedNeutralSizeDisplayName;
      return this.getAutoWithCalculatedSizeLabel(autoLabel, calculatedSize);
    }
    if (setting.reducedNeutral === ReducedNeutral.Double) {
      return display?.reducedNeutralDisplayName ?? '';
    }
    return display?.reducedNeutralSizeIdDisplayName ?? '';
  }

  /**
   * Resolves the display text for the neutral setting.
   */
  private resolveCableNeutralDisplayText(rowData: any): string {
    if (!rowData?.cableNeutralSettingAvailable) return '';

    return rowData.cableNeutralSettingDisplay ?? '';
  }

  /**
   * Decodes a composite neutral dropdown value back into CableNeutral fields.
   * "type:0"  → { reducedNeutral: Auto, reducedNeutralSizeId: null }
   * "type:1"  → { reducedNeutral: Double, reducedNeutralSizeId: null }
   * "size:25" → { reducedNeutral: Manual, reducedNeutralSizeId: 25 } (e.g.)
   */
  private decodeCableNeutralValue(compositeValue: string): {
    reducedNeutral: ReducedNeutral;
    reducedNeutralSizeId: number | null;
  } {
    if (compositeValue.startsWith('type:')) {
      const enumValue = parseInt(compositeValue.split(':')[1], 10) as ReducedNeutral;
      return { reducedNeutral: enumValue, reducedNeutralSizeId: null };
    }
    // e.g. "size:25"
    const sizeId = parseInt(compositeValue.split(':')[1], 10);
    return { reducedNeutral: ReducedNeutral.Manual, reducedNeutralSizeId: sizeId };
  }

  //
  // Private helpers
  //

  /**
   * Finds the original DisplayableViewCable for a given cable ID
   * and builds a ViewCable from it (incorporating any grid edits from rowData).
   */
  private buildViewCableFromRow(rowData: Record<string, any>): ViewCable {
    const cableId = rowData['id'] as string;

    // Find the original cable from the bulk cables list to get the full ViewCable structure
    const originalCable = this.bulkCablesSignal().find((c) => c.id === cableId);

    // Build ViewCable using the original cable as the base,
    // overlaying any values the user may have edited in the grid
    // TODO
    // TODO: we may need to add logic for rowData if we add other columns
    // TODO
    const viewCable: ViewCable = {
      id: cableId,
      name: rowData['name'] ?? originalCable?.name,
      description: rowData['description'] ?? originalCable?.description,
      cableType: rowData['cableTypeId'] != null
        ? { id: rowData['cableTypeId'] }
        : originalCable?.cableType,
      installationMethod: rowData['installationMethodId'] != null
        ? { id: rowData['installationMethodId'] }
        : originalCable?.installationMethod,
      connectionType: rowData['connectionType'] != null
        ? rowData['connectionType']
        : originalCable?.connectionType,
      cableLength: (rowData['length'] != null || rowData['designAllowance'] != null)
        ? {
          ...originalCable?.cableLength,
          ...(rowData['length'] != null && { length: rowData['length'] }),
          ...(rowData['designAllowance'] != null && {
            overrideDesignAllowance: rowData['designAllowance'].overrideDesignAllowance,
            overrideDesignAllowanceType: rowData['designAllowance'].overrideDesignAllowanceType,
            shouldOverrideDesignAllowance: rowData['designAllowance'].shouldOverrideDesignAllowance,
          }),
        }
        : originalCable?.cableLength,
      cableThermalSettings: rowData['temperature'] != null
        ? { ...originalCable?.cableThermalSettings, temperature: rowData['temperature'] }
        : originalCable?.cableThermalSettings,
      configuration: rowData['configurationValue'] != null
        ? rowData['configurationValue']
        : originalCable?.configuration,
      cableMaterial: originalCable?.cableMaterial,
      conduitTrunkingMaterial: rowData['conduitTrunkingMaterialValue'] != null
        ? rowData['conduitTrunkingMaterialValue']
        : originalCable?.conduitTrunkingMaterial,
      grouping: originalCable?.grouping,
      euroClassification: originalCable?.euroClassification,
      complianceRules: (rowData['compliesTo5226201Or5226204'] != null || rowData['compliesTo5226202Or5226203'] != null || rowData['compliesTo5226204'] != null)
        ? {
          ...originalCable?.complianceRules,
          // Conditional spread: if rowData['compliesTo5226201Or5226204'] is set, spread { concealedInCeilingsOrFloorsComplianceRule } into the object;
          // otherwise "&&" short-circuits to false and spreading false is a no-op.
          ...(rowData['compliesTo5226201Or5226204'] != null && {
            concealedInCeilingsOrFloorsComplianceRule: {
              ...originalCable?.complianceRules?.concealedInCeilingsOrFloorsComplianceRule,
              compliesTo5226201Or5226204: rowData['compliesTo5226201Or5226204'],
            }
          }),
          ...((rowData['compliesTo5226202Or5226203'] != null || rowData['compliesTo5226204'] != null) && {
            concealedInWallsOrPartitionsComplianceRule: {
              ...originalCable?.complianceRules?.concealedInWallsOrPartitionsComplianceRule,
              ...(rowData['compliesTo5226202Or5226203'] != null && { compliesTo5226202Or5226203: rowData['compliesTo5226202Or5226203'] }),
              ...(rowData['compliesTo5226204'] != null && { compliesTo5226204: rowData['compliesTo5226204'] }),
            }
          }),
        }
        : originalCable?.complianceRules,
      deratingOverrides: originalCable?.deratingOverrides,
      inGroundProperties: (rowData['depthOfLay'] != null
        || rowData['soilThermalResistivityValue'] != null
        || rowData['biccThermalResistivityValue'] != null
        || rowData['groundThermalResistivityValue'] != null)
        ? {
          ...originalCable?.inGroundProperties,
          // Conditional spread: if rowData['depthOfLay'] is set, spread { depthOfLay } into the object;
          // otherwise "&&"" short-circuits to false and spreading false is a no-op.
          ...(rowData['depthOfLay'] != null && { depthOfLay: rowData['depthOfLay'] }),
          ...((rowData['biccThermalResistivityValue'] != null || rowData['groundThermalResistivityValue'] != null || rowData['soilThermalResistivityValue'] != null) && {
            soilThermalResistivity: rowData['biccThermalResistivityValue']
              ?? rowData['groundThermalResistivityValue']
              ?? rowData['soilThermalResistivityValue']
          }),
        }
        : originalCable?.inGroundProperties,
      thermalInsulation: (rowData['distance'] != null || rowData['ciMode'] != null || rowData['ciOverride'] != null)
        ? {
          ...originalCable?.thermalInsulation,
          ...(rowData['distance'] != null && { distance: rowData['distance'] }),
          ...(rowData['ciMode'] != null && { shouldOverrideCi: rowData['ciMode'] }),
          ...(rowData['ciOverride'] != null && { overrideCi: rowData['ciOverride'] }),
        }
        : originalCable?.thermalInsulation,
      cableNeutralSetting: rowData['cableNeutralSettingValue'] != null
        ? (() => {
            const decoded = this.decodeCableNeutralValue(rowData['cableNeutralSettingValue']);
            return {
              reducedNeutral: decoded.reducedNeutral,
              reducedNeutralSizeId: decoded.reducedNeutralSizeId
                ?? originalCable?.cableNeutralSetting?.reducedNeutralSizeId ?? 0,
            };
          })()
        : originalCable?.cableNeutralSetting,
      size: rowData['sizeValue'] != null
        ? (() => {
            const decoded = this.decodeCableSizeValue(rowData['sizeValue']);
            return {
              id: decoded.isAuto ? (originalCable?.size?.id ?? 0) : decoded.id,
              isAuto: decoded.isAuto,
            };
          })()
        : originalCable?.size,
      earthFaultDisconnectionTime: rowData['earthFaultValue'] != null
        ? (() => {
            const decoded = decodeEarthFaultValue(rowData['earthFaultValue']);
            return {
              maxDisconnectionTimeMode: decoded.maxDisconnectionTimeMode,
              disconnectionTime: decoded.disconnectionTime
                ?? originalCable?.earthFaultDisconnectionTime?.disconnectionTime ?? 0,
            };
          })()
        : originalCable?.earthFaultDisconnectionTime,
      parallelCablesSettings: (rowData['noInParallel'] != null || rowData['isSpacedMoreThanTwo'] != null)
        ? {
          ...originalCable?.parallelCablesSettings,
          ...(rowData['noInParallel'] != null && { noInParallel: rowData['noInParallel'] }),
          ...(rowData['isSpacedMoreThanTwo'] != null && { isSpacedMoreThanTwo: rowData['isSpacedMoreThanTwo'] }),
        }
        : originalCable?.parallelCablesSettings,
      groupedCablesSettings: (rowData['noInGroup'] != null || rowData['groupingArrangementValue'] != null || rowData['noOfSupports'] != null || rowData['spacing'] != null)
        ? {
          ...originalCable?.groupedCablesSettings,
          ...(rowData['noInGroup'] != null && { noInGroup: rowData['noInGroup'] }),
          ...(rowData['groupingArrangementValue'] != null && { groupingArrangement: rowData['groupingArrangementValue'] }),
          ...(rowData['noOfSupports'] != null && { noOfSupports: rowData['noOfSupports'] }),
          ...(rowData['spacing'] != null && { spacing: rowData['spacing'] }),
        }
        : originalCable?.groupedCablesSettings,
      cpc: originalCable?.cpc,
    };

    return viewCable;
  }

  /**
   * Strips display-only properties from a DisplayableViewCable,
   * returning a plain ViewCable suitable for the API request body.
   */
  private stripDisplayProperties(cable: any): ViewCable | null {
    if (!cable) return null;

    const {
      connectionTypeDisplayName,
      cableTypeDisplayName,
      sizeDisplayName,
      installationMethodDisplayName,
      cableMaterialDisplayName,
      cableLengthDisplayName,
      euroClassificationDisplayName,
      earthFaultDisconnectionTimeDisplayName,
      cableNeutralSettingDisplayName,
      cpcDisplayName,
      lastVerifiedDateTimeUtcDisplayName,
      displayableCableThermalInsulation,
      cableThermalSettingsDisplayName,
      displayableComplianceRules,
      displayableInGroundProperties,
      displayableConfiguration,
      displayableConduitTrunkingMaterial,
      displayableParallelCablesSettings,
      displayableGroupedCablesSettings,
      displayableCableCalculation,
      ...viewCable
    } = cable;

    return viewCable as ViewCable;
  }

  /**
   * Collects all current states of the cables that were modified (as ViewCable[])
   * and dispatches the batch-apply action to persist changes to the backend.
   */
  private async applyCableChanges(): Promise<void> {
    const projectId = this.projectId;
    if (!projectId) return;

    const grid = this.bulkEditGrid()?.gridInstance;
    if (grid?.hasEditData()) {
      try {
        await grid.saveEditData();
        if (this.bulkEditFacade.batchUpdatingSignal()) {
          await firstValueFrom(
            this.batchUpdating$.pipe(
              /* 
                The guard makes skipWhile redundant in the normal flow( happy path: batchUpdating goes true → API call → batchUpdating goes false), 
                but it's a useful safeguard in case of unexpected state changes(
                e.g: the signal somehow emits false before true - a stale emission from toObservable's internal effect scheduler)
               */
              skipWhile((batchUpdateState) => !batchUpdateState),
              filter((batchUpdateState) => !batchUpdateState), // pass only the emission when batchUpdating goes back to false, indicating the batch update has completed
              take(1)
            )
          );
        }
      } catch (err) {
          throw err;
      }
      /* 
        Both batchUpdateCablesFailure and batchUpdateCablesSuccess set batchUpdating to false, so the error signal is checked 
        to determine if the batch update failed. Differentiate success vs failure cases after the batch update completes.
        Guard: if the batch update failed (batchUpdateCablesFailure set batchUpdating: false but also sets an error state),
        don't proceed with apply.
      */
      if (this.bulkEditFacade.batchUpdateErrorSignal()) {
        console.error('Apply cable changes: batch update error', this.bulkEditFacade.batchUpdateErrorSignal());
        return;
      }
    }

    const modifiedIds = this.bulkEditFacade.modifiedCableIdsSignal();
    if (modifiedIds.length === 0) return; // nothing to apply
    const cables = this.bulkCablesSignal();

    // Strip display-only properties to get plain ViewCable[] for the API
    // Only send cables that were actually modified since the last apply
    const modifiedIdSet = new Set(modifiedIds);
    const proposedStates = cables
      .filter((cable) => cable.id != null && modifiedIdSet.has(cable.id))
      .map((cable) => this.stripDisplayProperties(cable))
      .filter((vc): vc is ViewCable => vc !== null);

    if (proposedStates.length === 0) return;
    this.bulkEditFacade.batchApplyCables(projectId, proposedStates);
  }

  private getComplianceRulesResult(
    displayableComplianceRules: DisplayableComplianceRules,
    complianceRules: ComplianceRule
  ): string {
    if (displayableComplianceRules?.availableInCeilingsOrFloors) {
      if (complianceRules?.concealedInCeilingsOrFloorsComplianceRule?.compliesTo5226201Or5226204) {
        return this.columnStrings.complianceRulesCompliant;
      }
      return this.columnStrings.complianceRulesNonCompliant;
    }
    if (displayableComplianceRules?.availableInWallsOrPartitions) {
      if (complianceRules?.concealedInWallsOrPartitionsComplianceRule?.compliesTo5226204) {
        return this.columnStrings.complianceRulesCompliant;
      }
      if (complianceRules?.concealedInWallsOrPartitionsComplianceRule?.compliesTo5226202Or5226203) {
        return this.columnStrings.complianceRulesCompliantWithWarning;
      }
      return this.columnStrings.complianceRulesNonCompliant;
    }
    return '';
  }
  
  /**
   * Returns the "Auto" label that includes the calculated size if available.
   * If a calculated phase size is available it is appended in parentheses: e.g. "Auto (1.5 mm²)"
   */
  private getAutoWithCalculatedSizeLabel(autoLabel: string, calculatedSizeDisplay?: string | null): string {
    return calculatedSizeDisplay ? `${autoLabel} (${calculatedSizeDisplay})` : autoLabel;
  }

  //
  // Cable Size helpers
  //

  /**
   * Encodes the cable's size setting into a composite string key
   * for the dropdown:
   * "auto" (isAuto=true)
   * "id:25" (manual size ID) (e.g.)
   */
  private encodeCableSizeValue(cable: DisplayableViewCable): string | null {
    const setting = cable.size;
    if (!setting) return null;

    if (setting.isAuto) {
      return 'auto';
    }
    return `id:${setting.id}`;
  }

  /**
   * Resolves the display text for the size column
   */
  private resolveCableSizeDisplayText(rowData: any): string {
    if (!rowData) return '';

    const compositeValue = rowData.sizeValue as string | null;
    if (!compositeValue) return this.preserveSpaces(rowData.sizeDisplay ?? '');

    // Auto cables always display "Auto"
    if (compositeValue === 'auto') {
      return this.getAutoWithCalculatedSizeLabel(this.columnStrings.auto, rowData.calculatedPhaseSizeDisplay);
    }

    // 1. Try cable-specific options first (rating is per-cable, not global)
    // This step is required because the Cable Size column is set as "event.editorName = 'dxSelectBox'" in the onEditorPreparing method
    const cableId = rowData.id as string;
    if (cableId) {
      const cableOpts = this.bulkEditFacade.rowOptionsSignal()[cableId]?.options?.size;
      if (cableOpts?.id?.availableOptions) {
        const decoded = this.decodeCableSizeValue(compositeValue);
        const found = cableOpts.id.availableOptions.find((o: any) => o.value === decoded.id);
        if (found) {
          return this.formatCableSizeDisplay(found.size, found.rating);
        }
      }
    }

    // 2. Fallback to the initial display text from the backend (sizeDisplayName)
    //    This is always correct per-cable.
    return this.preserveSpaces(rowData.sizeDisplay ?? '');
  }

  /**
   * Replaces runs of multiple regular spaces with non-breaking spaces (\u00A0)
   * so they are preserved in HTML rendering instead of being collapsed.
   */
  private preserveSpaces(text: string): string {
    return text.replace(/ {2,}/g, (match) => '\u00A0'.repeat(match.length));
  }

  /**
   * Decodes a composite size dropdown value back into CableSize fields.
   * "auto"  → { id: 0, isAuto: true }
   * "id:25" → { id: 25, isAuto: false } (e.g.)
   */
  private decodeCableSizeValue(compositeValue: string): { id: number; isAuto: boolean } {
    if (compositeValue === 'auto') {
      return { id: 0, isAuto: true };
    }
    // e.g. "id:25"
    const sizeId = parseInt(compositeValue.split(':')[1], 10);
    return { id: sizeId, isAuto: false };
  }

  /**
   * Formats a cable size option for display: "1.5 mm²      16 A"
   * Matches the format from cable-size-rating.ui.html
   */
  private formatCableSizeDisplay(size: number, rating: number): string {
    return `${size}\u00A0mm²\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0${rating}\u00A0A`;
  }

  //
  // Thermal Insulation helpers
  //

  private hideCiOverride(isThermalInsulationAvailable: boolean, ciMode: boolean): boolean {
    // "ciMode !== true" is the equivalent of saying: "if ciMode is not Manual"
    return !isThermalInsulationAvailable || ciMode !== true;
  }

  private buildOptimisticCableRowChanges(cable: DisplayableViewCable,newData: Record<string, any>): Record<string, any> {
    const localChanges: Record<string, any> = {};

    // Update only the fields that are present in newData, to avoid overwriting unchanged fields
    if ('name' in newData) {
      localChanges['name'] = newData['name'];
    }

    if ('description' in newData) {
      localChanges['description'] = newData['description'];
    }

    if ('euroClassification' in newData && newData['euroClassification']?.displayValue) {
      localChanges['euroClassificationDisplayValue'] = newData['euroClassification'].displayValue;
    }

    const editedThermalResistivity = 'biccThermalResistivityValue' in newData
      ? newData['biccThermalResistivityValue']
      : ('groundThermalResistivityValue' in newData ? newData['groundThermalResistivityValue'] : undefined);

    if (editedThermalResistivity !== undefined) {
      localChanges['inGroundProperties'] = {
        ...cable.inGroundProperties,
        soilThermalResistivity: editedThermalResistivity,
      };
    }

    return localChanges;
  }

  //
  // Soil Thermal Resistivity helpers
  //

  private readonly biccThermalResistivityValidation: NumberValidation = {
    minValue: 0.8,
    minValueInclusive: true,
    maxValue: 2.5,
    maxValueInclusive: true,
  };

  private applyThermalResistivityColumnVisibility(columns: BulkEditColumnOptions[]): BulkEditColumnOptions[] {
    return columns.map((column) => {
      // If the column has nested columns, recursively apply visibility rules to them
      if (column.columns?.length) {
        // Recursively apply visibility rules to nested columns
        const nestedColumns = this.applyThermalResistivityColumnVisibility(column.columns);

        // Check if any of the nested columns are thermal resistivity columns
        const isThermalResistivityGroup = nestedColumns.some(
          (nestedColumn) => nestedColumn.dataField === 'biccThermalResistivityValue' || nestedColumn.dataField === 'groundThermalResistivityValue'
        );

        // If the group contains thermal resistivity columns, 
        // set the visibility of the group based on the visibility of its nested columns
        return {
          ...column,
          columns: nestedColumns,
          ...(isThermalResistivityGroup
            ? { visible: this.showBiccThermalResistivityColumn() || this.showGroundThermalResistivityColumn() }
            : {}),
        };
      }

      // If the column is a thermal resistivity column, apply visibility rules
      if (column.dataField === 'biccThermalResistivityValue') {
        return { ...column, visible: this.showBiccThermalResistivityColumn() };
      }

      // If the column is a ground thermal resistivity column, apply visibility rules
      if (column.dataField === 'groundThermalResistivityValue') {
        return { ...column, visible: this.showGroundThermalResistivityColumn() };
      }

      return column;
    });
  }

  private getInstallationMethodOption(
    cable: DisplayableViewCable,
    rowOptions?: { options?: { installationMethod?: { id?: { availableOptions?: InstallationMethodSelectionOption[] } } } | null } | null
  ): InstallationMethodSelectionOption | undefined {
    const installationMethodId = cable.installationMethod?.id;
    if (installationMethodId == null) {
      return undefined;
    }

    // If rowOptions is provided, look for the installation method option in the available options
    return rowOptions?.options?.installationMethod?.id?.availableOptions?.find(
      (option) => option.value === installationMethodId
    );
  }

  private isGroundThermalResistivityAvailable(
    cable: DisplayableViewCable,
    rowOptions?: { options?: { installationMethod?: { id?: { availableOptions?: InstallationMethodSelectionOption[] } } } | null } | null
  ): boolean {
    const installationMethodOption = this.getInstallationMethodOption(cable, rowOptions);

    // If the installation method option explicitly specifies isInGround or isBicc, 
    // use those values to determine availability
    if (installationMethodOption?.isInGround != null || installationMethodOption?.isBicc != null) {
      return installationMethodOption.isInGround === true && installationMethodOption.isBicc !== true;
    }

    // If the installation method option does not specify isInGround or isBicc, fall back to the cable's properties
    return cable.cableThermalSettingsDisplayName?.isInGround === true
      && cable.displayableInGroundProperties?.soilThermalResistivitySelOptionsAvailable === true;
  }

  private isBiccThermalResistivityAvailable(
    cable: DisplayableViewCable,
    rowOptions?: { options?: { installationMethod?: { id?: { availableOptions?: InstallationMethodSelectionOption[] } } } | null } | null
  ): boolean {
    const installationMethodOption = this.getInstallationMethodOption(cable, rowOptions);

    // If the installation method option explicitly specifies isBicc, use that value to determine availability
    if (installationMethodOption?.isBicc != null) {
      return installationMethodOption.isBicc === true;
    }

    // If the installation method option does not specify isBicc, fall back to the cable's properties
    return cable.cableThermalSettingsDisplayName?.isInGround === true
      && cable.displayableInGroundProperties?.depthOfLayAvailable === true
      && cable.displayableInGroundProperties?.soilThermalResistivitySelOptionsAvailable !== true;
  }

  private resolveBiccThermalResistivityDisplayText(rowData: any): string {
    if (!rowData?.biccThermalResistivityAvailable) {
      return '';
    }

    return rowData.biccThermalResistivityValue ?? '';
  }

  /**
   * Resolves the display text for the soil thermal resistivity value.
   */
  private resolveGroundThermalResistivityDisplayText(rowData: any): string {
    if (!rowData?.groundThermalResistivityAvailable) {
      return '';
    }

    return rowData.groundThermalResistivityValue ?? '';
  }

  //
  // Configuration helpers
  //

  /**
   * Resolves the display text for the configuration value.
   */
  private resolveConfigurationDisplayText(rowData: any): string {
    if (!rowData?.configurationAvailable) return '';

    return rowData.configurationDisplay ?? '';
  }

  //
  // Conduit Trunking Material helpers
  //
  
  /**
   * Resolves the display text for the conduit trunking material value.
   */
  private resolveConduitTrunkingMaterialDisplayText(rowData: any): string {
    if (!rowData?.conduitTrunkingMaterialAvailable) return '';

    return rowData.conduitTrunkingMaterialDisplay ?? '';
  }

  //
  // Grouped Cables Settings helpers
  //
  
  /**
   * Resolves the display text for the grouping arrangement value.
   */
  private resolveGroupingArrangementDisplayText(rowData: any): string {
    if (!rowData?.groupingArrangementAvailable) return '';

    return rowData.groupingArrangementDisplay ?? '';
  }

  /**
   * Resolves the display text for the number of supports value.
   */
  private resolveNoOfSupportsDisplayText(rowData: any): string {
    if (!rowData?.noOfSupportsAvailable) return '';
    return rowData.noOfSupports != null ? String(rowData.noOfSupports) : '';
  }

  /**
   * Resolves the display text for the spacing value.
   */
  private resolveSpacingDisplayText(rowData: any): string {
    if (!rowData?.spacingModeSelectionAvailable) return '';
    return rowData.spacing != null ? String(rowData.spacing) : '';
  }

  //TODO
  //TODO: replace all CustomStores in this file with createLookupCustomStore like we did for createEarthFaultCustomStore
  //TODO

  //
  // Cable Type CustomStore
  //

  /**
   * Creates a DevExtreme CustomStore for the Cable Type dropdown editor.
   *
   * Why this pattern?
   * - When the dropdown opens, DevExtreme needs to show the current value immediately (no "Select..." flash).
   * - The full list of options may not be available yet (API call in progress).
   * - This store returns a "stub" item for the current value so the editor can resolve it instantly.
   * - Once the API responds, the store resolves with the full list of options.
   *
   * How it works:
   * - load(): Returns a Promise of the dropdown items.
   *   - If options are already cached, resolves immediately with the full list.
   *   - If not, returns a stub item for the current value, and waits for the API response.
   *   - Uses firstValueFrom to "wait for the first valid result" from the observable.
   *   - .catch(() => stubItem) ensures that if the observable errors, the stub item is returned.
   * - byKey(): Returns a Promise for a single item (by value).
   *   - Used by DevExtreme to resolve the display text for the current value.
   *   - Returns the stub item for the current value.
   *   - Ensures the editor always shows the correct text, even before the full list loads.
   */
  private createCableTypeCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        // 1. Try to resolve immediately from cache (full options already loaded)
        const allRowOptions = this.bulkEditFacade.rowOptionsSignal();
        const cached = allRowOptions[cableId];

        if (cached?.options?.cableType?.id?.availableOptions) {
          // Full list is ready, resolve immediately
          return Promise.resolve(this.mapCableTypeOptions(cached.options.cableType.id.availableOptions));
        }

        // 2. Build a stub item for the current value so the editor can resolve it instantly
        // This prevents the "Select..." flash while waiting for the API
        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        // 3. Wait for the real options to arrive (API response)
        // - firstValueFrom converts an observable stream (which can emit many values over time) into a single Promise (which resolves once). 
        //   DevExtreme's CustomStore.load() requires a Promise, so this is the bridge.
        //   Without it, the observable would keep emitting every time the store changes — but we only need the first valid result.
        // - filter: Only passes when options are loaded and not loading
        // - map: Transforms to dropdown format
        // - .catch(() => stubItem): If the observable errors, fallback to stub item
        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.cableType?.id?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapCableTypeOptions(rowOpt!.options!.cableType.id.availableOptions))
          )
        ).catch(() => stubItem);
      },
      // byKey: Used by DevExtreme to resolve the display text for the current value
      // Ensures the editor always shows the correct text, even before the full list loads
      byKey: (key: number) => {
        // 1. Return the stub item for the current value
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }

        // 2. If not found, return null (DevExtreme will show nothing)
        return Promise.resolve(null);
      },
    });
  }

  private mapCableTypeOptions(availableOptions: any[]): {
    value: number;
    description: string;
    descriptionLine: string;
    materialWithCodesLine: string;
    disabled: boolean;
  }[] {
    return availableOptions.map((opt: any) => ({
      value: opt.value,
      description: this.formatCableTypeDisplay(opt.description, opt.material, opt.codes),
      descriptionLine: opt.description ?? '',
      materialWithCodesLine: this.formatCableTypeMaterialWithCodes(opt.material, opt.codes),
      disabled: !opt.available,
    }));
  }

  //
  // Installation Method CustomStore
  //

  private createInstallationMethodCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        if (cached?.options?.installationMethod?.id?.availableOptions) {
          return Promise.resolve(this.mapInstallationMethodOptions(cached.options.installationMethod.id.availableOptions));
        }

        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.installationMethod?.id?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapInstallationMethodOptions(rowOpt!.options!.installationMethod!.id.availableOptions))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }

        return Promise.resolve(null);
      },
    });
  }

  private mapInstallationMethodOptions(availableOptions: any[]): { value: number; description: string }[] {
    return availableOptions.map((opt: any) => ({
      value: opt.value,
      description: opt.description,
    }));
  }

  //
  // Cable Neutral Setting CustomStore
  //

  private createCableNeutralCustomStore(
    cableId: string,
    currentValue: string | null,
    currentDisplayText: string,
    calculatedNeutralSizeDisplay?: string | null
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        const neutralOpts = cached?.options?.cableNeutralSetting;
        if (neutralOpts) {
          return Promise.resolve(this.mapCableNeutralOptions(neutralOpts, calculatedNeutralSizeDisplay));
        }

        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.cableNeutralSetting && !rowOpt.loading),
            map((rowOpt) => this.mapCableNeutralOptions(rowOpt!.options!.cableNeutralSetting!, calculatedNeutralSizeDisplay))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: string) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }

        return Promise.resolve(null);
      },
    });
  }

  /**
   * Maps NeutralSizeConductorOptions into a flat dropdown list:
   * [Auto, Double, ...manualSizes]
   *
   * Order: Auto first, then Double, then all neutral size options.
   */
  private mapCableNeutralOptions(opts: NeutralSizeConductorOptions, calculatedNeutralSizeDisplay?: string | null): { value: string; description: string; disabled: boolean }[] {
    const items: { value: string; description: string; disabled: boolean }[] = [];

    // 1. Add Auto and Double from reducedNeutral options (in enum order: Auto=0, Double=1)
    const rnOpts = opts.reducedNeutral?.availableOptions ?? [];
    for (const opt of rnOpts) {
      if (opt.value === ReducedNeutral.Auto) {
        const autoLabel = opt.displayValue ?? '';
        items.push({
          value: `type:${opt.value}`,
          description: this.getAutoWithCalculatedSizeLabel(autoLabel, calculatedNeutralSizeDisplay),
          disabled: !opt.available,
        });
      }
      else if (opt.value === ReducedNeutral.Double) {
        items.push({
          value: `type:${opt.value}`,
          description: opt.displayValue ?? '',
          disabled: !opt.available,
        });
      }
    }

    // 2. Add manual size options
    const sizeOpts = opts.reducedNeutralSizeId?.availableOptions ?? [];
    for (const opt of sizeOpts) {
      if (opt.value != null) {
        items.push({
          value: `size:${opt.value}`,
          description: opt.displayValue ?? '',
          disabled: !opt.available
        });
      }
    }

    return items;
  }

  //
  // Cable Size CustomStore
  //
  private createCableSizeCustomStore(
    cableId: string,
    currentValue: string | null,
    currentDisplayText: string,
    calculatedPhaseSizeDisplay?: string | null
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        const sizeOpts = cached?.options?.size;
        if (sizeOpts) {
          return Promise.resolve(this.mapCableSizeOptions(sizeOpts, calculatedPhaseSizeDisplay));
        }

        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.size && !rowOpt.loading),
            map((rowOpt) => this.mapCableSizeOptions(rowOpt!.options!.size!, calculatedPhaseSizeDisplay))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: string) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }

        return Promise.resolve(null);
      },
    });
  }

  /**
   * Maps CableSizeOptions into a flat dropdown list:
   * [Auto, ...sizeOptions]
   *
   * "Auto" is always the first item, followed by all available size options.
   */
  private mapCableSizeOptions(opts: CableSizeOptions, calculatedPhaseSizeDisplay?: string | null): { value: string; description: string; disabled: boolean }[] {
    const items: { value: string; description: string; disabled: boolean }[] = [];

    // 1. Add "Auto" as the first item
    items.push({
      value: 'auto',
      description: this.getAutoWithCalculatedSizeLabel(this.columnStrings.auto, calculatedPhaseSizeDisplay),
      disabled: false,
    });

    // 2. Add all size options
    const availableOptions = opts.id?.availableOptions ?? [];
    for (const opt of availableOptions) {
      items.push({
        value: `id:${opt.value}`,
        description: this.formatCableSizeDisplay(opt.size, opt.rating),
        disabled: !opt.available,
      });
    }

    return items;
  }

  //
  // Soil Thermal Resistivity CustomStore
  //

  private createSoilThermalResistivityCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        const selOpts = cached?.options?.inGroundProperties?.soilThermalResistivitySelOptions;
        if (selOpts) {
          return Promise.resolve(this.mapOptionsWithoutDisplayValue(selOpts.availableOptions));
        }

        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.inGroundProperties?.soilThermalResistivitySelOptions && !rowOpt.loading),
            map((rowOpt) => this.mapOptionsWithoutDisplayValue  (
              rowOpt!.options!.inGroundProperties!.soilThermalResistivitySelOptions.availableOptions
            ))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }
        return Promise.resolve(null);
      },
    });
  }

  private mapOptionsWithoutDisplayValue(
    availableOptions: Array<{ value: number | null; displayValue: string | null; available: boolean }>
  ): { value: number; description: string; disabled: boolean }[] {
    return availableOptions
      .filter((opt) => opt.value != null)
      .map((opt) => ({
        value: opt.value!,
        // Intentionally not showing displayValue
        // i.e. description: opt.displayValue ?? String(opt.value!),
        description: String(opt.value!),
        disabled: !opt.available,
      }));
  }

  //
  // Configuration CustomStore
  //

  private createConfigurationCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        if (cached?.options?.configuration?.availableOptions) {
          return Promise.resolve(this.mapOptions(cached.options.configuration.availableOptions));
        }
        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];
        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.configuration?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapOptions(rowOpt!.options!.configuration!.availableOptions))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }
        return Promise.resolve(null);
      },
    });
  }

  private mapOptions(availableOptions: any[]): { value: number; description: string; disabled: boolean }[] {
    return availableOptions.map((opt: any) => ({
      value: opt.value,
      description: opt.displayValue ?? '',
      disabled: !opt.available
    }));
  }

  //
  // Conduit Trunking Material CustomStore
  //

  private createConduitTrunkingMaterialCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        if (cached?.options?.conduitTrunkingMaterial?.conduitTrunkingMaterial?.availableOptions) {
          return Promise.resolve(this.mapOptions(cached.options.conduitTrunkingMaterial.conduitTrunkingMaterial.availableOptions));
        }
        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];
        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.conduitTrunkingMaterial?.conduitTrunkingMaterial?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapOptions(rowOpt!.options!.conduitTrunkingMaterial!.conduitTrunkingMaterial!.availableOptions))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }
        return Promise.resolve(null);
      },
    });
  }

  //
  // Grouping Arrangement CustomStore
  //

  private createGroupingArrangementCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        if (cached?.options?.groupedCablesSettings?.groupingArrangement?.availableOptions) {
          return Promise.resolve(this.mapOptions(cached.options.groupedCablesSettings.groupingArrangement.availableOptions));
        }
        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];
        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.groupedCablesSettings?.groupingArrangement?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapOptions(rowOpt!.options!.groupedCablesSettings!.groupingArrangement!.availableOptions))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }
        return Promise.resolve(null);
      },
    });
  }

  //
  // No Of Supports CustomStore
  //

  private createNoOfSupportsCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        if (cached?.options?.groupedCablesSettings?.noOfSupports?.availableOptions) {
          return Promise.resolve(this.mapOptions(cached.options.groupedCablesSettings.noOfSupports.availableOptions));
        }
        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];
        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.groupedCablesSettings?.noOfSupports?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapOptions(rowOpt!.options!.groupedCablesSettings!.noOfSupports!.availableOptions))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }
        return Promise.resolve(null);
      },
    });
  }

  //
  // Spacing CustomStore
  //

  private createSpacingCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        if (cached?.options?.groupedCablesSettings?.spacing?.selectionOptions?.availableOptions) {
          return Promise.resolve(this.mapOptionsWithoutDisplayValue(cached.options.groupedCablesSettings.spacing.selectionOptions.availableOptions));
        }
        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];
        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.groupedCablesSettings?.spacing?.selectionOptions?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapOptionsWithoutDisplayValue(rowOpt!.options!.groupedCablesSettings!.spacing!.selectionOptions!.availableOptions))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }
        return Promise.resolve(null);
      },
    });
  }
}
