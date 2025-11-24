import { MouseButton } from "../common.js";
import { PointerObservableOptions } from "../InputHandler.js";
import { Tool } from "./Tool.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { Vector3 } from "three";
import { PivotPointMesh } from "../CustomObjects/PivotPointMesh.js";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { PassComposer } from "../Rendering/PassComposer.js";
export declare abstract class SinglePointerTool extends Tool {
    protected _pivotPoint: PivotPointMesh;
    protected _renderPass: RenderPass;
    get mouseButton(): MouseButton;
    set mouseButton(v: MouseButton);
    get touchCount(): number;
    set touchCount(v: number);
    protected observableOptions: PointerObservableOptions;
    protected createPivotPoint(webgpu: boolean): void;
    protected updatePivotPoint(rotationPoint: Vector3): void;
    protected createRenderPass(camera: Web3DCamera, composer: PassComposer): void;
}
