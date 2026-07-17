import { DataType, TemplateFieldInfo, DataEntryMode } from '@hcworkspace/ecui/utils-common-model';
import { TypeId } from './TypeId';
import { EstimateItem } from './estimate-item';
import { WbsItem } from './WbsItem';
import { WbsType } from './WbsType';
import { CostType } from './cost-type';
import { CostItem } from './cost-item';
import { CostItemValueToTextMaps } from './cost-item-value-to-text-maps';
import { CostCenter } from './cost-center';
import { ItemDto as EstimateItemDto, CostCenterDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ConversionUnitKey, CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { WbsItemDto, WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { TranslocoService } from '@jsverse/transloco';
import { TotalsPageItemValueToTextMaps, TotalsPageRowItem } from './totals-page-row-item';
import { TotalsPageItem, TotalsPageItemCalculatedValue } from './totalspageitem';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { Estimate, EstimateInfo, EstimateInfoSections } from './estimate';
import {
  EstimateInfoSectionClient,
  EstimateInfoSectionJobEstimate,
} from '@hcworkspace/ecui/shared/estimates/data-access';

export enum DefaultFormat {
  // variable decimals, 0 to 4.  Hide zeros
  takeoffQuantity = 'V4:Z-',

  // 2 decimals, show currency symbol. Hide zeros
  total = 'C2:Z-',

  totalsPage = 'C0:Z-',

  // 2 decimals, show currency symbol. Hide zeros
  unitCostRate = 'C2:Z-',

  // all other number: variable decimals, 0 to 3.  Hide zeros
  number = 'V3:Z-',

  boolean = 'BY',

  datetime = 'D2:T3',
}

enum DefaultWidth {
  description = 400,
  itemCode = 120,

  // This is sized also so columns labels with  "Subcontractor" won't clip to "Subcontracto" :)
  number = 110,

  // a little extra room for currency symbol, which might display as $10.50 or 10.50 EUR or whatever
  currency = 120,

  // a bit wider than we really need, but "Subcontractor" is a long word and this width prevents clipping of TWINE view labels
  prodUnit = 110,

  // for crews, equipment, and eventually material price codes
  costItemCode = 150,

  unit = 80,
  wbsCode = 150,
  wbsName = 250,
  wbsLevelName = 150,

  id = 250, // for debugging
  icon = 80,
  boolean = 80,

  name = 250,

  datetime = 200,
  enum = 100,
  // any field not listed above
  default = 150,
}

export class EstimateFieldInfoTemplates {
  static estimateInfoEstimateSectionPath =
    Estimate.nameof('estimateInfo') +
    '.' +
    EstimateInfo.nameof('sections') +
    '.' +
    FieldPath.nameof<EstimateInfoSections>('jobEstimate');
  static estimateInfoClientEstimateSectionPath =
    Estimate.nameof('estimateInfo') +
    '.' +
    EstimateInfo.nameof('sections') +
    '.' +
    FieldPath.nameof<EstimateInfoSections>('client');

  // NOTE: if you want to include ids for debugging in your grid, go to
  // EstimateItem.categorizeEstimateItemFields() and then comment out the line that removes id fields.
  // Just make sure you uncomment it out before committing chnages.

  // If you want to add a any other field to the grid that is not part of the official list, add the field here
  // (don't forget to correctly set the "dataType" here!) and run TWINE. Then insert the field into the
  // grid (have to search using the fieldName), save your view, and then come back and remove (or comment
  // out) the field you added.
  // For example:
  //{ fieldInfo: { fieldDisplayName: "Is Assemby Member", fieldName: EstimateItem.nameof("isAssemblyMember"), dataType: DataType.Boolean, /*wordWrap: false, */ format: "", width: DefaultWidth.boolean, align: "left", readOnly: false, nonEditable: false,displayAsIcon: false, valueToTextMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined }, templateTableTypeId: "", templateTestProperty: "" },
  static templateFieldsEstimateItems: TemplateFieldInfo[] = [
    {
      fieldInfo: {
        fieldDisplayName: 'Id',
        fieldName: EstimateItem.nameof('id'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.id,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Parent Id',
        fieldName: EstimateItem.nameof('parentItemId'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.id,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Formula Id',
        fieldName: EstimateItem.nameof('formulaId'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.id,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Assemby Header Id',
        fieldName: EstimateItem.nameof('assemblyHeaderId'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.id,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Assemby Member Id',
        fieldName: EstimateItem.nameof('assemblyMemberId'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.id,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },

    {
      fieldInfo: {
        fieldDisplayName: 'Last Modified On',
        fieldName: EstimateItem.nameof('lastModifiedOn'),
        dataType: DataType.Date,
        /*wordWrap: false, */ format: DefaultFormat.datetime,
        width: DefaultWidth.datetime,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Created On',
        fieldName: EstimateItem.nameof('createdOn'),
        dataType: DataType.Date,
        /*wordWrap: false, */ format: DefaultFormat.datetime,
        width: DefaultWidth.datetime,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Created By',
        fieldName: EstimateItem.nameof('createdBy'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },

    // TODO: passes
    {
      fieldInfo: {
        fieldDisplayName: 'Number of Passes',
        fieldName: EstimateItem.nameof('numberOfPasses'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Is Linked To 2DTO',
        fieldName: EstimateItem.nameof('isLinkedTo2DTO'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: DefaultFormat.boolean,
        width: DefaultWidth.boolean,
        align: 'center',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Takeoff Id',
        fieldName: EstimateItem.nameof('takeoffId'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.id,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },

    {
      fieldInfo: {
        fieldDisplayName: 'Takeoff Index',
        fieldName: EstimateItem.nameof('takeoffIndex'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: true,
        nonEditable: false,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },

    {
      fieldInfo: {
        fieldDisplayName: 'Active',
        fieldName: EstimateItem.nameof('isActive'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: DefaultFormat.boolean,
        width: DefaultWidth.boolean,
        align: 'center',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },

    {
      fieldInfo: {
        fieldDisplayName: 'Takeoff Order',
        fieldName: EstimateItem.nameof('order'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: true,
        nonEditable: false,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Takeoff Quantity',
        fieldName: EstimateItem.nameof('takeoffQuantity'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.takeoffQuantity,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Takeoff Quantity - Adjusted',
        fieldName: EstimateItem.nameof('takeoffQuantityAdjusted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.takeoffQuantity,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Takeoff Multiplier',
        fieldName: EstimateItem.nameof('takeoffQuantityMultiplier'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.takeoffQuantity,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Takeoff Unit',
        fieldName: EstimateItem.nameof('takeoffUnit'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'center',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.UnitAutoComplete,
        minLengthOrValue: EstimateItemDto.constraints.takeoffUnit.minLength,
        maxLengthOrValue: EstimateItemDto.constraints.takeoffUnit.maxLength,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Key Quantity Type',
        fieldName: EstimateItem.nameof('keyQuantityType'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.unit,
        align: 'center',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: EstimateItemDto.constraints.takeoffUnit.minLength,
        maxLengthOrValue: EstimateItemDto.constraints.takeoffUnit.maxLength,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Taxable',
        fieldName: EstimateItem.nameof('isTaxable'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: DefaultFormat.boolean,
        width: DefaultWidth.boolean,
        align: 'center',
        readOnly: false,
        nonEditable: true,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Formula Name',
        fieldName: EstimateItem.nameof('formulaName'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Part Number',
        fieldName: EstimateItem.nameof('partNumber'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: EstimateItemDto.constraints.partNumber.minLength,
        maxLengthOrValue: EstimateItemDto.constraints.partNumber.maxLength,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Description',
        fieldName: EstimateItem.nameof('description'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.description,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: EstimateItemDto.constraints.description.minLength,
        maxLengthOrValue: EstimateItemDto.constraints.description.maxLength,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Code',
        fieldName: EstimateItem.nameof('code'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.itemCode,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: EstimateItemDto.constraints.code.minLength,
        maxLengthOrValue: EstimateItemDto.constraints.code.maxLength,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Grand Unit Cost',
        fieldName: EstimateItem.nameof('totalUnitCost'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.unitCostRate,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Grand Total',
        fieldName: EstimateItem.nameof('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.total,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Gross Unit Cost',
        fieldName: EstimateItem.nameof('grossUnitCost'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.unitCostRate,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: true,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Gross Total',
        fieldName: EstimateItem.nameof('grossTotal'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.total,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: true,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },

    // CostType fields
    //Labor
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameCode}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('code'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Labor,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameCode}} Name',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('nameFromCode'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Labor,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameRateTableDatabaseName}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('rateTableDatabaseName'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Labor,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameRateTableName}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('rateTableName'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Labor,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameRateTableColumnName}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('rateTableColumnName'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Labor,
    },

    // material
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversion}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversion'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Material,
    },

    // equipment LabEq fields
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameCode}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('code'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Equipment,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameCode}} Name',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('nameFromCode'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Equipment,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameRateTableDatabaseName}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('rateTableDatabaseName'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Equipment,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameRateTableName}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('rateTableName'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Equipment,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameRateTableColumnName}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('rateTableColumnName'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.costItemCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.AutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Equipment,
    },

    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversion}} (Time/Qty)',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversion'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.hasHours,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversion}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversionByUnit'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.hasHours,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversion}} (Qty/Time)',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversionInverted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.hasHours,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameQuantity}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('quantity'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameQuantity',
    },

    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameRate}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('rate'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.unitCostRate,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameRate',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameUnitCost}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('unitCost'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.unitCostRate,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameUnitCost',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameTotal}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.total,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameTotal',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameUnit}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('unit'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.unit,
        align: 'center',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.UnitAutoComplete,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Material,
    },
    {
      fieldInfo: {
        fieldDisplayName: 'This item has {{name}} costs',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('isCostItemPopulated'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.icon,
        align: 'center',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: '',
    },

    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversionUnit}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversionUnit'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.prodUnit,
        align: 'center',
        readOnly: false,
        nonEditable: true,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: [
          { value: ConversionUnitKey.TimePerQty, text: 'Time/Qty' },
          { value: ConversionUnitKey.QtyPerTime, text: 'Qty/Time' },
        ],
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.hasHours,
    },

    // gross total fields
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameGrossUnitCost}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('grossUnitCost'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.unitCostRate,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: true,
        nonEditable: false,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameGrossUnitCost',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameGrossTotal}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('grossTotal'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.total,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameGrossTotal',
    },

    // adjustment cost fields
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameQuantityAdjustment}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('quantityAdjustment'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameQuantityAdjustment',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameCostAdjustmentMethod}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('costAdjustmentMethod'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.number,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: CostItemValueToTextMaps.adjustmentMethod,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: CostType.nameof('displayNameCostAdjustmentMethod'),
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameCostAdjustment}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('costAdjustment'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameCostAdjustment',
    },

    // material
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversionAdjusted}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversionAdjusted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Material,
    },

    // lab/eq/subs
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversionAdjusted}} (Time/Qty)',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversionAdjusted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.hasHours,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversionAdjusted}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversionAdjustedByUnit'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.hasHours,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameConversionAdjusted}} (Qty/Time)',
        fieldName:
          EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('conversionAdjustedInverted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.hasHours,
    },

    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameQuantityAdjusted}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('quantityAdjusted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameQuantityAdjusted',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameRateAdjusted}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('rateAdjusted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.unitCostRate,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameRateAdjusted',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameUnitCostAdjusted}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('unitCostAdjusted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.unitCostRate,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameUnitCostAdjusted',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} {{displayNameTotalAdjusted}}',
        fieldName: EstimateItem.nameof('costItemsByCode') + '.{{code}}.' + CostItem.nameof('totalAdjusted'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.total,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: 'displayNameTotalAdjusted',
    },

    // wbs fields
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} Id',
        fieldName: EstimateItem.nameof('wbsItemsByCode') + '.{{code}}.' + FieldPath.nameof<WbsItem>('id'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.itemCode,
        align: 'right',
        readOnly: false,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.WbsType,
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} Code',
        fieldName: EstimateItem.nameof('wbsItemsByCode') + '.{{code}}.' + FieldPath.nameof<WbsItem>('code'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsCode,
        align: 'right',
        readOnly: false,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.WbsType,
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}} Name',
        fieldName: EstimateItem.nameof('wbsItemsByCode') + '.{{code}}.' + FieldPath.nameof<WbsItem>('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsName,
        align: 'left',
        readOnly: false,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.WbsType,
      templateTestProperty: '',
    },
    //{ fieldInfo: { fieldDisplayName: "{{name}} Quantity", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("quantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", readOnly: false, nonEditable: true, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, displayAsIcon: false, valueToTextMap: undefined }, templateTableTypeId: TypeId.WbsType, templateTestProperty: "" },
    //{ fieldInfo: { fieldDisplayName: "{{name}} Unit", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("unit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", readOnly: false, nonEditable: true, dataEntryMode: DataEntryMode.UnitAutoComplete, minLengthOrValue: undefined, maxLengthOrValue: undefined, displayAsIcon: false, valueToTextMap: undefined }, templateTableTypeId: TypeId.WbsType, templateTestProperty: "" },
    //{ fieldInfo: { fieldDisplayName: "{{name}} Unit Price", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("unitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", readOnly: false, nonEditable: true, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, displayAsIcon: false, valueToTextMap: undefined }, templateTableTypeId: TypeId.WbsType, templateTestProperty: "" },
    //{ fieldInfo: { fieldDisplayName: "{{name}} Total", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, displayAsIcon: false, valueToTextMap: undefined }, templateTableTypeId: TypeId.WbsType, templateTestProperty: "" },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}}',
        fieldName: EstimateItem.nameof('wbsItemsByCode') + '.{{code}}',
        dataType: DataType.Object,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.WbsType,
      templateTestProperty: '',
    },
  ];

  static getTemplateFieldsEstimateItems(
    enableAlternates: boolean = false,
    enableEquipmentFleetTables: boolean = false
  ): TemplateFieldInfo[] {
    let fieldTemplates = EstimateFieldInfoTemplates.templateFieldsEstimateItems;

    if (!enableAlternates) {
      fieldTemplates = fieldTemplates.filter(
        (template) => template.fieldInfo.fieldName != EstimateItem.nameof('isActive')
      );
    }

    if (!enableEquipmentFleetTables) {
      fieldTemplates = EstimateFieldInfoTemplates.cloneForNoEquipmentFleetTables(fieldTemplates);
    }

    return fieldTemplates;
  }

  private static cloneForNoEquipmentFleetTables(fieldTemplates: TemplateFieldInfo[]): TemplateFieldInfo[] {
    const fieldSuffixesToRemove = [
      CostItem.nameof('nameFromCode'),
      CostItem.nameof('rateTableDatabaseName'),
      CostItem.nameof('rateTableName'),
      CostItem.nameof('rateTableColumnName'),
    ];

    return fieldTemplates.filter((template) => {
      if (!fieldSuffixesToRemove.some((suffix) => template.fieldInfo.fieldName.endsWith(`.${suffix}`))) {
        return true;
      }

      return !EstimateFieldInfoTemplates.isEquipmentCostTypeTemplate(template);
    });
  }

  private static isEquipmentCostTypeTemplate(template: TemplateFieldInfo): boolean {
    if (template.templateTableTypeId !== TypeId.CostType || typeof template.templateTestProperty !== 'function') {
      return false;
    }

    return template.templateTestProperty({ costCategory: CostCategory.Equipment } as CostType) === true;
  }

  static translateDisplayNames(
    typeId: TypeId,
    transLocoService: TranslocoService,
    fieldName: string,
    subrecord?: object
  ): string {
    let transLocoKey = fieldName;
    let prefix = 'fieldDisplayNames.';

    if (typeId === TypeId.EstimateItem) {
      prefix += 'estimateItem.';
      if (fieldName.startsWith(EstimateItem.nameof('costItemsByCode') + '.{{code}}.')) {
        const parts = FieldPath.getObjectPathAsPartArray(fieldName) as string[];
        const costItemFieldName = parts[2];
        const costType = subrecord as CostType;
        transLocoKey = 'costItem_' + costType.costCategory + '_' + costItemFieldName;
        const check = transLocoService.translate(prefix + transLocoKey);
        if (!check || check == prefix + transLocoKey) {
          transLocoKey = 'costItem_' + costItemFieldName;
        }
      } else if (fieldName.startsWith(EstimateItem.nameof('wbsItemsByCode') + '.{{code}}')) {
        if (FieldPath.getObjectPathLength(fieldName) <= 2) {
          transLocoKey = 'wbsItem_';
        } else {
          const wbsItemFieldName = FieldPath.getObjectPathAsPartArray(fieldName)[2] as string;
          transLocoKey = 'wbsItem_' + wbsItemFieldName;
        }
      }
    } else if (typeId === TypeId.TotalsPageRowItem) {
      prefix += 'totalsPageRowItem.';
      if (fieldName.startsWith(TotalsPageRowItem.nameof('calculatedTotalsByCostTypeCode') + '.{{code}}.')) {
        const calculatedFieldName = FieldPath.getObjectPathAsPartArray(fieldName)[2] as string;
        transLocoKey = 'calculatedByCostTypeCode_' + calculatedFieldName;
      } else if (fieldName.startsWith(TotalsPageRowItem.nameof('calculatedTotals'))) {
        const calculatedFieldName = FieldPath.getObjectPathAsPartArray(fieldName)[1] as string;
        transLocoKey = 'calculated_' + calculatedFieldName;
      }
    } else if (typeId === TypeId.TotalsPageItem) {
      prefix += 'totalsPageItem.';
    } else if (typeId === TypeId.WbsItem) {
      prefix += 'wbsItem.';
    } else if (typeId === TypeId.Estimate) {
      prefix += 'estimate.';
    }

    let fieldDisplayName = fieldName;
    if (transLocoService) {
      fieldDisplayName = transLocoService.translate(prefix + transLocoKey);
    }

    if (fieldDisplayName) {
      if (typeId === TypeId.EstimateItem || typeId === TypeId.TotalsPageRowItem) {
        // transloco uses curly replacement, so we use [[ ]] instead of {{ }} in our transloco values, and
        // we also put some nicer text for the translator
        if (fieldDisplayName.indexOf('[[') >= 0) {
          fieldDisplayName = fieldDisplayName.replace('[[costTypeName]]', '{{name}}');
          fieldDisplayName = fieldDisplayName.replace('[[wbsTypeName]]', '{{name}}');
          fieldDisplayName = fieldDisplayName.replace('[[', '{{');
          fieldDisplayName = fieldDisplayName.replace(']]', '}}');
        }
      }
    }
    return fieldDisplayName;
  }

  static translateCostTypeDisplayNames(costType: CostType, transLocoService: TranslocoService) {
    const costTypeClone = new CostType(costType.estimate, costType.id, costType.name, costType.code);
    Object.assign(costTypeClone, costType);
    Object.keys(costTypeClone).forEach((key) => {
      const transLocoPrefix = costTypeClone.costCategory;
      const fieldNamePrefix = 'displayName';
      if (key.startsWith(fieldNamePrefix) && costTypeClone[key]) {
        const fieldName = key;
        const transLocoKey = fieldName.replace(fieldNamePrefix, transLocoPrefix);

        let fieldDisplayName = costTypeClone[key];
        if (transLocoService) {
          fieldDisplayName = transLocoService.translate('fieldDisplayNames.costType.' + transLocoKey);
        }
        if (fieldDisplayName) {
          costTypeClone[key] = fieldDisplayName;
        }
      }
    });

    return costTypeClone;
  }

  static getTemplateFieldsTotalsPageItems(): TemplateFieldInfo[] {
    return EstimateFieldInfoTemplates.templateFieldsTotalsPageItems;
  }

  static getTemplateFieldsTotalsPageRowItems(): TemplateFieldInfo[] {
    return EstimateFieldInfoTemplates.templateFieldsTotalsPageRowItems;
  }

  static getTemplateFieldsEstimate(): TemplateFieldInfo[] {
    return EstimateFieldInfoTemplates.templateFieldsEstimate;
  }

  static getTemplateFieldsWbsItems(): TemplateFieldInfo[] {
    return EstimateFieldInfoTemplates.templateFieldsWbsItems;
  }

  static templateFieldRowNumber: TemplateFieldInfo = {
    fieldInfo: {
      fieldDisplayName: 'Row Number',
      fieldName: '#',
      dataType: DataType.Number,
      /*wordWrap: false, */ format: DefaultFormat.number,
      width: DefaultWidth.number,
      align: 'right',
      readOnly: true,
      nonEditable: true,
      dataEntryMode: DataEntryMode.None,
      minLengthOrValue: undefined,
      maxLengthOrValue: undefined,
      displayAsIcon: false,
      valueToTextMap: undefined,
    },
    templateTableTypeId: '',
    templateTestProperty: '',
  };

  static templateFieldsTotalsPageRowItems: TemplateFieldInfo[] = [
    {
      fieldInfo: {
        fieldDisplayName: 'Id',
        fieldName: TotalsPageRowItem.nameof('id'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.id,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Percent',
        fieldName: TotalsPageRowItem.nameof('percent'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: 'P2',
        width: DefaultWidth.enum,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Markup Type',
        fieldName: TotalsPageRowItem.nameof('calcType'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.enum,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: TotalsPageItemValueToTextMaps.calcType,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Markup Value',
        fieldName: TotalsPageRowItem.nameof('value'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Name',
        fieldName: TotalsPageRowItem.nameof('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Total',
        fieldName:
          TotalsPageRowItem.nameof('calculatedTotals') + '.' + FieldPath.nameof<TotalsPageItemCalculatedValue>('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.totalsPage,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Hours',
        fieldName:
          TotalsPageRowItem.nameof('calculatedTotals') +
          '.' +
          FieldPath.nameof<TotalsPageItemCalculatedValue>('quantity'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Tag',
        fieldName: TotalsPageRowItem.nameof('tag'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}}',
        fieldName:
          TotalsPageRowItem.nameof('calculatedTotalsByCostTypeCode') +
          '.{{code}}.' +
          FieldPath.nameof<TotalsPageItemCalculatedValue>('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.totalsPage,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Labor,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}}',
        fieldName:
          TotalsPageRowItem.nameof('calculatedTotalsByCostTypeCode') +
          '.{{code}}.' +
          FieldPath.nameof<TotalsPageItemCalculatedValue>('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.totalsPage,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Material,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}}',
        fieldName:
          TotalsPageRowItem.nameof('calculatedTotalsByCostTypeCode') +
          '.{{code}}.' +
          FieldPath.nameof<TotalsPageItemCalculatedValue>('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.totalsPage,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Equipment,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}}',
        fieldName:
          TotalsPageRowItem.nameof('calculatedTotalsByCostTypeCode') +
          '.{{code}}.' +
          FieldPath.nameof<TotalsPageItemCalculatedValue>('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.totalsPage,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Subcontractor,
    },
    {
      fieldInfo: {
        fieldDisplayName: '{{name}}',
        fieldName:
          TotalsPageRowItem.nameof('calculatedTotalsByCostTypeCode') +
          '.{{code}}.' +
          FieldPath.nameof<TotalsPageItemCalculatedValue>('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.totalsPage,
        width: DefaultWidth.currency,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: TypeId.CostType,
      templateTestProperty: (ct: CostType) => ct.costCategory === CostCategory.Other,
    },
  ];

  static templateFieldsTotalsPageItems: TemplateFieldInfo[] = [
    {
      fieldInfo: {
        fieldDisplayName: 'Id',
        fieldName: TotalsPageItem.nameof('id'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.id,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Type',
        fieldName: TotalsPageItem.nameof('type'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Name',
        fieldName: TotalsPageItem.nameof('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Value',
        fieldName: TotalsPageItem.nameof('value'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Tag',
        fieldName: TotalsPageItem.nameof('tag'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Active',
        fieldName: TotalsPageItem.nameof('active'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Calculation Type',
        fieldName: TotalsPageItem.nameof('calcType'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Restrict To CostTypes',
        fieldName: TotalsPageItem.nameof('restrictToCostTypes'),
        dataType: DataType.Array,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.CustomCheckBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Subtotal Is Compounding',
        fieldName: TotalsPageItem.nameof('compoundingSubtotal'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.CustomCheckBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Apply To Only Taxable Items',
        fieldName: TotalsPageItem.nameof('applyToOnlyTaxableItems'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.CustomCheckBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Allocatable',
        fieldName: TotalsPageItem.nameof('allocatable'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.CustomCheckBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Exclude From Reports',
        fieldName: TotalsPageItem.nameof('excludeFromReports'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.CustomCheckBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Apply To MarkupsAndTotals',
        fieldName: TotalsPageItem.nameof('applyToMarkupsAndTotals'),
        dataType: DataType.Array,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Conditions',
        fieldName: TotalsPageItem.nameof('conditions'),
        dataType: DataType.Array,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.name,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
  ];

  static templateFieldsWbsItems: TemplateFieldInfo[] = [
    {
      fieldInfo: {
        fieldDisplayName: 'Id',
        fieldName: WbsItem.nameof('id'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: 'N0',
        width: DefaultWidth.id,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: TypeId.WbsType,
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Active',
        fieldName: WbsItem.nameof('isAlternateActive'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.boolean,
        align: 'center',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Code',
        fieldName: WbsItem.nameof('code'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsCode,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: WbsItemDto.constraints.code.minLength,
        maxLengthOrValue: WbsItemDto.constraints.code.maxLength,
      },
      templateTableTypeId: TypeId.WbsType,
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Name',
        fieldName: WbsItem.nameof('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsName,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: WbsItemDto.constraints.name.minLength,
        maxLengthOrValue: WbsItemDto.constraints.name.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Unit',
        fieldName: WbsItem.nameof('unit'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.unit,
        align: 'left',
        readOnly: false,
        nonEditable: true,
        displayAsIcon: true,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.UnitAutoComplete,
        minLengthOrValue: WbsItemDto.constraints.unit.minLength,
        maxLengthOrValue: WbsItemDto.constraints.unit.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Key Quantity Type',
        fieldName: WbsItem.nameof('keyQuantityType'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: true,
        displayAsIcon: true,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.UnitAutoComplete,
        minLengthOrValue: WbsItemDto.constraints.unit.minLength,
        maxLengthOrValue: WbsItemDto.constraints.unit.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Quantity',
        fieldName: WbsItem.nameof('quantity'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.takeoffQuantity,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Unit Cost',
        fieldName: WbsItem.nameof('unitCost'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.unitCostRate,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Total',
        fieldName: WbsItem.nameof('total'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.total,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Level Name',
        fieldName: WbsItem.nameof('wbsType') + '.' + FieldPath.nameof<WbsType>('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsLevelName,
        align: 'left',
        readOnly: true,
        nonEditable: true,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: WbsItemDto.constraints.name.minLength,
        maxLengthOrValue: WbsItemDto.constraints.name.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Single Active Child',
        fieldName: WbsItem.nameof('isAlternateChildrenExclusive'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.boolean,
        align: 'center',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: '# of Estimate Item Assignments',
        fieldName: WbsItem.nameof('usedByCount'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: DefaultFormat.number,
        width: DefaultWidth.number,
        align: 'right',
        readOnly: true,
        nonEditable: true,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Active',
        fieldName: WbsItem.nameof('isAssigned'),
        dataType: DataType.Boolean,
        /*wordWrap: false, */ format: DefaultFormat.boolean,
        width: DefaultWidth.boolean,
        align: 'center',
        readOnly: true,
        nonEditable: true,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
        displayAsIcon: false,
        valueToTextMap: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
  ];

  static templateFieldsWbsTypes: TemplateFieldInfo[] = [
    {
      fieldInfo: {
        fieldDisplayName: 'Id',
        fieldName: FieldPath.nameof<WbsType>('id'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: 'N0',
        width: DefaultWidth.id,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Code',
        fieldName: FieldPath.nameof<WbsType>('code'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: WbsTypeDto.constraints.code.minLength,
        maxLengthOrValue: WbsTypeDto.constraints.code.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Name',
        fieldName: FieldPath.nameof<WbsType>('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsName,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: WbsTypeDto.constraints.name.minLength,
        maxLengthOrValue: WbsTypeDto.constraints.name.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
  ];

  static templateFieldsCostTypes: TemplateFieldInfo[] = [
    {
      fieldInfo: {
        fieldDisplayName: 'Id',
        fieldName: CostType.nameof('id'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: 'N0',
        width: DefaultWidth.id,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Code',
        fieldName: CostType.nameof('code'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsCode,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: CostTypeDto.constraints.code.minLength,
        maxLengthOrValue: CostTypeDto.constraints.code.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Name',
        fieldName: CostType.nameof('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsName,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: CostTypeDto.constraints.name.minLength,
        maxLengthOrValue: CostTypeDto.constraints.name.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
  ];

  static templateFieldsCostCenters: TemplateFieldInfo[] = [
    {
      fieldInfo: {
        fieldDisplayName: 'Id',
        fieldName: CostCenter.nameof('id'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: 'N0',
        width: DefaultWidth.id,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    //{ fieldDisplayName: "Code", fieldName: CostCenter.nameof("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, displayAsIcon: false, valueToTextMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostCenterDto.constraints.code.minLength, maxLengthOrValue: CostCenterDto.constraints.code.maxLength  }, templateTableTypeId: "", templateTestProperty: "" },
    {
      fieldInfo: {
        fieldDisplayName: 'Name',
        fieldName: CostCenter.nameof('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.wbsName,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: CostCenterDto.constraints.name.minLength,
        maxLengthOrValue: CostCenterDto.constraints.name.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
  ];

  static templateFieldsEstimate: TemplateFieldInfo[] = [
    {
      fieldInfo: {
        fieldDisplayName: 'Estimate Name',
        fieldName: Estimate.nameof('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: 'N0',
        width: DefaultWidth.name,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.None,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Job Size',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('jobSize'),
        dataType: DataType.Number,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.number,
        align: 'right',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Job Unit',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('jobUnit'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.unit,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateItemDto.constraints.takeoffUnit.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Job Code',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('jobCode'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.unit,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.small.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Duration',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('jobDuration'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.small.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Estimator Name',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('estimatorName'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.medium.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Estimate Type',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('estimateType'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Estimate Status',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('estimateStatus'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Bid Status',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('bidStatus'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.ComboBox,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Start Date',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('startDate'),
        dataType: DataType.Date,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.DateTimePicker,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Bid Due Date',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionJobEstimate>('bidDueDate'),
        dataType: DataType.Date,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.DateTimePicker,
        minLengthOrValue: undefined,
        maxLengthOrValue: undefined,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },

    {
      fieldInfo: {
        fieldDisplayName: 'Client Name',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('name'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.large.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client Contact',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('contact'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.large.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client Address 1',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('address1'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.large.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client Address 2',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('address2'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.large.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client City',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('city'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.medium.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client State Or Province',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('stateOrProvince'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.medium.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client Postal Code',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('postalCode'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.small.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client Country',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('country'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.medium.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client Phone Number',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('phoneNumber'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.small.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client Fax Number',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('faxNumber'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.small.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client EMail Address',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('emailAddress'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.medium.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
    {
      fieldInfo: {
        fieldDisplayName: 'Client Web Site',
        fieldName:
          EstimateFieldInfoTemplates.estimateInfoClientEstimateSectionPath +
          '.' +
          FieldPath.nameof<EstimateInfoSectionClient>('websiteAddress'),
        dataType: DataType.String,
        /*wordWrap: false, */ format: '',
        width: DefaultWidth.default,
        align: 'left',
        readOnly: false,
        nonEditable: false,
        displayAsIcon: false,
        valueToTextMap: undefined,
        dataEntryMode: DataEntryMode.TextInput,
        minLengthOrValue: undefined,
        maxLengthOrValue: EstimateInfo.constraints.medium.maxLength,
      },
      templateTableTypeId: '',
      templateTestProperty: '',
    },
  ];
}
