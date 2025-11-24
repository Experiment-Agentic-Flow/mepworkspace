import { Box3, Box3Helper, BufferGeometry, MeshBasicMaterial, Object3D, Sphere } from 'three';
import { Rect } from './Rect.js';
export declare class CubeTileQuadtreeNode {
    level: number;
    parent: CubeTileQuadtreeNode | null;
    index: number;
    name: string;
    children: CubeTileQuadtreeNode[];
    boundingSquare: Rect;
    boundingSphere: Sphere;
    loaded: boolean;
    visible: boolean;
    requested: boolean;
    geometry?: BufferGeometry;
    renderer?: MeshBasicMaterial;
    tileX: number;
    tileY: number;
    enabled: boolean;
    mesh: Object3D;
    boundingBox?: Box3;
    boundingBoxHelper?: Box3Helper;
    constructor(level: number, parent: CubeTileQuadtreeNode | null, index: number, name?: string);
    addChild(child: CubeTileQuadtreeNode): void;
    unload(): void;
}
