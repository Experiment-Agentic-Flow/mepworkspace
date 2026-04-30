import {
  LabEqBlendedRateTableDto,
  LabEqCrewDto,
  LabEqDbDto,
  LabEqRateTableDto,
  LabEqTradeDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TextInputLogic, TextInputValidator } from '@hcworkspace/ecui/ui-common';
import { FieldPath, FieldUtils } from '@hcworkspace/ecui/utils-common';
import { DataType, SimpleColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { TableType } from './tables';
import { cloneDeep } from 'lodash';

// basic record interface to cover all labeq dto items this panel manages
export interface LabEqItem {
  id: string;
  code?: string;
  name: string;
  lastModified: Date;
  isDeleted: boolean;
}

// this is a view  model for rows in the labeq tables
export class LabEqItemRow {
  public labEqItem: LabEqItem;
  public isNewItem = false;
  public hasCodeField = false;
  public maxLengthName = 0;
  public maxLengthCode = 0;
  public numberOfTradesOrPieces = 0;
  public numberOfCrewsOrFleets = 0;
  public numberOfRateTables = 0;
  public crewFleetQuantity = 0;

  // the TableComponent expects textinput logic fields with the name "<propertyname>Logic" for fields you want inline editing for
  nameLogic: TextInputLogic = new TextInputLogic();
  codeLogic: TextInputLogic = new TextInputLogic();

  constructor(
    public tableType: TableType,
    labeqItem: LabEqItem,
    isNewItem = false,
    hasCodeField = false
  ) {
    this.isNewItem = isNewItem;
    this.hasCodeField = hasCodeField;
    labeqItem = { ...labeqItem };

    if (this.isNewItem && !labeqItem.id) {
      labeqItem.id = FieldUtils.createGuidString();
    } // we allow multiple new items, so we don't rely on blank id to find the newly created item

    if (labeqItem.name == undefined) {
      labeqItem.name = '';
    }

    this.labEqItem = labeqItem;

    if (tableType === TableType.trades) {
      this.maxLengthCode = LabEqTradeDto.constraints.code.maxLength;
      this.maxLengthName = LabEqTradeDto.constraints.name.maxLength;
    } else if (tableType === TableType.crews) {
      this.maxLengthCode = LabEqCrewDto.constraints.code.maxLength;
      this.maxLengthName = LabEqCrewDto.constraints.name.maxLength;
    } else if (tableType === TableType.rateTables) {
      this.maxLengthName = LabEqRateTableDto.constraints.name.maxLength;
    } else if (tableType === TableType.blends) {
      this.maxLengthName = LabEqBlendedRateTableDto.constraints.name.maxLength;
    } else if (tableType === TableType.databases) {
      this.maxLengthName = LabEqDbDto.constraints.name.maxLength;
    }

    this.codeLogic.validatorKey = () => this.validateCodeKey();
    this.codeLogic.validatorBlur = () => this.validateCodeBlur();
    this.nameLogic.validatorKey = () => this.validateNameKey();
    if (!this.hasCodeField) {
      this.nameLogic.validatorBlur = () => this.validateNameBlur();
    }
  }

  validateCodeKey(): boolean {
    return TextInputValidator.validateMaxLength(this.codeLogic, this.maxLengthCode);
  }

  validateCodeBlur(): boolean {
    return TextInputValidator.validateRequired(this.codeLogic);
  }

  validateNameKey(): boolean {
    return TextInputValidator.validateMaxLength(this.nameLogic, this.maxLengthName);
  }

  validateNameBlur(): boolean {
    return TextInputValidator.validateRequired(this.nameLogic);
  }

  // getters and setters of the fields the UI needs access to.  This makes code much more readable and allows seamless use of
  // the DTO (if that is what is stored in labEqItem), and the labEqItemRow.  Both have "fields" that refers to the same data, so
  // no need to copy data around.  And getters/setter use no space in the records.  Small performance hit with getters vs properties,
  // but so little it is of no real concern
  get code(): string {
    return this.labEqItem.code ?? '';
  }
  set code(value: string) {
    this.labEqItem.code = value;
  }
  get name(): string {
    return this.labEqItem.name;
  }
  set name(value: string) {
    this.labEqItem.name = value;
  }
  get id(): string {
    return this.labEqItem.id;
  }
  set id(value: string) {
    this.labEqItem.id = value;
  }
  get lastModified(): Date {
    return this.labEqItem.lastModified;
  }
  set lastModified(value: Date) {
    this.labEqItem.lastModified = value;
  }
  get isDeleted(): boolean {
    return this.labEqItem.isDeleted;
  }
  set isDeleted(value: boolean) {
    this.labEqItem.isDeleted = value;
  }

  static createLabEqItemDto(tableType: TableType): LabEqItem {
    let item: LabEqItem;
    if (tableType === TableType.trades) {
      item = new LabEqTradeDto();
    } else if (tableType === TableType.crews) {
      item = new LabEqCrewDto();
    } else if (tableType === TableType.rateTables) {
      item = new LabEqRateTableDto();
    } else if (tableType === TableType.blends) {
      item = new LabEqBlendedRateTableDto();
    } else if (tableType === TableType.databases) {
      item = new LabEqDbDto();
    }

    return item;
  }

  copyFrom(fromRow: LabEqItemRow) {
    const objectCloned = cloneDeep(fromRow.labEqItem);

    Object.assign(this.labEqItem, objectCloned);
  }

  static createTableColumnInfos(
    tableType: TableType,
    codeLabel: string,
    nameLabel: string,
    lastModifiedLabel: string
  ): SimpleColumnInfo[] {
    const bShowStatsColumns = false;
    const isEquipment = false;
    const codeFieldName = FieldPath.nameof<LabEqItemRow>('code');
    const nameFieldName = FieldPath.nameof<LabEqItemRow>('name');
    const lastModifiedFieldName = FieldPath.nameof<LabEqItemRow>('lastModified');

    const labEqItemColumnInfos: SimpleColumnInfo[] = [];

    // make all maxLengths +1 so we can validate and show error when exceeded
    if (tableType == TableType.trades) {
      labEqItemColumnInfos.push(
        this.createColumnInfo(
          codeFieldName,
          codeLabel,
          30,
          DataType.String,
          LabEqTradeDto.constraints.code.maxLength + 1
        )
      );
      labEqItemColumnInfos.push(
        this.createColumnInfo(
          nameFieldName,
          nameLabel,
          60,
          DataType.String,
          LabEqTradeDto.constraints.name.maxLength + 1
        )
      );
    } else if (tableType == TableType.crews) {
      labEqItemColumnInfos.push(
        this.createColumnInfo(
          codeFieldName,
          codeLabel,
          30,
          DataType.String,
          LabEqCrewDto.constraints.code.maxLength + 1
        )
      );
      labEqItemColumnInfos.push(
        this.createColumnInfo(
          nameFieldName,
          nameLabel,
          60,
          DataType.String,
          LabEqCrewDto.constraints.name.maxLength + 1
        )
      );
    } else if (tableType == TableType.rateTables) {
      labEqItemColumnInfos.push(
        this.createColumnInfo(
          nameFieldName,
          nameLabel,
          90,
          DataType.String,
          LabEqRateTableDto.constraints.name.maxLength + 1
        )
      );
    } else if (tableType == TableType.blends) {
      labEqItemColumnInfos.push(
        this.createColumnInfo(
          nameFieldName,
          nameLabel,
          90,
          DataType.String,
          LabEqBlendedRateTableDto.constraints.name.maxLength + 1
        )
      );
    } else if (tableType == TableType.databases) {
      labEqItemColumnInfos.push(
        this.createColumnInfo(nameFieldName, nameLabel, 90, DataType.String, LabEqDbDto.constraints.name.maxLength + 1)
      );
    }

    // this is just an idea to present to the team
    if (bShowStatsColumns) {
      /*
      const numberOfTradesFieldName = FieldPath.nameof<LabEqItemRow>("numberOfTradesOrPieces");
      const numberOfCrewsFieldName = FieldPath.nameof<LabEqItemRow>("numberOfCrewsOrFleets");
      const numberOfRateTablesFieldName = FieldPath.nameof<LabEqItemRow>("numberOfRateTables");
      const crewFleetQuantityFieldName = FieldPath.nameof<LabEqItemRow>("crewFleetQuantity");
      const numberOfTradesLabel = "Trades"; // TODO: Loc
      const numberOfCrewsLabel = "Crews";
      const numberOfPiecesLabel = "Pieces"; // TODO: Loc
      const numberOfFleetsLabel = "Fleets";
      const crewQuantityLabel = "Crew Qty";
      const fleetQuantityLabel = "Fleet Qty";
      const numberOfRateTablesLabel = "Rate Tables";
      const lastColumnInfo = labEqItemColumnInfos.last();

      if (tableType == tableType.crews || tableType == tableType.fleets) {
        const label = tableType == tableType.crews ? crewQuantityLabel : fleetQuantityLabel;
        lastColumnInfo.width -= 10;
        labEqItemColumnInfos.push(this.createColumnInfo(crewFleetQuantityFieldName, label, 10, DataType.Number));
      } else if (tableType == tableType.rateTables) {
        const label = isEquipment ? numberOfFleetsLabel : numberOfTradesLabel;
        lastColumnInfo.width -= 10;
        labEqItemColumnInfos.push(this.createColumnInfo(numberOfTradesFieldName, label, 10, DataType.Number));
      } else if (tableType == tableType.databases) {
        lastColumnInfo.width -= 30;
        labEqItemColumnInfos.push(this.createColumnInfo(numberOfTradesFieldName, isEquipment ? numberOfPiecesLabel : numberOfTradesLabel, 10, DataType.Number));
        labEqItemColumnInfos.push(this.createColumnInfo(numberOfCrewsFieldName, isEquipment ? numberOfFleetsLabel : numberOfCrewsLabel, 10, DataType.Number));
        labEqItemColumnInfos.push(this.createColumnInfo(numberOfRateTablesFieldName, numberOfRateTablesLabel, 10, DataType.Number));
      }
*/
    }

    labEqItemColumnInfos.push(this.createColumnInfo(lastModifiedFieldName, lastModifiedLabel, 30, DataType.Date));
    return labEqItemColumnInfos;
  }

  private static createColumnInfo(
    fieldName: string,
    label: string,
    width: number,
    dataType: DataType,
    maxLength?: number
  ): SimpleColumnInfo {
    const align = dataType === DataType.Number ? 'right' : 'left';
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align);

    columnInfo.label = label;
    columnInfo.maxLengthOrValue = maxLength;
    return columnInfo;
  }
}
