import { Entity } from "../../public-interfaces.js";
import { Box3 } from "three";
export declare class ConnectIdentifierBuilder {
    tryGetPersistentIdentifier(entity: Entity): string;
    private getSpatialHashIdentifier;
    private getBoundingBoxIdentifier;
    tryGetNonPersistentIdentifier(entity: Entity, boundingBox: Box3): string;
}
