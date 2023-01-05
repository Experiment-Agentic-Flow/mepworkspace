// this was moved the labeqitemrow.ts, since this creates columnfos 

// import { DataType, FieldPath, SimpleColumnInfo } from "@hcworkspace/ecui/utils-common";
// import { LabEqItemRow } from "../models/labeqitemrow";
// import { TableId } from "../models/tables";
// import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqTradeDto} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

// //
// // Vasi, I think we should just move these to LabEqTableDefinition as static methods
// //
// export class TablesHelper {
//     static createTableColumnInfos(tableId: TableId, codeLabel: string, nameLabel: string, lastModifiedLabel: string): SimpleColumnInfo[] {
//         const bShowStatsColumns = false;
//         const isEquipment = false;
//         const codeFieldName = FieldPath.nameof<LabEqItemRow>("code")
//         const nameFieldName = FieldPath.nameof<LabEqItemRow>("name");
//         const lastModifiedFieldName = FieldPath.nameof<LabEqItemRow>("lastModified");

//         const labEqItemColumnInfos: SimpleColumnInfo[] = [];

//         // make all maxLengths +1 so we can validate and show error when exceeded
//         if (tableId == TableId.trades) {
//             labEqItemColumnInfos.push(this.createColumnInfo(codeFieldName, codeLabel, 30, DataType.String, LabEqTradeDto.constraints.code.maxLength + 1));
//             labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 60, DataType.String, LabEqTradeDto.constraints.name.maxLength + 1));
//         } else if (tableId == TableId.crews) {
//             labEqItemColumnInfos.push(this.createColumnInfo(codeFieldName, codeLabel, 30, DataType.String, LabEqCrewDto.constraints.code.maxLength + 1));
//             labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 60, DataType.String, LabEqCrewDto.constraints.name.maxLength + 1));
//         } else if (tableId == TableId.rateTables) {
//             labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, codeLabel, 30, DataType.String, LabEqRateTableDto.constraints.name.maxLength + 1));
//             labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 60, DataType.String, LabEqRateTableDto.constraints.name.maxLength + 1));
//         } else if (tableId == TableId.blends) {
//             labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 90, DataType.String, LabEqBlendedRateTableDto.constraints.name.maxLength + 1));
//         } else if (tableId == TableId.databases) {
//             labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, nameLabel, 90, DataType.String, LabEqDbDto.constraints.name.maxLength + 1));
//         }


//         // this is just an idea to present to the team
//         if (bShowStatsColumns) {
// /*
//           const numberOfTradesFieldName = FieldPath.nameof<LabEqItemRow>("numberOfTradesOrPieces");
//           const numberOfCrewsFieldName = FieldPath.nameof<LabEqItemRow>("numberOfCrewsOrFleets");
//           const numberOfRateTablesFieldName = FieldPath.nameof<LabEqItemRow>("numberOfRateTables");
//           const crewFleetQuantityFieldName = FieldPath.nameof<LabEqItemRow>("crewFleetQuantity");
//           const numberOfTradesLabel = "Trades"; // TODO: Loc
//           const numberOfCrewsLabel = "Crews";
//           const numberOfPiecesLabel = "Pieces"; // TODO: Loc
//           const numberOfFleetsLabel = "Fleets";
//           const crewQuantityLabel = "Crew Qty";
//           const fleetQuantityLabel = "Fleet Qty";
//           const numberOfRateTablesLabel = "Rate Tables";
//           const lastColumnInfo = labEqItemColumnInfos.last(); 

//           if (tableId == TableId.crews || tableId == TableId.fleets) {
//             const label = tableId == TableId.crews ? crewQuantityLabel : fleetQuantityLabel;
//             lastColumnInfo.width -= 10;
//             labEqItemColumnInfos.push(this.createColumnInfo(crewFleetQuantityFieldName, label, 10, DataType.Number));
//           } else if (tableId == TableId.rateTables) {
//             const label = isEquipment ? numberOfFleetsLabel : numberOfTradesLabel;
//             lastColumnInfo.width -= 10;
//             labEqItemColumnInfos.push(this.createColumnInfo(numberOfTradesFieldName, label, 10, DataType.Number));
//           } else if (tableId == TableId.databases) {
//             lastColumnInfo.width -= 30;
//             labEqItemColumnInfos.push(this.createColumnInfo(numberOfTradesFieldName, isEquipment ? numberOfPiecesLabel : numberOfTradesLabel, 10, DataType.Number));
//             labEqItemColumnInfos.push(this.createColumnInfo(numberOfCrewsFieldName, isEquipment ? numberOfFleetsLabel : numberOfCrewsLabel, 10, DataType.Number));
//             labEqItemColumnInfos.push(this.createColumnInfo(numberOfRateTablesFieldName, numberOfRateTablesLabel, 10, DataType.Number));
//           }
// */          
//         }

//         labEqItemColumnInfos.push(this.createColumnInfo(lastModifiedFieldName, lastModifiedLabel, 30, DataType.Date));
//         return labEqItemColumnInfos;
//     }

//     private static createColumnInfo(
//         fieldName: string,
//         label: string,
//         width: number,
//         dataType: DataType,
//         maxLength?: number): SimpleColumnInfo {
//         const align = dataType === DataType.Number ? "right" : "left";
//         const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align);

//         columnInfo.label = label;
//         columnInfo.maxLengthOrValue = maxLength;
//         return columnInfo;
//     }
// }