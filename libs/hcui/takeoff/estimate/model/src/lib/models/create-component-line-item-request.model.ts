import { ComponentDefinition } from "./component-definition.model";
import { CreateComponentLineItemContext } from "./create-component-line-item-context.model";

/**
 * Create component line item request
 */
export interface CreateComponentLineItemRequest extends CreateComponentLineItemContext, ComponentDefinition {}
