import { Variable } from './variable';
import { FormulaMetaDataDto } from './formula-meta-data-dto';

export class FormulaDto {
  static constraints = {
    name: { minLength: 1, maxLength: 300 },
  };

  id: string;
  name: string;
  variables: Variable[];
  unit: string;
  formulaDefinition: string;
  formulaMetaData: FormulaMetaDataDto;
  isDeleted: boolean;
}
