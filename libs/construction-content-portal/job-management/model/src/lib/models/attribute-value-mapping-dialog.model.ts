import { AttributeValueMapping } from "./attribute-value-mapping.model";

export interface AttributeValueMappingDialog {
  flag: boolean;
  name: string;
  attributeValueData: AttributeValueMapping [];
}
