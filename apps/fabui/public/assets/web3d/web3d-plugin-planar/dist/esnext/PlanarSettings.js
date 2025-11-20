import { Euler, Quaternion, Vector3 } from "three";
export class PlanarSettings {
    /** Unique identifier of web3d model */
    id;
    /** URL template to fetch tiles from
     *  e.g. 'https://example.com/tiles/{level}_{y}_{x}.jpg'
     */
    tilesUrl;
    /** Planar Camera position in world coordinates */
    position;
    /** Pixel height is used to determin the max level of detail */
    pixelHeight;
    /** Actual height of planar image in world units */
    worldHeight;
    /** Actual width of planar image in world units */
    worldWidth;
    /** Rotation order to apply yaw, pitch and roll e.g. 'XYZ' */
    rotationOrder;
    /** Yaw in degrees */
    yawDegrees;
    /** Pitch in degrees */
    pitchDegrees;
    /** Roll in degrees */
    rollDegrees;
    /** Principal point on 2d plane in world units */
    principalPoint;
    /** Focal distance in world units */
    focalDistance;
    /** Tile height of individual tile in pixels */
    tileHeight;
    /** Minimum fov used to determine the current fov level */
    minFov;
    /** Starting level of detail */
    minLodLevel;
    /** When zooming, the level of detail will adjust with this number */
    lodAdjustment;
    /** Set initial opacity */
    opacity;
    /** Sets whether GPU should check the depth buffer before drawing planar fragments. Default true */
    depthTest;
    /** Controls whether the material writes to the depth buffer. Default true */
    depthWrite;
    /** Debug mode.  Shows tile names, center point (green) and principal point (blue) */
    debug;
    #radiansToDegrees = 180 / Math.PI;
    constructor(init) {
        this.position = new Vector3();
        this.opacity = 1.0;
        this.minFov = 12.5;
        this.depthTest = true;
        this.depthWrite = true;
        Object.assign(this, init);
    }
    /** Quaternion constructed from yaw, pitch, roll and rotation order */
    get quaternion() {
        const degreesToRadians = Math.PI / 180;
        const yaw = this.yawDegrees * degreesToRadians;
        const pitch = this.pitchDegrees * degreesToRadians;
        const roll = (180 + this.rollDegrees) * degreesToRadians;
        return new Quaternion().setFromEuler(new Euler(roll, pitch, yaw, this.rotationOrder));
    }
    /** Principal point on planar image in world coordinates */
    get worldPrincipalPoint() {
        const normal = new Vector3(0, 0, -1).applyQuaternion(this.quaternion);
        const cameraPosition = new Vector3().copy(this.position);
        return cameraPosition.clone().addScaledVector(normal, this.focalDistance);
    }
    /** Horizontal field of view in degrees */
    get fovX() {
        return Math.atan(this.worldWidth / (2 * this.focalDistance)) * 2 * this.#radiansToDegrees;
    }
    /** Vertical field of view in degrees */
    get fovY() {
        return Math.atan(this.worldHeight / (2 * this.focalDistance)) * 2 * this.#radiansToDegrees;
    }
    /** Maximum fov used to determine the current fov level */
    get maxFov() {
        return this.fovX;
    }
}
//# sourceMappingURL=PlanarSettings.js.map