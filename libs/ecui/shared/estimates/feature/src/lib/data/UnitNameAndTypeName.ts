/*
import { UnitTypeDto, UnitDto } from '@twineworkspace/ecui/shared/units/data-access';

export class UnitNameAndTypeName {
    constructor(
    public name: string,
    public unitTypeName: string) {
    
    }

    static createUnitAndTypes(unit: UnitDto, unitTypes: UnitTypeDto[]): UnitNameAndTypeName {
        let untn = new UnitNameAndTypeName(unit.name, "");

        let unitType = unitTypes.firstOrDefault(ut => ut.id == unit.unitTypeId);
        if (unitType)
            untn.unitTypeName = unitType.typeName;
        
        return untn;
    }
}
*/