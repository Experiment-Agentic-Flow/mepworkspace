

import { SmartCategoryFieldType } from './SmartCategoryFieldType';
import { SmartCategoryAnswerDto } from './SmartCategoryAnswer';
import { SmartCategoryLookupDto } from './SmartCategoryLookup';

export class SmartCategoryQuestionDto {       

    

    static typeId: string = "3FBCD898-218D-4129-ABEF-F7C60B566DEE";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    entityType?: string;
    path?: string;
    fieldType?: SmartCategoryFieldType;
    isRequired?: boolean;
    sortOrder?: number;
    name?: string;
    description?: string;
    allowMultiSelect?: boolean;
    expression?: string;
    isCalculated?: boolean;
    importName?: string;
    unit?: string;
    entityAnswers?: SmartCategoryAnswerDto[];
    lookups?: SmartCategoryLookupDto[];
}


