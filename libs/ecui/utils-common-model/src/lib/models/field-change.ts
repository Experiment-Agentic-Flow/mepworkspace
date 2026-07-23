import { ValueToText } from './value-to-text';
import { DataType } from '@mescius/wijmo';

// reconsider where this should live

export class FieldChange {
  constructor(
    public fieldName: string,
    public fromValue: any,
    public toValue: any
  ) {}
  // For Change Management only
  fieldDisplayName: string;
  dataType: DataType;
  formatString: string;
  valueToTextMap: ValueToText[];
}
