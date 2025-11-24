import { IdentifierType } from "../../public-interfaces.js";
import { encodeFloatsToBase64 } from "./base64-floats.js";
import { encodeDoublesToBase64 } from "./base64-doubles.js";
export class ConnectIdentifierBuilder {
    tryGetPersistentIdentifier(entity) {
        if (entity.identifierType === IdentifierType.Guid) {
            const uuid = entity.identifier;
            return uuid.ifcGuid;
        }
        return undefined;
    }
    getSpatialHashIdentifier(spatialHash) {
        if (spatialHash.length !== 11) {
            throw new Error('Invalid spatialHash');
        }
        // 3 doubles (origo) + 8 floats (local distances)
        const identifier = encodeDoublesToBase64(spatialHash.slice(0, 3)) +
            encodeFloatsToBase64(spatialHash.slice(3));
        return identifier;
    }
    getBoundingBoxIdentifier(boundingBox) {
        if (!boundingBox) {
            throw new Error('Invalid boundingBox');
        }
        const doubles = [];
        doubles[0] = boundingBox.min.x;
        doubles[1] = boundingBox.min.y;
        doubles[2] = boundingBox.min.z;
        doubles[3] = boundingBox.max.x;
        doubles[4] = boundingBox.max.y;
        doubles[5] = boundingBox.max.z;
        return encodeDoublesToBase64(doubles);
    }
    tryGetNonPersistentIdentifier(entity, boundingBox) {
        if (entity.identifierType === IdentifierType.String) {
            // is is already a string
            return entity.identifier;
        }
        if (entity.identifierType === IdentifierType.DwgHandle) {
            // id is a dwg handle based string
            return entity.identifier;
        }
        if (entity.identifierType === IdentifierType.SpatialHash) {
            // convert spatial hash to string identifier
            const spatialHash = entity.identifier;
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
            if (identifier)
                return identifier;
            throw new Error(`Could not calculate BoundingBox identifier for entity ${entity.id}`);
        }
    }
}
//# sourceMappingURL=ConnectIdentifierBuilder.js.map