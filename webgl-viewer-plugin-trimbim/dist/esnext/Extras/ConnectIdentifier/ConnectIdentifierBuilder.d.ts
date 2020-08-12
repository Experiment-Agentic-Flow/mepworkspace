import { Box3 } from "@technology/webgl-viewer/dist/esnext/interfaces";
import { Entity } from "../../interfaces";
export declare class ConnectIdentifierBuilder {
    tryGetPersistentIdentifier(entity: Entity): string;
    private getSpatialHashIdentifier;
    private getBoundingBoxIdentifier;
    tryGetNonPersistentIdentifier(entity: Entity, boundingBox: Box3): string;
}
