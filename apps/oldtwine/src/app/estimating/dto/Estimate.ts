

import { EstimateCostDto } from './EstimateCost';
import { EstimateCostTypeDto } from './EstimateCostType';
import { EstimateItemDto } from './EstimateItem';
import { EstimateWbsDto } from './EstimateWbs';
import { EstimateWbsTypeDto } from './EstimateWbsType';
import { EstimateWbsToItemLinkDto } from './EstimateWbsToItemLink';
import { EstimateWbsTypeToEstimateLinkDto } from './EstimateWbsTypeToEstimateLink';
import { EstimateAssemblyMemberDto } from './EstimateAssemblyMember';
import { EstimateAssemblyMemberSpecificationDto } from './EstimateAssemblyMemberSpecification';
import { EstimateFormulaDto } from './EstimateFormula';
import { EstimateFormulaPassDto } from './EstimateFormulaPass';
import { EstimateVariableDto } from './EstimateVariable';
import { EstimateVariableChoiceDto } from './EstimateVariableChoice';
import { EstimateVariableValueDto } from './EstimateVariableValue';
import { EstimateUnitOfMeasureDto } from './EstimateUnitOfMeasure';
import { EstimateUnitAbbreviationDto } from './EstimateUnitAbbreviation';
import { EstimateUnitTypeDto } from './EstimateUnitType';
import { EstimateCostCenterDto } from './EstimateCostCenter';

export class EstimateDto {       
    // safer than just using a string with a fieldname, compiler will throw error if not a valid field name   Example usage: let fieldName = EstimateDto.nameof("dateDue");
    static nameof = (name: keyof EstimateDto) => name; 
    static typeId: string = "36F86237-B1BF-46F1-8A5E-4902F8C7D7F4";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    connectId?: string;
    name?: string;
    dateDue?: Date;
    size?: number;
    unit?: string;
    status?: string;
    isCostLibrary?: boolean;
    lastModifiedBy?: string;
    lastModifiedByName?: string;
    lastModifiedOn?: Date;
    thumbnailId?: string;
    projectId?: number;
    laborRateTable?: string;
    equipmentRateTable?: string;
    createdBy?: string;
    createdOn?: Date;
    costs?: EstimateCostDto[];
    costTypes?: EstimateCostTypeDto[];
    items?: EstimateItemDto[];
    wbses?: EstimateWbsDto[];
    wbsTypes?: EstimateWbsTypeDto[];
    wbsLinks?: EstimateWbsToItemLinkDto[];
    wbsTypeLinks?: EstimateWbsTypeToEstimateLinkDto[];
    assemblyMembers?: EstimateAssemblyMemberDto[];
    assemblyMemberSpecifications?: EstimateAssemblyMemberSpecificationDto[];
    formulas?: EstimateFormulaDto[];
    formulaPasses?: EstimateFormulaPassDto[];
    variables?: EstimateVariableDto[];
    variableChoices?: EstimateVariableChoiceDto[];
    variableValues?: EstimateVariableValueDto[];
    unitOfMeasures?: EstimateUnitOfMeasureDto[];
    unitAbbreviations?: EstimateUnitAbbreviationDto[];
    unitTypes?: EstimateUnitTypeDto[];
    costCenters?: EstimateCostCenterDto[];
}


