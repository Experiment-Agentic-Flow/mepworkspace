import { TablesHelper } from "./table.helper";
import { TableId } from "../models/tables";

describe('LabEquipHelper', () => {
    it('should create crews table', () => {
        const tbl = TablesHelper.createTableColumnInfos(TableId.crews, "code", "name", "lastmodified")
        expect(tbl.length).toEqual(3);
    });

    it('should create rateTables table', () => {
        const tbl = TablesHelper.createTableColumnInfos(TableId.rateTables, "code", "name", "lastmodified")
        expect(tbl.length).toEqual(2);
    });

    it('should create blends table', () => {
        const tbl = TablesHelper.createTableColumnInfos(TableId.blends, "code", "name", "lastmodified")
        expect(tbl.length).toEqual(2);
    });
});

