import { ShaderMaterialParameters } from "three";
import { DepthPeelingMaterial } from "./DepthPeelingMaterial";
import { GlobalMaterialUniforms } from "./RenderingManager";
export declare class ViewerMaterial extends DepthPeelingMaterial {
    readonly isViewerMaterial = true;
    setIntersection(state: boolean): void;
    protected constructor(parameters: ShaderMaterialParameters, globalUniforms: GlobalMaterialUniforms);
}
