import { Entity } from './entity.model';
import { Connector } from './connector.model';

export class Element extends Entity {
    public connectors: Connector[];
}