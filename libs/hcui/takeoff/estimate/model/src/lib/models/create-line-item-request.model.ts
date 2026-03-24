import { ComponentDefinition } from "./component-definition.model";
import { CreateLineItemContext } from "./create-line-item-context.model";

/**
 * Create line item request
 */
export interface CreateLineItemRequest extends CreateLineItemContext, ComponentDefinition {}