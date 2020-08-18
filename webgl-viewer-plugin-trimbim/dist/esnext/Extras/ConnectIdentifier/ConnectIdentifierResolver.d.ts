import { Box3 } from "@technology/webgl-viewer/dist/esnext/interfaces";
import { Entity } from "../../interfaces";
export declare class ConnectIdentifierResolver {
    private _epsilon;
    private _spatialHashTree;
    private _boundingBoxTree;
    private entitiesByIfcGuids;
    private entitiesByStrings;
    private entitiesBySpatialHashes;
    private entitiesByBoundingBoxes;
    constructor(entities: Entity[], boundingBoxesByEntities: Box3[], tolerance: number, modelScaling: number);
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
