import { Box3 } from "@technology/webgl-viewer/dist/esnext/interfaces";
import { Entity, IdentifierType, UUID } from "../../interfaces";
import { encodeFloatsToBase64 } from "./base64-floats";
import { encodeDoublesToBase64 } from "./base64-doubles";

export class ConnectIdentifierBuilder {
    public tryGetPersistentIdentifier(entity: Entity): string {
        if (entity.identifierType === IdentifierType.Guid) {
            const uuid = entity.identifier as UUID;
            return uuid.ifcGuid;
        }
        return undefined;
    }

    private getSpatialHashIdentifier(spatialHash: number[]): string {
        if (spatialHash.length !== 11) {
            throw new Error('Invalid spatialHash');
        }

        // 3 doubles (origo) + 8 floats (local distances)
        const identifier =
            encodeDoublesToBase64(spatialHash.slice(0, 3)) +
            encodeFloatsToBase64(spatialHash.slice(3));
        return identifier;
    }

    private getBoundingBoxIdentifier(boundingBox: Box3): string {
        if (!boundingBox) {
            throw new Error('Invalid boundingBox');
        }
        const doubles: number[] = [];
        doubles[0] = boundingBox.min.x;
        doubles[1] = boundingBox.min.y;
        doubles[2] = boundingBox.min.z;
        doubles[3] = boundingBox.max.x;
        doubles[4] = boundingBox.max.y;
        doubles[5] = boundingBox.max.z;
        return encodeDoublesToBase64(doubles);
    }

    public tryGetNonPersistentIdentifier(entity: Entity, boundingBox: Box3): string {
        if (entity.identifierType === IdentifierType.String) {
            // is is already a string
            return entity.identifier as string;
        }
        if (entity.identifierType === IdentifierType.DwgHandle) {
            // id is a dwg handle based string
            return entity.identifier as string;
        }
        if (entity.identifierType === IdentifierType.SpatialHash) {
            // convert spatial hash to string identifier
            const spatialHash = entity.identifier as number[];
            if (spatialHash.length === 11) {
                return this.getSpatialHashIdentifier(spatialHash);
            }
            throw new Error(`Could not calculate SpatialHash identifier for entity ${entity.id}`);
        }
        if (entity.identifierType === IdentifierType.None) {
            // entity has no identifier -> convert bounding box to string identifier
            // TODO: refine validity check
            if (!boundingBox || !isFinite(boundingBox.min.x)) {
                throw new Error(`Invalid BoundingBox for entity ${entity.id}`);
            }
            const identifier = this.getBoundingBoxIdentifier(boundingBox);
            if (identifier) return identifier;
            throw new Error(`Could not calculate BoundingBox identifier for entity ${entity.id}`);
        }
    }
}
