export * from "./common";
export * from "./WebglViewer";
export * from "./WebglViewerPlugin";
export * from "./Selection";
export * from "./Tools/Fly";
export * from "./Tools/Orbit";
export * from "./Tools/Pan";
export * from "./Tools/Zoom";
export * from "./Tools/SelectionTool";
export * from "./Tools/PickingTool";
export * from "./Tools/AreaSelectionTool";
export * from "./Helpers/utils";
export * from "./PublicCamera";
export * from "./Rendering/XRManager";
export * from "./Rendering/VRManager";
export * from "./Model";
export * from "./ApiContainer";
export { Vector3, Quaternion, Matrix4, Euler, Box3, Vector2, Line3, Ray, Triangle, Spherical, Cylindrical, Plane, Frustum, Sphere, Matrix3, Box2, Vector4, Color, NoToneMapping, LinearToneMapping, ReinhardToneMapping, CineonToneMapping, ACESFilmicToneMapping, LinearEncoding, sRGBEncoding, GammaEncoding } from "three";
import { Vector3, Quaternion, Matrix4, Euler, Box3, Vector2, Line3, Ray, Triangle, Spherical, Cylindrical, Plane, Frustum, Sphere, Matrix3, Box2, Vector4, Color, NoToneMapping, LinearToneMapping, ReinhardToneMapping, CineonToneMapping, ACESFilmicToneMapping, LinearEncoding, sRGBEncoding, GammaEncoding } from "three";
// Make math classes available in window context for tests and debugging
// Using eval to allow tree-shaking
const threeMath = { Vector3, Quaternion, Matrix4, Euler, Box3, Vector2, Line3, Ray, Triangle, Spherical, Cylindrical, Plane, Frustum, Sphere, Matrix3, Box2, Vector4, Color,
    NoToneMapping, LinearToneMapping, ReinhardToneMapping, CineonToneMapping, ACESFilmicToneMapping,
    LinearEncoding, sRGBEncoding, GammaEncoding
};
// @ts-ignore
window.threeMath = threeMath;
// tslint:disable-next-line:no-eval
eval("Object.assign(window, threeMath)");
//# sourceMappingURL=index.js.map