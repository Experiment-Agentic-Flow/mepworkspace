import { CostType } from './costtype';
import { CostCenter, CostCategory } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TestBed } from '@angular/core/testing';



describe('CostType Utils', () => {
  //TODO: Need to fix
  // let allCostTypes: EditingCostTypeRow[] = [];
  // const mockCostTypes = CostTypeTemplates.getMockCostTypes();

    beforeEach(() => {
      // allCostTypes = mockCostTypes.map(costTypeDto => {
      //   const costTypeVM = new CostType();
      //   costTypeVM.loadFromDto(costTypeDto);
      //   costTypeVM.conversionFlags = undefined;
      //   costTypeVM.isDeleted = false;
      //   return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
      // });
    });

    xit('should displayNameFromFieldName', () => {
       expect(CostType.displayNameFromFieldName({displayNameBook: "hello"}, "Book")).toBe("hello");
       expect(CostType.displayNameFromFieldName({displayNameBook: "hello"}, "House")).toBe(undefined);
    });

    it('should compose and decompose costcenter', () => {
        expect(CostType.composeCostKey("labor", "east")).toBe("labor@east");
        expect(CostType.composeCostKey("labor")).toBe("labor");

        const costType = new CostType();
        costType.code = "material";
        const costCenter = new CostCenter();
        costCenter.name = "west";
        expect(CostType.composeCostKey(costType, costCenter)).toBe("material@west");

        const keys = CostType.decomposeCostKey("labor@south")

        expect(keys.length).toBe(2);
        expect(keys[0]).toBe("labor");
        expect(keys[1]).toBe("south");

    });

    it('should compose cost path', () => {
      expect(CostType.composeCostPath("labor", "east", "fieldNameOpt")).toBe("costs.labor@east.fieldNameOpt");
      expect(CostType.composeCostPath("labor")).toBe("costs.labor");

      const costType = new CostType();
      costType.code = "material";
      const costCenter = new CostCenter();
      costCenter.name = "west";
      expect(CostType.composeCostPath(costType, costCenter)).toBe("costs.material@west");
    });

    it('should iconNameToCostCategory', () => {
        expect(CostType.iconNameToCostCategory(CostType.iconNames.Labor)).toBe(CostCategory.Labor);
        expect(CostType.iconNameToCostCategory(CostType.iconNames.Equipment)).toBe(CostCategory.Equipment);
        expect(CostType.iconNameToCostCategory(CostType.iconNames.Material)).toBe(CostCategory.Material);
        expect(CostType.iconNameToCostCategory(CostType.iconNames.Subcontractor)).toBe(CostCategory.Subcontractor);
        expect(CostType.iconNameToCostCategory(CostType.iconNames.Other)).toBe(CostCategory.Other);
      });

      it('should getCostTypeCodesFromCosts', () => {
        let codes = CostType.getCostTypeCodesFromCosts({labor: {}, material: {}});
        expect(codes.length).toBe(2);

        codes = CostType.getCostTypeCodesFromCosts({"labor@east": {}, "labor@west": {}});
        expect(codes.length).toBe(1);

      });
      
      it('should cleanupCostTypes', () => {
        let costType1 = new CostType();
        let costType2 = new CostType();
        let costType3 = new CostType();
        let costType4 = new CostType();
        costType1.order = 2;
        costType1.name = "Labor";
        costType1.code = "labor";
        costType1.isDeleted = false;
        costType1.lastModified = new Date();
        costType2.order = 1;
        costType2.name = "Labor";
        costType2.code = "labor";
        costType2.isDeleted = true;
        costType2.lastModified = new Date();
        costType3.order = 3;
        costType3.name = "Other";
        costType3.code = "other";
        costType3.isDeleted = true;
        costType3.lastModified = new Date();
        costType4.order = 7;
        costType4.name = "Subs";
        costType4.code = "subs";
        costType4.isDeleted = false;
        costType4.lastModified = new Date();        
        
        let costTypes = [costType1, costType2, costType3, costType4] ;
        CostType.cleanupCostTypes(costTypes);
        expect(costTypes.length).toBe(3);
        expect(costTypes[0].code).toBe("labor");
        expect(costTypes[1].code).toBe("subs");
        expect(costTypes[2].code).toBe("other");        
      });

      xit('convert vm to dto', () => {
      // let editingCT = new EditingCostTypeRow();
      // editingCT.costType = new CostType();
      // editingCT = allCostTypes[0];
      // const todo = editingCT.toCostTypeVM().toDto();
      // expect(todo).toBeDefined();

      // CostType.fromDto(mockCostTypes[0]);
      // expect(CostType.fromDto).toBeDefined();
    })

});
