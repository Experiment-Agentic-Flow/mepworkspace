import { LabEquipHelper } from "./table.helper";
import { TableId } from "../models/tablels";

describe('LabEquipHelper', () => {
    it('should create crews table', () => {
        const tbl = LabEquipHelper.createTableColumnInfos(TableId.crews, "code", "name", "lastmodified")
        expect(tbl.length).toEqual(3);
    });

    it('should create rateTables table', () => {
        const tbl = LabEquipHelper.createTableColumnInfos(TableId.rateTables, "code", "name", "lastmodified")
        expect(tbl.length).toEqual(2);
    });

    it('should create blends table', () => {
        const tbl = LabEquipHelper.createTableColumnInfos(TableId.blends, "code", "name", "lastmodified")
        expect(tbl.length).toEqual(2);
    });
});

