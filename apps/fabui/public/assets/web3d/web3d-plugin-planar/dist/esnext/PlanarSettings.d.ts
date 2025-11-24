import { Quaternion, Vector2, Vector3 } from "three";
export declare class PlanarSettings {
    #private;
    /** Unique identifier of web3d model */
    id: string;
    /** URL template to fetch tiles from
     *  e.g. 'https://example.com/tiles/{level}_{y}_{x}.jpg'
     */
    tilesUrl: string;
    /** Planar Camera position in world coordinates */
    position: Vector3;
    /** Pixel height is used to determin the max level of detail */
    pixelHeight: number;
    /** Actual height of planar image in world units */
    worldHeight: number;
    /** Actual width of planar image in world units */
    worldWidth: number;
    /** Rotation order to apply yaw, pitch and roll e.g. 'XYZ' */
    rotationOrder: string;
    /** Yaw in degrees */
    yawDegrees: number;
    /** Pitch in degrees */
    pitchDegrees: number;
    /** Roll in degrees */
    rollDegrees: number;
    /** Principal point on 2d plane in world units */
    principalPoint: Vector2;
    /** Focal distance in world units */
    focalDistance: number;
    /** Tile height of individual tile in pixels */
    tileHeight: number;
    /** Minimum fov used to determine the current fov level */
    minFov: number;
    /** Starting level of detail */
    minLodLevel: number;
    /** When zooming, the level of detail will adjust with this number */
    lodAdjustment: number;
    /** Set initial opacity */
    opacity: number;
    /** Sets whether GPU should check the depth buffer before drawing planar fragments. Default true */
    depthTest: boolean;
    /** Controls whether the material writes to the depth buffer. Default true */
    depthWrite: boolean;
    /** Debug mode.  Shows tile names, center point (green) and principal point (blue) */
    debug: boolean;
    constructor(init?: Partial<PlanarSettings>);
    /** Quaternion constructed from yaw, pitch, roll and rotation order */
    get quaternion(): Quaternion;
    /** Principal point on planar image in world coordinates */
    get worldPrincipalPoint(): Vector3;
    /** Horizontal field of view in degrees */
    get fovX(): number;
    /** Vertical field of view in degrees */
    get fovY(): number;
    /** Maximum fov used to determine the current fov level */
    get maxFov(): number;
}
