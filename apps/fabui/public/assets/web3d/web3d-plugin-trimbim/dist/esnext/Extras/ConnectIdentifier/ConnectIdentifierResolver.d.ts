import { Entity } from "../../public-interfaces.js";
import { Box3 } from "three";
export declare class ConnectIdentifierResolver {
    private _epsilon;
    private _spatialHashTree;
    private _boundingBoxTree;
    private entitiesByIfcGuids;
    private entitiesByStrings;
    private entitiesBySpatialHashes;
    private entitiesByBoundingBoxes;
    private bbIndex;
    private bbValues;
    private shIndex;
    private shValues;
    addEntities(entities: Entity[], boundingBoxesByEntities: Box3[], tolerance: number, modelScaling: number): void;
    /**
     * Tries to get the entity id(s) from persistent identifier.
     * @param entityIdentifier The entity identifier.
     * @returns The matching entity id or _undefined_
     */
    tryGetEntityFromPersistentIdentifier(entityIdentifier: string): number;
    /**
     * Tries to get the entity id(s) from non-persistent identifier.
     * @param entityIdentifier The entity identifier.
     * @returns An array containing matching entity id(s).
     */
    tryGetEntityFromNonPersistentIdentifier(entityIdentifier: string): number[];
}
