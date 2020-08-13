import { Box3 } from "@technology/webgl-viewer/dist/esnext/interfaces";
import { Entity, IdentifierType } from "../../interfaces";
import { UUID } from "../../UUID";
import { decodeBase64ToFloats } from "./base64-floats";
import { KDTree } from "./kdtree";
import { decodeBase64ToDoubles } from "./base64-doubles";

export class ConnectIdentifierResolver {
    private _epsilon: number;

    private _spatialHashTree: KDTree;
    private _boundingBoxTree: KDTree;

    // always stored as ifcGuid (e.g. "1IUceS00MY_p4pE3CtDJGp")
    private entitiesByIfcGuids = new Map<string, number>();

    private entitiesByStrings = new Map<string, number[]>();
    private entitiesBySpatialHashes = new Map<number, number>();
    private entitiesByBoundingBoxes = new Map<number, number>();

    constructor(entities: Entity[], boundingBoxesByEntities: Box3[], tolerance: number, modelScaling: number) {
        let bbIndex = 0;
        const bbValues: number[] = [];
        let shIndex = 0;
        const shValues: number[] = [];

        for (const entity of entities) {
            if (entity.identifierType === IdentifierType.Guid) {
                // should be unique
                const entityId: number = entity.id;
                const uuid: UUID = entity.identifier as UUID;
                const ifcGuid = uuid.ifcGuid;
                this.entitiesByIfcGuids.set(ifcGuid, entityId);
            } else if (entity.identifierType === IdentifierType.String) {
                // not guaranteed to be unique, can have multiple entries for each id
                const entityId: number = entity.id;
                const id = entity.identifier as string;
                const items: number[] = this.entitiesByStrings.get(id);
                if (items) {
                    items[items.length] = entityId;
                } else {
                    this.entitiesByStrings.set(id, [entityId]);
                }
            } else if (entity.identifierType === IdentifierType.DwgHandle) {
                // not guaranteed to be unique, can have multiple entries for each id
                const entityId: number = entity.id;
                const id: string = entity.identifier as string;
                const items: number[] = this.entitiesByStrings.get(id);
                if (items) {
                    items[items.length] = entityId;
                } else {
                    this.entitiesByStrings.set(id, [entityId]);
                }
            } else if (entity.identifierType === IdentifierType.SpatialHash) {
                // not guaranteed to be unique, can have multiple entries for each id
                const entityId: number = entity.id;
                const spatialHash = entity.identifier as number[];
                if (spatialHash.length === 11) {
                    for (let i = 0; i < spatialHash.length; ++i) {
                        shValues[shValues.length] = spatialHash[i];
                    }
                    this.entitiesBySpatialHashes.set(shIndex++, entityId);
                }
            } else if (entity.identifierType === IdentifierType.None) {
                // not guaranteed to be unique, can have multiple entries for each id
                const entityId: number = entity.id;
                const bbox = boundingBoxesByEntities[entityId];
                // TODO: check validity somehow?
                if (bbox) {
                    bbValues[bbValues.length] = bbox.min.x;
                    bbValues[bbValues.length] = bbox.min.y;
                    bbValues[bbValues.length] = bbox.min.z;
                    bbValues[bbValues.length] = bbox.max.x;
                    bbValues[bbValues.length] = bbox.max.y;
                    bbValues[bbValues.length] = bbox.max.z;
                    this.entitiesByBoundingBoxes.set(bbIndex++, entityId);
                }
            }
        }

        if (shValues.length > 0) {
            this._spatialHashTree = new KDTree(shValues, 11);
        }
        if (bbValues.length > 0) {
            this._boundingBoxTree = new KDTree(bbValues, 6);
        }
        this._epsilon = tolerance / modelScaling;
    }

    /**
     * Tries to get the entity id(s) from persistent identifier.
     * @param entityIdentifier The entity identifier.
     * @returns The matching entity id or _undefined_
     */
    public tryGetEntityFromPersistentIdentifier(entityIdentifier: string): number {
        if (entityIdentifier.length === 22) {
            // entityIdentifier assumed to be in ifcGuid format
            return this.entitiesByIfcGuids.get(entityIdentifier);
        }

        try {
            // we store everything as ifcGuid so convert msGuid first
            const uuid : UUID = new UUID({ msGuid: entityIdentifier });
            return this.entitiesByIfcGuids.get(uuid.ifcGuid);
        }
        catch(err) {
            // GUID conversion failed
        }
        return undefined;
    }

    /**
     * Tries to get the entity id(s) from non-persistent identifier.
     * @param entityIdentifier The entity identifier.
     * @returns An array containing matching entity id(s).
     */
    public tryGetEntityFromNonPersistentIdentifier(entityIdentifier: string): number[] {
        let entityIds: number[];

        entityIds = this.entitiesByStrings.get(entityIdentifier);
        if (entityIds) {
            return entityIds;
        }

        entityIds = [];
        if (entityIdentifier.length === 76) {
            // should be spatial hash identifier, 3 doubles + 8 floats
            if (!this._spatialHashTree) {
                return [];
            }
            const doublesBase64 = entityIdentifier.substr(0, 32);
            const floatsBase64 = entityIdentifier.substr(32);
            const doubles = decodeBase64ToDoubles(doublesBase64);
            const floats = decodeBase64ToFloats(floatsBase64);
            if ((doubles.length === 3) && (floats.length === 8)) {
                const spatialHash = doubles.concat(floats);
                const neighbours = this._spatialHashTree.neighbours(spatialHash, this._epsilon);

                for (let i = 0; i < neighbours.length; ++i) {
                    const entityId = this.entitiesBySpatialHashes.get(neighbours[i]);
                    if (entityId !== undefined) {
                        entityIds[entityIds.length] = entityId;
                    }
                }
            }
            return entityIds;
        } else if (entityIdentifier.length === 60) {
            // should be spatial hash identifier, 11 floats (backward compatibility)
            if (!this._spatialHashTree) {
                return [];
            }
            const floats = decodeBase64ToFloats(entityIdentifier);
            if (floats.length === 11) {
                // const doubles = floats.Select(f => (double)f).ToArray();
                const doubles = floats;
                const neighbours = this._spatialHashTree.neighbours(doubles, this._epsilon);

                for (let i = 0; i < neighbours.length; ++i) {
                    const entityId = this.entitiesBySpatialHashes.get(neighbours[i]);
                    if (entityId !== undefined) {
                        entityIds[entityIds.length] = entityId;
                    }
                }
                return entityIds;
            }
        } else if (entityIdentifier.length === 64) {
            // should be bounding box identifier, 6 doubles
            if (!this._boundingBoxTree) {
                return [];
            }
            const doubles = decodeBase64ToDoubles(entityIdentifier);
            if (doubles.length === 6) {
                const neighbours = this._boundingBoxTree.neighbours(doubles, this._epsilon);
                for (let i = 0; i < neighbours.length; ++i) {
                    const entityId = this.entitiesByBoundingBoxes.get(neighbours[i]);
                    if (entityId !== undefined) {
                        entityIds[entityIds.length] = entityId;
                    }
                }
                return entityIds;
            }
        } else if (entityIdentifier.length === 32) {
            // should be bounding box identifier, 6 floats (backward compatibility)
            if (!this._boundingBoxTree) {
                return [];
            }
            const floats = decodeBase64ToFloats(entityIdentifier);
            if (floats.length === 6) {
                const neighbours = this._boundingBoxTree.neighbours(floats, this._epsilon);
                for (let i = 0; i < neighbours.length; ++i) {
                    const entityId = this.entitiesByBoundingBoxes.get(neighbours[i]);
                    if (entityId !== undefined) {
                        entityIds[entityIds.length] = entityId;
                    }
                }
                return entityIds;
            }
        }
        return [];
    }
}
