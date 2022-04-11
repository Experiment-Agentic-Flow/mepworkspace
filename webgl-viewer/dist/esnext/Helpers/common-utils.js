import { Vector3 } from "three";
// max size of buffer which can be indexed by 16bit integer
export const MAX_16BIT_SIZE = 0x10000;
const DEG_RATIO = 1 / 360;
export function getPerspectiveViewWorldSize(fov, distance) {
    return Math.tan(fov * Math.PI * DEG_RATIO) * distance;
}
export function iterate(array, loop) {
    if (Array.isArray(array)) {
        for (let i = 0; i < array.length; i++)
            loop(array[i], i);
    }
    else {
        loop(array, 0);
    }
}
// Remove image from RAM after they are transfered to VRAM
export function disposeImage() {
    // @ts-ignore
    this.image = undefined;
}
export class Vector3Const {
}
Vector3Const.zero = Object.freeze(new Vector3(0, 0, 0));
Vector3Const.one = Object.freeze(new Vector3(1, 1, 1));
Vector3Const.up = Object.freeze(new Vector3(0, 0, 1));
Vector3Const.down = Object.freeze(new Vector3(0, 0, -1));
Vector3Const.forward = Object.freeze(new Vector3(0, 1, 0));
Vector3Const.back = Object.freeze(new Vector3(0, -1, 0));
Vector3Const.right = Object.freeze(new Vector3(1, 0, 0));
Vector3Const.left = Object.freeze(new Vector3(-1, 0, 0));
//# sourceMappingURL=common-utils.js.map