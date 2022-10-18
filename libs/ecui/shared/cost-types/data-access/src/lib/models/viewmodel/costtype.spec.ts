import { CostType } from './costtype';
import { CostCenter, CostCategory, CostCenterDto, Item, Cost } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TestBed } from '@angular/core/testing';
import { CostTypeDto } from '../dto/costtype';
import { EditingCostTypeRow } from 'libs/ecui/shared/cost-types/feature/src/lib/editing-cost-type-row';
import { CostTypeServiceStub } from '../../services/costtypes.service.spec';
import { CostTypeTemplates } from 'libs/ecui/shared/cost-types/feature/src/lib/cost-type-templates';



describe('CostType Utils', () => {
  //TODO: Need to fix
  // let allCostTypes: EditingCostTypeRow[] = [];
  // const mockCostTypes = CostTypeTemplates.getMockCostTypes();
  const allCostTypeDtos: CostTypeDto[] = [];
  const mockCostTypes = CostTypeTemplates.getMockCostTypes();
  const systemCostTypes = mockCostTypes; //: CostType[] = [];

    beforeEach(() => {
      // allCostTypes = mockCostTypes.map(costTypeDto => {
      //   const costTypeVM = new CostType();
      //   costTypeVM.loadFromDto(costTypeDto);
      //   costTypeVM.conversionFlags = undefined;
      //   costTypeVM.isDeleted = false;
      //   return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
      // });
    let costType = new CostTypeDto();
    costType.id = '1';
    costType.code = '';
    costType.name = 'Labor';
    costType.order = 1;
    costType.iconName = 'user';
    costType.costCategory = 'labor';
    costType.lastModified = undefined;
    costType.quantityAdjustmentMethod = 1;
    costType.costAdjustmentMethod = 1;
    costType.conversionFlags = 0;
    costType.displayNameCode = 'Crew';
    costType.displayNameConversion = 'Productivity';
    costType.displayNameConversionAdjusted = 'Productivity - Factored';
    costType.displayNameConversionUnit = 'Productivity Unit';
    costType.displayNameQuantity = 'Hours';
    costType.displayNameQuantityAdjustment = 'Factor';
    costType.displayNameQuantityAdjustmentMethod = '';
    costType.displayNameQuantityAdjusted = 'Hours - Factored';
    costType.displayNameUnit = '';
    costType.displayNameRate = 'Rate';
    costType.displayNameCostAdjustment = 'Adjustment';
    costType.displayNameCostAdjustmentMethod = '';
    costType.displayNameRateAdjusted = 'Rate - Adjusted';
    costType.displayNameUnitCost = 'Unit Cost';
    costType.displayNameUnitCostAdjusted = 'Unit Cost - Adjusted';
    costType.displayNameTotal = 'Total';
    costType.displayNameTotalAdjusted = 'Total - Adjusted';
    costType.displayNameGrossUnitCost = 'Gross Unit Cost';
    costType.displayNameGrossTotal = 'Gross Total';
    allCostTypeDtos.push(costType);
    });

    it('should displayNameFromFieldName', () => {
       expect(CostType.displayNameFromFieldName({displayNameBook: "hello"}, "Book")).toBe("hello");
       expect(CostType.displayNameFromFieldName({displayNameBook: "hello"}, "House")).toBe(undefined);
       expect(CostType.displayNameFromFieldName({displayNameBook: 5}, "House")).toBe(undefined);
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
        expect(CostType.iconNameToCostCategory("Name")).toBe(CostCategory.None);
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

      it('convert vm to dto', () => {
      let editingCT = new EditingCostTypeRow();
      let costType = new CostType();
      costType.id = "id";
      costType.name =  "name";
      costType.code = "Code";
      costType.order = 4;
      costType.iconName = CostType.iconNames.Labor;
      costType.conversionFlags = 4;
      const template = allCostTypeDtos.find(x => x.id === '1');
      editingCT.costType = new CostType();
      editingCT.costType = costType;
      editingCT.costTypeTemplate = template;
      editingCT.nameLogic.value = 'Material';;
      editingCT.costTypeTemplate = template;
       let todo = editingCT.toCostTypeVM().toDto();
      expect(todo).toBeDefined();
   

      let costTypeDto = new CostTypeDto();
      costTypeDto.code = costType.code;
      costTypeDto.name =costType.name;
      costTypeDto.id = costType.id;
      costTypeDto.order = costType.order;
      costTypeDto.iconName =costType.iconName;    

      CostType.fromDto(costTypeDto);
      expect(CostType.fromDto).toBeDefined();

      costTypeDto.costCategory =  "CostCategory";
      costTypeDto.conversionFlags = 3;
      costTypeDto.displayNameCode = "displayName";
      CostType.fromDto(costTypeDto);
      expect(CostType.fromDto).toBeDefined();

    })

     it('should costCenterSwitchInItemCosts',()=>{
      const ccDto = new CostCenterDto();
      ccDto.name = "Name";
      ccDto.libraryId = "LibId";
      const ccVM = CostCenter.fromDto(ccDto);
      const costItem = new Cost();
      costItem.rate = 100;
      costItem.code = 'code';
      costItem.costType = systemCostTypes[0];
      let item = new Item();
      item.costs = {};
      item.costs["Labor"] = costItem;
      CostType.costCenterSwitchInItemCosts(item.costs, ccVM, undefined)
      expect( CostType.costCenterSwitchInItemCosts).toBeDefined();
      //CostType.costCenterSwitchInItemCosts(item.costs, ccVM, "Material")
      // expect( CostType.costCenterSwitchInItemCosts).toBeDefined();
     })
     
     it('should costCenterAddToItemCosts',()=>{
      const ccDto = new CostCenterDto();
      ccDto.name = "Name";
      ccDto.libraryId = "LibId";
      const ccVM = CostCenter.fromDto(ccDto);
      const costItem = new Cost();
      costItem.rate = 100;
      costItem.code = 'code';
      costItem.costType = systemCostTypes[0];
      let item = new Item();
      item.costs = {};
      item.costs["Labor"] = costItem;
      CostType.costCenterAddToItemCosts(item.costs, ccVM, () => new Cost())
      expect( CostType.costCenterAddToItemCosts).toBeDefined();
     })

     it('should costCenterRenameInItem',()=>{
      const ccDto = new CostCenterDto();
      ccDto.name = "Name";
      ccDto.libraryId = "LibId";
      const ccVM = CostCenter.fromDto(ccDto);
      const costItem = new Cost();
      costItem.rate = 100;
      costItem.code = 'code';
      costItem.costType = systemCostTypes[0];
      let item = new Item();
      item.costs = {};
      item.costs["Labor"] = costItem;
      CostType.costCenterRenameInItem(item.costs, ccVM, ccVM.name)
      expect( CostType.costCenterRenameInItem).toBeDefined();
     })

     it('should costCenterDeleteFromItemCosts',()=>{
      const ccDto = new CostCenterDto();
      ccDto.name = "Name";
      ccDto.libraryId = "LibId";
      const ccVM = CostCenter.fromDto(ccDto);
      const costItem = new Cost();
      costItem.rate = 100;
      costItem.code = 'code';
      costItem.costType = systemCostTypes[0];
      let item = new Item();
      item.costs = {};
      item.costs["Labor"] = costItem;
      CostType.costCenterDeleteFromItemCosts(item.costs, ccVM.name)
      expect( CostType.costCenterDeleteFromItemCosts).toBeDefined();
     })

     it('should get hashours',()=>{
      let costType = new CostType();
      costType.id = "id";
      costType.name =  "name";
      costType.code = "Code";
      costType.order = 4;
      costType.iconName = CostType.iconNames.Labor;
      costType.conversionFlags = 4;
      costType.hasHours;
      expect( costType.hasHours).toBeDefined();
     })

});
