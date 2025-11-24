import { Object3D, Vector2 } from "three";
import { AtlasSample, BorderMask, DynamicTextureGenerator } from "../Helpers/TextureGenerator.js";
import { MeshPoints } from "./MeshPoints.js";
import { Api } from "../Api.js";
export { BorderMask };
export declare class BillboardLabel extends Object3D {
    private _api;
    protected generator: DynamicTextureGenerator;
    readonly sample: AtlasSample;
    readonly alignment: Vector2;
    readonly offset: Vector2;
    text: string;
    textResolutionRatio: number;
    color: string;
    backgroundColor: string;
    borderColor: string;
    borderMask: BorderMask;
    outlineWidth: number;
    outlineColor: string;
    margin: number;
    fontSize: number;
    fontSizeUnit: string;
    font: string;
    fontWeight: string;
    protected labelObject: MeshPoints;
    private readonly material;
    private readonly geom;
    constructor(_api: Api, generator: DynamicTextureGenerator);
    updateTexture(): void;
    updateAttributes(): void;
    get width(): number;
    get height(): number;
    /**
     * Returns the bounding rectangle of the label in screen coordinates.
     * Meant to be equivalent to getBoundingClientRect() for HTML elements.
     * Notice that device pixel ratio is therefore not taken into account.
     * @param rect - The target rectangle object
     * @returns True, if a size could be calculated, false otherwise (e.g. if label is behind camera)
     */
    getScreenRect: (rect: {
        left: number;
        right: number;
        top: number;
        bottom: number;
    }) => boolean;
    dispose(): void;
}
