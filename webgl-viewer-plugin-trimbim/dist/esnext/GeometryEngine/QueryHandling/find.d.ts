import { EntityManager } from "../EntityManager";
import { Query } from "../../interfaces";
import { InstanceManager } from "../InstanceManager";
export declare const find: (entityManager: EntityManager, instanceManager: InstanceManager, request: Query) => Query;
