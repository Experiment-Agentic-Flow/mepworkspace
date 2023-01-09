import { DataType, FieldPath, SimpleColumnInfo } from "@hcworkspace/ecui/utils-common";
import { LabEqItemRow } from "../models/labeqitemrow";
import { TableId } from "../models/tables";
import {
    LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqTradeDto} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

export class TablesHelper {
    static createTableColumnInfos(tableId: TableId, codeLabel: string, nameLabel: string, lastModifiedLabel: string): SimpleColumnInfo[] {
        const codeFieldName = FieldPath.nameof<LabEqItemRow>("code")
        const nameFieldName = FieldPath.nameof<LabEqItemRow>("name");
        const lastModifiedFieldName = FieldPath.nameof<LabEqItemRow>("lastModified");

        const labEqItemColumnInfos: SimpleColumnInfo[] = [];

        // make all maxLengths +1 so we can validate and show error when exceeded
        if (tableId == TableId.trades) {
            labEqItemColumnInfos.push(this.createColumnInfo(codeFieldName, codeLabel, 30, DataType.String, LabEqTradeDto.constraints.code.maxLength + 1));
            labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 60, DataType.String, LabEqTradeDto.constraints.name.maxLength + 1));
        } else if (tableId == TableId.crews) {
            labEqItemColumnInfos.push(this.createColumnInfo(codeFieldName, codeLabel, 30, DataType.String, LabEqCrewDto.constraints.code.maxLength + 1));
            labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 60, DataType.String, LabEqCrewDto.constraints.name.maxLength + 1));
        } else if (tableId == TableId.rateTables) {
            labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, codeLabel, 30, DataType.String, LabEqRateTableDto.constraints.name.maxLength + 1));
            labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 60, DataType.String, LabEqRateTableDto.constraints.name.maxLength + 1));
        } else if (tableId == TableId.blends) {
            labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 90, DataType.String, LabEqBlendedRateTableDto.constraints.name.maxLength + 1));
        } else if (tableId == TableId.databases) {
            labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 90, DataType.String, LabEqDbDto.constraints.name.maxLength + 1));
        }

        labEqItemColumnInfos.push(this.createColumnInfo(lastModifiedFieldName, lastModifiedLabel, 30, DataType.Date));
        return labEqItemColumnInfos;
    }

    private static createColumnInfo(
        fieldName: string,
        label: string,
        width: number,
        dataType: DataType,
        maxLength?: number): SimpleColumnInfo {
        const align = dataType === DataType.Number ? "right" : "left";
        const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align);

        columnInfo.label = label;
        columnInfo.maxLengthOrValue = maxLength;
        return columnInfo;
    }
}