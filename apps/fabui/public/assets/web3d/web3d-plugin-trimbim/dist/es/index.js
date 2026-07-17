import { S as t, L as e, G as n } from './dbe2b255.js';
export {
  A as AlignmentType,
  H as HierarchyType,
  I as IdentifierType,
  a as OwnerHistoryChangeAction,
  O as OwnerHistoryState,
  P as PropertyType,
} from './dbe2b255.js';
import {
  ShaderMaterial as i,
  NormalBlending as r,
  NoBlending as s,
  ShaderChunk as o,
  DoubleSide as l,
  UniformsUtils as u,
  ShaderLib as h,
  Color as c,
  Vector2 as d,
  RedFormat as p,
  Texture as f,
  Vector3 as m,
  Mesh as g,
  UniformsLib as y,
  MeshBasicMaterial as v,
  FrontSide as x,
  RepeatWrapping as b,
  LinearFilter as w,
  LinearMipmapLinearFilter as _,
  Vector4 as M,
  Matrix4 as S,
  Ray as T,
  Frustum as N,
  Box3 as E,
  LineSegments as C,
  Float32BufferAttribute as z,
  Uint8BufferAttribute as R,
  InstancedBufferGeometry as k,
  InstancedInterleavedBuffer as L,
  InterleavedBufferAttribute as D,
  InstancedBufferAttribute as F,
  Sphere as B,
  WireframeGeometry as V,
  BufferAttribute as j,
  BufferGeometry as W,
  Object3D as q,
  Raycaster as G,
  Quaternion as X,
  CylinderGeometry as Y,
  BoxGeometry as Z,
  OctahedronGeometry as $,
  PlaneGeometry as Q,
  Line as J,
  TorusGeometry as K,
  SphereGeometry as tt,
  Euler as et,
  OrthographicCamera as nt,
  Scene as it,
  Plane as rt,
} from '../../../web3d/dist/es/index.js';
import {
  MeshBasicNodeMaterial as st,
  uniform as at,
  wgslFn as ot,
  cameraProjectionMatrix as lt,
  attribute as ut,
  NodeType as ht,
  vertexIndex as ct,
  modelViewMatrix as dt,
  varying as pt,
  vec2 as ft,
  color as mt,
  positionView as gt,
  normalView as yt,
  uv as vt,
  outputStruct as xt,
  normalFlat as bt,
} from '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import '../../../web3d/dist/es/index.js';
import {
  d as wt,
  i as _t,
  a as Mt,
  b as St,
  _ as Tt,
  S as Nt,
  c as At,
  e as Et,
  f as Ct,
  g as Pt,
  O as It,
  o as zt,
  h as Rt,
  j as Ot,
  k as kt,
  r as Lt,
  l as Dt,
  m as Ft,
  n as Bt,
  p as Ut,
  V as Vt,
  T as jt,
} from './075af71a.js';
import {
  Line2NodeMaterial as Wt,
  Quaternion as Ht,
  Vector2 as qt,
  Vector3 as Gt,
  Zoom as Xt,
  Orbit as Yt,
  Fly as Zt,
  Pan as $t,
} from '../../../web3d/dist/es/index.js';
import { AlwaysDepth as Qt } from '../../../web3d/dist/es/index.js';
export { U as UUID } from './92ea56b3.js';
class Jt extends i {
  isDepthPeelingMaterial = !0;
  _globalUniforms;
  origTransparent;
  origOpacity;
  get transparent() {
    return this._globalUniforms && void 0 !== this._globalUniforms.globalTransparent
      ? this._globalUniforms.globalTransparent
      : this.origTransparent;
  }
  set transparent(t) {
    this.origTransparent = t;
  }
  get opacity() {
    return this.origOpacity;
  }
  set opacity(t) {
    ((this.origOpacity = t),
      !this._globalUniforms?.globalOpacity && this.uniforms?.opacity && (this.uniforms.opacity.value = t));
  }
  updateTransparency() {
    if (this._globalUniforms) {
      this._globalUniforms.globalOpacity &&
        (this.uniforms.opacity.value = this.origOpacity * this._globalUniforms.globalOpacity.value);
      const t = this.origTransparent || void 0 !== this._globalUniforms.globalTransparent;
      ((this.uniforms.transparent.value = Number(t)), (this.blending = t ? r : s));
    }
  }
  constructor(t, e) {
    (super(t),
      (this._globalUniforms = e),
      (this.origOpacity = t.uniforms.opacity.value),
      (this.origTransparent = t.transparent),
      delete this.transparent,
      delete this.opacity);
  }
}
class Kt extends Jt {
  isWVMaterial = !0;
  setIntersection(t) {
    ((this.clipIntersection = t), (this.needsUpdate = !0));
  }
  get color() {
    return this.uniforms.diffuse.value;
  }
  set color(t) {
    this.uniforms.diffuse.value = t;
  }
  constructor(t, e) {
    (super(t, e), (this.clipping = !0), (this.lights = !1));
  }
  clone() {
    throw new Error('Material is not cloneable');
  }
  copy(t) {
    throw new Error('Material can not be copied');
  }
}
o.clipping_planes_fragment =
  '\n#if NUM_CLIPPING_PLANES > 0\n    float planeDistance = -1.0;\n\tvec4 plane;\n\tfloat dist;\n\t#pragma unroll_loop_start\n\tfor (int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {\n\t\tplane = clippingPlanes[ i ];\n\t\tdist = plane.w - dot( vClipPosition, plane.xyz );\n\t\tplaneDistance = planeDistance == -1.0 ? dist : min(planeDistance, dist); \n\t\tif ( dist < 0.0 ) discard;\n\t}\n\t#pragma unroll_loop_end\n\n\t#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES\n\t\tbool clipped = true;\n\t\t#pragma unroll_loop_start\n\t\tfor ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {\n\t\t\tplane = clippingPlanes[ i ];\n\t\t\tdist = plane.w - dot( vClipPosition, plane.xyz );\n\t\t\tplaneDistance = planeDistance == -1.0 ? dist : min(planeDistance, dist); \n\t\t\tclipped = ( dist < 0.0 ) && clipped;\n\t\t}\n\t\t#pragma unroll_loop_end\n\t\tif ( clipped ) discard;\n\t#endif\n#endif\n';
const te = { ambient: 0.55, intensity: 0.5, specular: 0.7, specularHardness: 8 },
  ee = { ambient: 1.1, intensity: -0.6, specular: 0.6, specularHardness: 10 };
class ne extends Kt {
  isWVMeshMaterial;
  isDoubleGeometryPart;
  originalSide;
  get isPointsMaterial() {
    return (this.updateTransparency(), !1);
  }
  get envMap() {
    return this.uniforms.envMap.value;
  }
  set map(t) {
    ((this.uniforms.map.value = t), (this.defines.USE_MAP = !!t), (this.defines.USE_UV = !!t), (this.needsUpdate = !0));
  }
  enableForceDoubleSide() {
    this.side === l || this.isDoubleGeometryPart || ((this.side = l), (this.needsUpdate = !0));
  }
  disableForceDoubleSide() {
    this.isDoubleGeometryPart || ((this.side = this.originalSide), (this.needsUpdate = !0));
  }
  set outputNormalEdgeBuffer(t) {
    ((this.defines.OUT_NORMAL_EDGE_BUFFER = t), (this.needsUpdate = !0));
  }
  get outputNormalEdgeBuffer() {
    return !!this.defines.OUT_NORMAL_EDGE_BUFFER;
  }
  set renderEdges(t) {
    ((this.defines.RENDER_EDGES = t), (this.needsUpdate = !0));
  }
  get renderEdges() {
    return !!this.defines.RENDER_EDGES;
  }
  set preciseEdges(t) {
    ((this.defines.PRECISE_EDGES = t), (this.needsUpdate = !0));
  }
  get preciseEdges() {
    return !!this.defines.PRECISE_EDGES;
  }
  get vertexInterpolation() {
    return !!this.defines.VERTEX_INTERPOLATION;
  }
  set vertexInterpolation(t) {
    ((this.defines.VERTEX_INTERPOLATION = t), (this.dithering = !t), (this.needsUpdate = !0));
  }
  constructor(t, e) {
    const n = Object.assign(
        u.clone(h.basic.uniforms),
        {
          diffuse: { value: new c(t.color) },
          opacity: { value: t.opacity ?? 1 },
          transparent: { value: Number(t.transparent ?? !1) },
          map: { type: 't', value: t.map },
          ambient: { value: t.phong.ambient },
          intensity: { value: t.phong.intensity },
          specular: { value: t.phong.specular },
          specularHardness: { value: t.phong.specularHardness },
          metalness: { value: t.physical ? t.physical.metalness : 0 },
          roughness: { value: t.physical ? t.physical.roughness : 0 },
          uId: { value: t.id },
        },
        e || { peelingDepthTexture: { value: null } }
      ),
      i = Object.assign(
        {
          uniforms: n,
          defines: {
            USE_MAP: !!t.map,
            USE_UV: !!t.map,
            MAP_UV: 'uv',
            OUT_NORMAL_EDGE_BUFFER: !!t.outputNormalEdgeBuffer,
            RENDER_EDGES: void 0 === t.renderEdges || t.renderEdges,
            PRECISE_EDGES: !!t.preciseEdges,
            VERTEX_INTERPOLATION: !!t.vertexInterpolation,
            USE_INSTANCING: !!t.instancing,
          },
          vertexShader:
            '\n    #if defined(VERTEX_INTERPOLATION)\n        uniform float ambient;\n        uniform float intensity;\n        varying float vAttenuation;\n    #else\n        varying vec3 vPosition;\n    #endif\n        \n    #if defined(OUT_NORMAL_EDGE_BUFFER)\n        uniform float uId;\n        varying float vId;\n        attribute float id;\n    #endif\n\n    varying vec3 vNormal;\n    #if defined(RENDER_EDGES) && defined(PRECISE_EDGES)\n        flat varying vec3 flatNormal;\n    #endif\n\n    #include <common>\n    #include <uv_pars_vertex>\n    #include <color_pars_vertex>\n    #include <clipping_planes_pars_vertex>\n\n    void main() {\n        #include <uv_vertex>\n        #include <color_vertex>\n        #include <beginnormal_vertex>\n        #include <defaultnormal_vertex>\n        #include <begin_vertex>\n        #include <project_vertex>\n        #include <worldpos_vertex>\n        \n        #if defined(VERTEX_INTERPOLATION)\n            vec3 normal = normalize(transformedNormal);\n            vec3 viewDir = vec3(viewMatrix[1][3], viewMatrix[2][3], viewMatrix[3][3]);\n            vAttenuation = abs(dot(viewDir, normal));\n            vAttenuation = clamp(vAttenuation * intensity + ambient, 0.0, 2.0);\n        #else\n            vPosition = mvPosition.xyz;\n        #endif\n            \n        #if defined(OUT_NORMAL_EDGE_BUFFER)\n            vId = (id + uId) / 2147483647.0;\n        #endif\n\n        vNormal = transformedNormal;\n        #if defined(RENDER_EDGES) && defined(PRECISE_EDGES)\n            flatNormal = transformedNormal;\n        #endif\n            \n        #include <clipping_planes_vertex>\n    }\n',
          fragmentShader:
            '\n    #include <common>\n    #include <dithering_pars_fragment>\n    #include <color_pars_fragment>\n    #include <uv_pars_fragment>\n    #include <map_pars_fragment>\n    #include <clipping_planes_pars_fragment>\n    #include <depth_peeling_pars_fragment>\n    \n    uniform vec3 diffuse;\n    uniform float opacity;\n    varying vec3 vNormal;\n    #if defined(RENDER_EDGES) && defined(PRECISE_EDGES)\n        flat varying vec3 flatNormal;\n    #endif\n    \n    vec3 frontFaceNormal(vec3 normal) {\n       return normalize(gl_FrontFacing ? normal : -normal);\n    } \n    \n    #ifdef USE_ENVMAP\n        uniform float metalness;\n        uniform float roughness;\n        varying vec3 vPosition;\n\n        #include <bsdfs>\n        #include <cube_uv_reflection_fragment>\n        #include <envmap_common_pars_fragment>\n        #include <lights_physical_pars_fragment>     \n        \n        void calculateColor(inout vec4 diffuseColor) {\n            vec3 normal = frontFaceNormal(vNormal);\n            vec3 viewDir = isOrthographic ? vec3(0, 0, 1) : normalize(-vPosition);\n\n            vec3 dxy = max( abs( dFdx( normal ) ), abs( dFdy( normal ) ) );\n            float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );\n\n            float specularRoughness = max(roughness, 0.0525);// 0.0525 corresponds to the base mip of a 256 cubemap.\n            specularRoughness += geometryRoughness;\n            specularRoughness = min(specularRoughness, 1.0);\n\n            vec3 specularColor = mix(vec3(0.04), diffuseColor.rgb, metalness);\n\n            vec3 worldNormal = inverseTransformDirection(normal, viewMatrix);\n            vec3 irradiance =  PI * textureCubeUV(envMap, vec3(worldNormal.x, worldNormal.z, -worldNormal.y), 1.0).rgb;\n\n            vec3 reflectVec = reflect(-viewDir, normal);\n            reflectVec = normalize(mix(reflectVec, normal, specularRoughness * specularRoughness));\n            reflectVec = inverseTransformDirection(reflectVec, viewMatrix);\n            vec3 radiance =  textureCubeUV(envMap, vec3(reflectVec.x, reflectVec.z, -reflectVec.y), roughness).rgb;\n\n            vec3 singleScattering = vec3(0.0);\n            vec3 multiScattering = vec3(0.0);\n            vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;\n            \n            computeMultiscattering(normal, viewDir, specularColor, 1.5, specularRoughness, singleScattering, multiScattering);\n            vec3 diffuse = diffuseColor.rgb * (1.0 - metalness) * (1.0 - (singleScattering + multiScattering));\n\n            vec3 indirectSpecular = radiance * singleScattering;\n            indirectSpecular += multiScattering * cosineWeightedIrradiance;\n\n            vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;\n\n            diffuseColor.rgb = indirectDiffuse + indirectSpecular;\n        }\n    #elif defined(VERTEX_INTERPOLATION)\n        varying float vAttenuation;\n        \n        void calculateColor(inout vec4 diffuseColor) {\n            diffuseColor.rgb = diffuseColor.rgb * vAttenuation;\n        }\n    #else\n        uniform float ambient;\n        uniform float intensity;\n        uniform float specular;\n        uniform float specularHardness;\n        varying vec3 vPosition;\n        \n        void calculateColor(inout vec4 diffuseColor) {\n            vec3 viewVector = isOrthographic ? vec3(0, 0, 1) : normalize(-vPosition.xyz);\n            float attenuation = abs(dot(viewVector, frontFaceNormal(vNormal)));\n            diffuseColor.rgb = diffuseColor.rgb * (ambient + attenuation * intensity);\n            diffuseColor.rgb += pow(1.0 - attenuation, specularHardness) * specular;\n        }\n    #endif\n\n    #ifdef OUT_NORMAL_EDGE_BUFFER                \n        layout(location = 1) out vec4 gNormal;\n        layout(location = 2) out vec4 gFlagsAndCuts;\n        varying float vId;\n    #endif\n\n    void main() {\n        #include <clipping_planes_fragment>\n        #include <depth_peeling_fragment>\n        \n        vec4 diffuseColor = vec4(diffuse, opacity);\n        #ifdef USE_MAP\n            diffuseColor *= texture2D(map, vUv);\n        #endif\n        #include <color_fragment>\n        if (diffuseColor.a <= 0.0)\n            discard; // better edge lines for transparent textures\n        \n        calculateColor(diffuseColor);\n        gl_FragColor = diffuseColor;\n        #include <tonemapping_fragment>\n        #include <colorspace_fragment>\n        #include <dithering_fragment>\n        \n        #ifdef OUT_NORMAL_EDGE_BUFFER         \n            gNormal = vec4(frontFaceNormal(vNormal), vId);         \n            gFlagsAndCuts = vec4(0.0);\n            #if NUM_CLIPPING_PLANES > 0         \n                gFlagsAndCuts.r = 1.0 - clamp(planeDistance / length(vClipPosition) * 200.0, 0.0, 1.0); // cut edge intensity factor\n            #endif\n            #ifdef RENDER_EDGES\n                #ifdef PRECISE_EDGES\n                    // dont render precise normal based edges on curved geometry\n                    bool isFlatSurface = abs(dot(vNormal, flatNormal)) > 0.9999 && !any(greaterThan(abs(dFdx(vNormal)), vec3(0.001))) && !any(greaterThan(abs(dFdy(vNormal)), vec3(0.001)));\n                    gFlagsAndCuts.g = isFlatSurface ?\n                        1.0 : // render edges using normals (more sensitive to normals angle) and depth\n                        0.5; // render edges using depth only, to avoid artifacts on curved surfaces\n                #else\n                    gFlagsAndCuts.g = 0.75; // render edges using normals and depth    \n                #endif\n            #endif\n        #endif\n    }\n',
        },
        t
      ),
      r = i.isDoubleGeometryPart;
    (delete i.isDoubleGeometryPart,
      delete i.color,
      delete i.map,
      delete i.phong,
      delete i.physical,
      delete i.outputNormalEdgeBuffer,
      delete i.renderEdges,
      delete i.vertexInterpolation,
      delete i.instancing,
      delete i.id,
      delete i.preciseEdges,
      super(i, e),
      (this.isWVMeshMaterial = !0),
      (this.dithering = !t.vertexInterpolation),
      (this.originalSide = i.side),
      (this.isDoubleGeometryPart = r));
  }
  static createSettingsAwareMaterial(t, e, n) {
    (n.phong || (n.phong = t.settings.darkModeMaterials ? ee : te),
      (n.outputNormalEdgeBuffer = t.settings.renderEdges),
      (n.vertexInterpolation = t.settings.vertexInterpolationMaterials),
      (n.clippingPlanes = e.clippingPlanes),
      (n.preciseEdges = n.preciseEdges && !e.isAdrenoGPU));
    const i = new ne(n, e.uniforms);
    return (
      t.subscribe('darkModeMaterials', () => {
        const e = t.settings.darkModeMaterials ? ee : te;
        ((i.uniforms.ambient.value = e.ambient),
          (i.uniforms.intensity.value = e.intensity),
          (i.uniforms.specular.value = e.specular),
          (i.uniforms.specularHardness.value = e.specularHardness));
      }),
      t.subscribe('renderEdges', () => (i.outputNormalEdgeBuffer = t.settings.renderEdges)),
      t.subscribe(
        'vertexInterpolationMaterials',
        () => (i.vertexInterpolation = t.settings.vertexInterpolationMaterials)
      ),
      t.subscribe('environmentMapUrl', () => (i.uniforms.envMap = e.uniforms.envMap)),
      i
    );
  }
}
class ie extends Kt {
  get isPointsMaterial() {
    if (!this.sizeAttenuation && this.offset) {
      const t = this.uniforms.viewSize.value.y;
      this.uniforms.offset.value.copy(this.offset).multiplyScalar(window.devicePixelRatio / t);
    } else this.offset && this._parameters.map.image && this.uniforms.offset.value.copy(this.offset);
    return (
      !!this._globalUniforms.xrEnabled !== this.xrEnabled && (this.xrEnabled = !!this._globalUniforms.xrEnabled),
      this.updateTransparency(),
      !1
    );
  }
  offset;
  sizeAttenuation;
  get size() {
    return this.uniforms.size.value;
  }
  set xrEnabled(t) {
    ((this.defines.XR_ENABLED = t), (this.needsUpdate = !0));
  }
  get xrEnabled() {
    return !!this.defines.XR_ENABLED;
  }
  _parameters;
  constructor(t, e) {
    const n = Object.assign(
        u.clone(h.points.uniforms),
        {
          diffuse: { value: new c(t.color) },
          map: { type: 't', value: t.map },
          offset: { value: new d() },
          size: { value: t.size },
          opacity: { value: t.opacity ?? 1 },
          transparent: { value: t.transparent ?? !1 },
        },
        e
      ),
      i = Object.assign(
        {
          uniforms: n,
          defines: {
            USE_MAP: t.useTexture ?? !0,
            USE_POINTUV: void 0 === t.usePointUv || t.usePointUv,
            USE_SIZEBUFFER: !!t.useSizeBuffer,
            USE_ROTATIONBUFFER: !!t.useRotationBuffer,
            RED_FORMAT: !(!t.map || t.map.format !== p),
            XR_ENABLED: !!e.xrEnabled,
          },
          vertexShader:
            '\n    uniform float size;\n    uniform float pixelRatio;\n    uniform vec2 offset;\n    uniform vec2 viewSize;\n\n    attribute vec3 instancePosition;\n\n    #ifdef USE_COLOR\n        varying vec3 vColor;\n    #endif\n    #ifdef USE_POINTUV\n        attribute vec4 pointUv;\n    #else\n        vec4 pointUv = vec4(0.0, 0.0, 1.0, 1.0);\n    #endif\n    #ifdef USE_SIZEBUFFER\n        attribute vec4 pointSize;\n    #endif\n    #ifdef USE_ROTATIONBUFFER\n        attribute float rotation;\n    #endif\n    \n    varying vec2 vUv;\n\n    #include <common>\n    #include <clipping_planes_pars_vertex>\n\n    vec2 getVertexValue(vec4 pointValue, int index) {\n        if (index == 0)         return vec2(pointValue.z, pointValue.w);\n        else if (index == 1)    return vec2(pointValue.z, pointValue.y);\n        else if (index == 2)    return vec2(pointValue.x, pointValue.y);\n        else                    return vec2(pointValue.x, pointValue.w);\n    }\n    \n    mat4 getLookAtMatrix(vec3 eye, vec3 target, vec3 up) {\n        vec3 zAxis = normalize(eye - target);\n        vec3 xAxis = normalize(cross(up, zAxis));\n        vec3 yAxis = normalize(cross(zAxis, xAxis));\n        \n        return mat4(\n            vec4(xAxis, 0.0),\n            vec4(yAxis, 0.0),\n            vec4(zAxis, 0.0),\n            vec4(0.0, 0.0, 0.0, 1.0)\n        );\n    }\n\n    void main() {\n\n        /*\n         * (-1,1)   2---1  (1,1)\n         *          |  |\n         * (-1,-1)  3---0  (1,-1)\n         */\n        int localIndex = gl_VertexID % 6;\n        if (localIndex == 3) localIndex = 0;\n        if (localIndex == 4) localIndex = 2;\n        if (localIndex == 5) localIndex = 3;\n        \n        #ifdef USE_COLOR\n            vColor = color;\n        #endif\n        \n        #ifdef USE_SIZEBUFFER\n            vec2 vertexOffset = 2.0 * getVertexValue(pointSize, localIndex);\n            vertexOffset = vec2(vertexOffset.x, -vertexOffset.y);\n        #else\n            vec2 vertexOffset = position.xy * size;\n        #endif\n\n        #ifdef USE_ROTATIONBUFFER\n            vec2 rot = vec2(cos(rotation), sin(rotation));\n            mat2 rotationMatrix = mat2(rot.x, -rot.y, rot.y, rot.x);\n            vertexOffset = rotationMatrix * vertexOffset;\n        #endif\n\n        #ifndef XR_ENABLED\n            vec4 mvPosition = modelViewMatrix * vec4(instancePosition, 1.0);\n            vec4 pointPos = projectionMatrix * mvPosition;\n        \n            #ifdef USE_SIZEATTENUATION\n                vertexOffset *= vec2(viewSize.y / viewSize.x, 1.0) * projectionMatrix[1][1];\n            #else\n                vertexOffset *= pixelRatio / viewSize;\n                pointPos /= pointPos.w;\n        \n                // Make screen position pixel perfect\n                vec2 screenPos = 0.5 * (pointPos.xy + 1.0) * viewSize;\n                // Round to the nearest pixel center\n                screenPos = round(screenPos);\n                // Convert back to clip space\n                pointPos.xy = (screenPos / viewSize) * 2.0 - 1.0;\n            #endif\n\n            pointPos.xy += offset * pointPos.w + vertexOffset;\n            gl_Position = pointPos;\n        #else\n            /**\n             * In XR, screen space is perceived differently. It makes more sense to define billboards as positioned and\n             * oriented in world-space, but facing the camera while respecting the up direction (no roll).\n             */\n\n            vec4 instanceWorldPosition = modelMatrix * vec4(instancePosition, 1.0);\n            instanceWorldPosition /= instanceWorldPosition.w;\n    \n            #ifdef USE_SIZEATTENUATION\n                // Vertex offset is already in world space, no need to do anything further.\n            #else\n                float fov = atan(1.0 / projectionMatrix[1][1]) * 2.0;\n                float r = distance(instanceWorldPosition.xyz, cameraPosition);\n                vec2 viewRatio = vertexOffset / viewSize;\n                vec2 worldOffsetSize = fov * r * viewRatio;\n    \n                // Find the world-space billboard size that will yield our desired screen-space size:\n                vertexOffset = 0.5 * worldOffsetSize * pixelRatio * vec2(viewSize.x / viewSize.y, 1.0);\n            #endif\n\n            mat4 lookAtMatrix = getLookAtMatrix(cameraPosition, instanceWorldPosition.xyz, vec3(0.0, 0.0, 1.0));\n            vec4 worldOffset = lookAtMatrix * vec4(vertexOffset.x, vertexOffset.y, 0.0, 1.0);\n            vec4 vertexWorldPos = instanceWorldPosition + vec4(worldOffset.xyz, 0.0);\n            vec4 vertexPos = projectionMatrix * viewMatrix * vertexWorldPos;\n            vertexPos /= vertexPos.w;\n            \n            gl_Position = vertexPos;\n        #endif\n        \n        vUv = getVertexValue(pointUv, localIndex);\n        vUv = vec2(vUv.x, 1.0 - vUv.y); // Correction\n\n        #include <clipping_planes_vertex>\n    }\n',
          fragmentShader:
            '\n    #include <clipping_planes_pars_fragment>\n    #include <depth_peeling_pars_fragment>\n\n    uniform vec3 diffuse;\n    uniform float opacity;\n    uniform sampler2D map;\n\n    #ifdef USE_COLOR\n        varying vec3 vColor;\n    #endif\n    \n    varying vec2 vUv;\n    \n    void main() {\n        #include <clipping_planes_fragment>\n        #include <depth_peeling_fragment>\n\n        vec4 diffuseColor = vec4(diffuse, opacity);\n        #ifdef USE_COLOR\n            diffuseColor.rgb *= vColor;\n        #endif\n        \n        #ifdef USE_MAP\n            vec4 mapTexel = texture2D(map, vUv);\n            #ifdef RED_FORMAT\n                mapTexel = vec4(vec3(1.0), mapTexel.r);\n            #endif\n            diffuseColor *= mapTexel;\n        #endif\n        \n        if (diffuseColor.a <= 0.0)\n            discard; // better selection effect\n\n        gl_FragColor = diffuseColor;\n    }\n',
        },
        t
      );
    (delete i.color,
      delete i.map,
      delete i.size,
      delete i.sizeAttenuation,
      delete i.useTexture,
      delete i.usePointUv,
      delete i.useSizeBuffer,
      delete i.useRotationBuffer,
      delete i.offset,
      delete i.flipY,
      super(i, e),
      (this._parameters = t),
      (this.offset = t.offset),
      (this.sizeAttenuation = t.sizeAttenuation),
      (this.alphaTest = 0.001),
      (this.side = l));
  }
  clone() {
    const t = new ie(this._parameters, this._globalUniforms);
    return ((t.sizeAttenuation = this.sizeAttenuation), t);
  }
}
class re extends st {
  isWeb3DNodeMaterial = !0;
  uniforms = {};
  constructor(t) {
    super(t);
  }
  addUniform(t, e, n) {
    (e instanceof f && (n = 'texture'), (this.uniforms[t] = at(e, n).label(t)));
  }
  getUniformsList() {
    return [...Object.values(this.uniforms)];
  }
}
class se extends re {
  offset;
  useSizeBuffer;
  usePointUv;
  redFormat;
  _parameters;
  _globalUniforms;
  constructor(t, e) {
    const n = Object.assign({}, t);
    (delete n.color,
      delete n.map,
      delete n.size,
      delete n.sizeAttenuation,
      delete n.usePointUv,
      delete n.useSizeBuffer,
      delete n.useRotationBuffer,
      delete n.offset,
      delete n.flipY,
      super(n),
      (this._parameters = t),
      (this._globalUniforms = e),
      (this.offset = t.offset),
      (this.useSizeBuffer = !!t.useSizeBuffer),
      (this.usePointUv = void 0 === t.usePointUv || t.usePointUv),
      (this.redFormat = !(!t.map || t.map.format !== p)),
      (this.alphaTest = 0.001),
      (this.side = l),
      this.addUniform('map', t.map, 'texture'),
      this.addUniform('sizeAttenuation', +t.sizeAttenuation || 0),
      this.addUniform('diffuse', new c(t.color)),
      this.addUniform('size', t.size || 0),
      this.addUniform('opacity', t.opacity ?? 1),
      this.addUniform('viewSize', e.viewSize.value),
      this.addUniform('pixelRatio', e.pixelRatio.value));
    const i = ot(this.getVertexShader(), [...this.getUniformsList(), lt]),
      r = {
        position: ut('position', ht.VECTOR3),
        instancePosition: ut('instancePosition', ht.VECTOR3),
        pointSize: ut('pointSize', ht.VECTOR4),
        pointUv: ut('pointUv', ht.VECTOR4),
        vertexIndex: ct,
        modelViewMatrix: dt,
      };
    this.vertexNode = i(r);
    const s = ot(this.getFragmentShader(), this.getUniformsList());
    ((this.colorNode = s({ vUv: pt(ft(), 'vUv') })), (this.side = l));
  }
  get sizeAttenuation() {
    return 1 === this.uniforms.sizeAttenuation.value;
  }
  set sizeAttenuation(t) {
    this.uniforms.sizeAttenuation.value = +t;
  }
  clone() {
    const t = new se(this._parameters, this._globalUniforms);
    return ((t.sizeAttenuation = this.sizeAttenuation), t);
  }
  getVertexShader() {
    return `\n            fn mainPosition(\n                position: vec3<f32>,\n                instancePosition: vec3<f32>,\n                ${this.useSizeBuffer ? 'pointSize: vec4<f32>,' : ''}\n                ${this.usePointUv ? 'pointUv: vec4<f32>,' : ''}\n                vertexIndex: u32,\n                modelViewMatrix: mat4x4<f32>\n            ) -> vec4<f32> {\n                var U = object;\n                \n                 /*\n                 * (-1,1)   2---1  (1,1)\n                 *          |  |\n                 * (-1,-1)  3---0  (1,-1)\n                 */\n                var localIndex = vertexIndex % 6;\n                if (localIndex == 3) { localIndex = 0; }\n                if (localIndex == 4) { localIndex = 2; }\n                if (localIndex == 5) { localIndex = 3; }\n                \n                var mvPosition: vec4<f32> = modelViewMatrix * vec4(instancePosition, 1);\n                var pointPos: vec4<f32> = render.cameraProjectionMatrix * mvPosition;\n                \n                var vertexOffset: vec2<f32>;\n                ${this.useSizeBuffer ? 'vertexOffset = 2 * getVertexValue(pointSize, localIndex);\n                    vertexOffset.y = -vertexOffset.y;' : 'vertexOffset = position.xy * U.size;'}\n                \n                if (U.sizeAttenuation == 1) {\n                    vertexOffset *= vec2(U.viewSize.y / U.viewSize.x, 1) * render.cameraProjectionMatrix[1][1] / pointPos.w;\n                } else {\n                    vertexOffset *= U.pixelRatio / U.viewSize;\n                }\n                \n                pointPos /= pointPos.w;\n                \n                ${this.usePointUv ? '' : 'var pointUv = vec4<f32>(0, 0, 1, 1);'}\n                varyings.vUv = getVertexValue(pointUv, localIndex);\n                    \n                return pointPos + vec4<f32>(vertexOffset, 0, 0);\n            }\n            \n            fn getVertexValue(pointValue: vec4<f32>, index: u32) -> vec2<f32> {\n                switch index {\n                    case 0: { return vec2(pointValue.z, pointValue.w); }\n                    case 1: { return vec2(pointValue.z, pointValue.y); }\n                    case 2: { return vec2(pointValue.x, pointValue.y); }\n                    default: { return vec2(pointValue.x, pointValue.w); }\n                }\n            }\n        `;
  }
  getFragmentShader() {
    return `\n            fn mainColor(vUv: vec2<f32>) -> vec4<f32> {\n                var U = object;\n                var diffuseColor = vec4<f32>(U.diffuse, U.opacity);\n                var mapTexel = textureSample(map, map_sampler, vUv);\n                ${this.redFormat ? 'mapTexel = vec4<f32>(1, 1, 1, mapTexel.r);' : ''}\n                diffuseColor *= mapTexel;\n                if (diffuseColor.a <= 0) { discard; } // better selection effect\n                return diffuseColor;\n            }\n        `;
  }
}
function ae(t) {
  if (0 === t.x) return t.y > 0 ? Math.PI / 2 : -Math.PI / 2;
  if (0 === t.y) return t.x > 0 ? 0 : Math.PI;
  {
    const e = Math.atan2(Math.abs(t.y), Math.abs(t.x));
    return t.x < 0 ? (t.y < 0 ? e + Math.PI : e + Math.PI / 2) : t.y < 0 ? e + 1.5 * Math.PI : e;
  }
}
const oe = new m(),
  le = new m();
class ue {
  static POLY = 2197175160;
  static MAX_INT32 = 2147483647;
  static MIN_INT32 = -2147483648;
  intPlaceholder = new Int32Array(1);
  floatPlaceholder = new Float32Array(this.intPlaceholder.buffer);
  bytes = new Uint8Array(this.intPlaceholder.buffer);
  crc = -1;
  add(t) {
    switch (typeof t) {
      case 'number':
        (Number.isInteger(t) && t < ue.MAX_INT32 && t > ue.MIN_INT32
          ? (this.intPlaceholder[0] = t)
          : (this.floatPlaceholder[0] = t),
          this.compute());
        break;
      case 'boolean':
        ((this.intPlaceholder[0] = t ? 1 : 0), this.compute());
        break;
      case 'string':
        for (let e = 0; e < t.length; ++e) ((this.intPlaceholder[0] = t.codePointAt(e)), this.compute());
        break;
      case 'object':
        for (const e in t) t.hasOwnProperty(e) && this.add(t[e]);
    }
    return this;
  }
  get() {
    return ~this.crc;
  }
  clear() {
    return ((this.crc = -1), this);
  }
  compute() {
    for (let t = 0; t < 4; ++t) {
      this.crc ^= this.bytes[t];
      for (let t = 0; t < 8; ++t) this.crc = 1 & this.crc ? (this.crc >> 1) ^ ue.POLY : this.crc >> 1;
    }
  }
}
class he extends Kt {
  isLineMaterial = !0;
  get isLineBasicMaterial() {
    return (this.updateTransparency(), !1);
  }
  _parameters;
  constructor(t, e) {
    (super(
      {
        uniforms: u.merge([
          y.common,
          {
            diffuse: { value: new c(t.color) },
            opacity: { value: t.opacity ?? 1 },
            transparent: { value: t.transparent ?? !1 },
            linewidth: { value: 1 },
            resolution: { value: new d(1, 1) },
            dashes: { value: void 0 },
            totalDashLength: { value: void 0 },
          },
        ]),
        defines: {
          OUT_NORMAL_EDGE_BUFFER: !!t.outputNormalEdgeBuffer,
          NUM_DASHES: 0,
          DASH_WORLD_UNITS: !0,
          WIDTH_WORLD_UNITS: !1,
        },
        transparent: t.transparent ?? !1,
        vertexShader:
          "\n\t\t#include <common>\n\t\t#include <color_pars_vertex>\n\t\t#include <clipping_planes_pars_vertex>\n\t\tuniform float linewidth;\n\t\tuniform vec2 resolution;\n\t\tattribute vec3 instanceStart;\n\t\tattribute vec3 instanceEnd;\n        #ifdef USE_COLOR\n\t\t    attribute vec3 instanceColorStart;\n\t\t    attribute vec3 instanceColorEnd;\n        #endif\n        #ifdef VISIBILITY_ATTRIBUTE\n            attribute float visibilityMask;\n        #endif\n\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\tvarying vec4 worldPos;\n\t\t\tvarying vec3 worldStart;\n\t\t\tvarying vec3 worldEnd;\n            #if NUM_DASHES > 1\n\t\t\t\tvarying vec2 vUv;\n                attribute float instanceDistanceStart;\n                attribute float instanceDistanceEnd;\n                varying float vLineDistance;\n\t\t\t#endif\n\t\t#else\n            varying vec2 vUv;\n            #if NUM_DASHES > 1\n                #ifndef DASH_WORLD_UNITS\n                    out vec4 segStartPos;\n                    out vec4 vertexPos;\n                #else\n                    attribute float instanceDistanceStart;\n                    attribute float instanceDistanceEnd;\n                    varying float vLineDistance;\n                #endif\n            #endif\n\t\t#endif\n\t\tvoid trimSegment( const in vec4 start, inout vec4 end ) {\n\t\t\t// trim end segment so it terminates between the camera plane and the near plane\n\t\t\t// conservative estimate of the near plane\n\t\t\tfloat a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column\n\t\t\tfloat b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column\n\t\t\tfloat nearEstimate = - 0.5 * b / a;\n\t\t\tfloat alpha = ( nearEstimate - start.z ) / ( end.z - start.z );\n\t\t\tend.xyz = mix( start.xyz, end.xyz, alpha );\n\t\t}\n\t\tvoid main() {\n            #ifdef VISIBILITY_ATTRIBUTE\n                if (visibilityMask == 0.0) {\n                    gl_Position = vec4(0,0,1,1); // Cull segment\n                    return;\n                }\n            #endif\n            #ifdef USE_COLOR\n\t\t\t\tvColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;\n\t\t\t#endif\n            #if NUM_DASHES > 1\n                vUv = uv;\n                #ifdef WIDTH_WORLD_UNITS \n\t\t\t\t    vLineDistance = ( position.y < 0.5 ) ? instanceDistanceStart : instanceDistanceEnd;\n                #else\n                     #ifdef DASH_WORLD_UNITS\n                         vLineDistance = ( position.y < 0.5 ) ? instanceDistanceStart : instanceDistanceEnd;\n                     #endif\n                #endif\n            #endif\n\t\t\tfloat aspect = resolution.x / resolution.y;\n\t\t\t// camera space\n\t\t\tvec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );\n\t\t\tvec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );\n\t\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\t\tworldStart = start.xyz;\n\t\t\t\tworldEnd = end.xyz;\n\t\t\t#else\n\t\t\t\tvUv = uv;\n\t\t\t#endif\n\t\t\t// special case for perspective projection, and segments that terminate either in, or behind, the camera plane\n\t\t\t// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space\n\t\t\t// but we need to perform ndc-space calculations in the shader, so we must address this issue directly\n\t\t\t// perhaps there is a more elegant solution -- WestLangley\n\t\t\tbool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column\n\t\t\tif ( perspective ) {\n\t\t\t\tif ( start.z < 0.0 && end.z >= 0.0 ) {\n\t\t\t\t\ttrimSegment( start, end );\n\t\t\t\t} else if ( end.z < 0.0 && start.z >= 0.0 ) {\n\t\t\t\t\ttrimSegment( end, start );\n\t\t\t\t}\n\t\t\t}\n\t\t\t// clip space\n\t\t\tvec4 clipStart = projectionMatrix * start;\n\t\t\tvec4 clipEnd = projectionMatrix * end;\n\n            #if !defined(DASH_WORLD_UNITS) && !defined(WIDTH_WORLD_UNITS)\n               clipStart = projectionMatrix * end;\n               clipEnd = projectionMatrix * start;\n            #endif\n\t\t\t// ndc space\n\t\t\tvec3 ndcStart = clipStart.xyz / clipStart.w;\n\t\t\tvec3 ndcEnd = clipEnd.xyz / clipEnd.w;\n\t\t\t// direction\n\t\t\tvec2 dir = ndcEnd.xy - ndcStart.xy;\n\t\t\t// account for clip-space aspect ratio\n\t\t\tdir.x *= aspect;\n\t\t\tdir = normalize( dir );\n\t\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\t\t// get the offset direction as perpendicular to the view vector\n\t\t\t\tvec3 worldDir = normalize( end.xyz - start.xyz );\n\t\t\t\tvec3 offset;\n\t\t\t\tif ( position.y < 0.5 ) {\n\t\t\t\t\toffset = normalize( cross( start.xyz, worldDir ) );\n\t\t\t\t} else {\n\t\t\t\t\toffset = normalize( cross( end.xyz, worldDir ) );\n\t\t\t\t}\n\t\t\t\t// sign flip\n\t\t\t\tif ( position.x < 0.0 ) offset *= - 1.0;\n\t\t\t\tfloat forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );\n\t\t\t\t// don't extend the line if we're rendering dashes because we\n\t\t\t\t// won't be rendering the endcaps\n\t\t\t\t#if NUM_DASHES < 2\n\t\t\t\t\t// extend the line bounds to encompass  endcaps\n\t\t\t\t\tstart.xyz += - worldDir * linewidth * 0.5;\n\t\t\t\t\tend.xyz += worldDir * linewidth * 0.5;\n\t\t\t\t\t// shift the position of the quad so it hugs the forward edge of the line\n\t\t\t\t\toffset.xy -= dir * forwardOffset;\n\t\t\t\t\toffset.z += 0.5;\n\t\t\t\t#endif\n\t\t\t\t// endcaps\n\t\t\t\tif ( position.y > 1.0 || position.y < 0.0 ) {\n\t\t\t\t\toffset.xy += dir * 2.0 * forwardOffset;\n\t\t\t\t}\n\t\t\t\t// adjust for linewidth\n\t\t\t\toffset *= linewidth * 0.5;\n\t\t\t\t// set the world position\n\t\t\t\tworldPos = ( position.y < 0.5 ) ? start : end;\n\t\t\t\tworldPos.xyz += offset;\n\t\t\t\t// project the worldpos\n\t\t\t\tvec4 clip = projectionMatrix * worldPos;\n\t\t\t\t// shift the depth of the projected points so the line\n\t\t\t\t// segements overlap neatly\n\t\t\t\tvec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;\n\t\t\t\tclip.z = clipPose.z * clip.w;\n\t\t\t#else\n\t\t\t\tvec2 offset = vec2( dir.y, - dir.x );\n\t\t\t\t// undo aspect ratio adjustment\n\t\t\t\tdir.x /= aspect;\n\t\t\t\toffset.x /= aspect;\n\t\t\t\t// sign flip\n\t\t\t\tif ( position.x < 0.0 ) offset *= - 1.0;\n\t\t\t\t// endcaps\n\t\t\t\tif ( position.y < 0.0 ) {\n\t\t\t\t\toffset.xy += - dir;\n\t\t\t\t} else if ( position.y > 1.0 ) {\n\t\t\t\t\toffset.xy += dir;\n\t\t\t\t}\n\t\t\t\t// adjust for linewidth\n\t\t\t\toffset *= linewidth;\n\t\t\t\t// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...\n\t\t\t\toffset /= resolution.y;\n\t\t\t\t// select end\n\t\t\t\tvec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;\n\t\t\t\t// back to clip space\n\t\t\t\toffset *= clip.w;\n\t\t\t\tclip.xy += offset.xy;\n\n                #ifndef DASH_WORLD_UNITS\n                    vec4 clip_screen_units = ( position.y < 0.5 ) ? clipStart : clipEnd;\n                    offset /= 3.0;\n                    clip_screen_units.xy += offset.xy;\n                #endif\n                #if NUM_DASHES > 1 && !defined(DASH_WORLD_UNITS)\n                    segStartPos = clipEnd;\n                    vertexPos = clip_screen_units;\n                #endif\n\t\t\t#endif\n\t\t\tgl_Position = clip;\n\t\t\tvec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation\n\t\t\t#include <clipping_planes_vertex>\n\t\t}\n",
        fragmentShader:
          '\n\t\tuniform vec3 diffuse;\n\t\tuniform float opacity;\n\t\tuniform float linewidth;\n        uniform vec2 resolution;\n        varying float vLineDistance;\n\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\tvarying vec4 worldPos;\n\t\t\tvarying vec3 worldStart;\n\t\t\tvarying vec3 worldEnd;\n            #if NUM_DASHES > 1\n\t\t\t\tvarying vec2 vUv;\n\t\t\t#endif\n\t\t#else\n\t\t\tvarying vec2 vUv;\n            #if NUM_DASHES > 1 && !defined(DASH_WORLD_UNITS)\n                in vec4 segStartPos;\n                in vec4 vertexPos;\n            #endif\n\t\t#endif\n\t\t#include <common>\n\t\t#include <color_pars_fragment>\n\t\t#include <clipping_planes_pars_fragment>\n        \n\t\tvec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {\n\t\t\tfloat mua;\n\t\t\tfloat mub;\n\t\t\tvec3 p13 = p1 - p3;\n\t\t\tvec3 p43 = p4 - p3;\n\t\t\tvec3 p21 = p2 - p1;\n\t\t\tfloat d1343 = dot( p13, p43 );\n\t\t\tfloat d4321 = dot( p43, p21 );\n\t\t\tfloat d1321 = dot( p13, p21 );\n\t\t\tfloat d4343 = dot( p43, p43 );\n\t\t\tfloat d2121 = dot( p21, p21 );\n\t\t\tfloat denom = d2121 * d4343 - d4321 * d4321;\n\t\t\tfloat numer = d1343 * d4321 - d1321 * d4343;\n\t\t\tmua = numer / denom;\n\t\t\tmua = clamp( mua, 0.0, 1.0 );\n\t\t\tmub = ( d1343 + d4321 * ( mua ) ) / d4343;\n\t\t\tmub = clamp( mub, 0.0, 1.0 );\n\t\t\treturn vec2( mua, mub );\n\t\t}\n\n        #if NUM_DASHES > 1\n            uniform float dashes[NUM_DASHES];\n            uniform float totalDashLength;\n            \n            void discardPixelsOfDashedLines(float distance) {\n                float modDash = mod(distance, totalDashLength);\n                float gapEnd = 0.0;\n                for (int j = 0; j < NUM_DASHES; j++) {\n                    float gapStart = gapEnd;\n                    gapEnd += dashes[j];\n                    if (j % 2 == 1 && modDash > gapStart && modDash < gapEnd)\n                        discard;\n                }\n            }\n        #endif\n\t\t\n\t\t#ifdef OUT_NORMAL_EDGE_BUFFER       \n\t\t    layout(location = 1) out vec4 gNormal;\n            layout(location = 2) out vec4 gFlagsAndCuts;\n        #endif\n\t\t\n\t\tvoid main() {\n\t\t\t#include <clipping_planes_fragment>\n\t\t\t#if NUM_DASHES > 1\n\t\t\t\tif ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps\n            #endif\n\t\t\tfloat alpha = opacity;\n\t\t\t#ifdef WIDTH_WORLD_UNITS\n\t\t\t\t// Find the closest points on the view ray and the line segment\n\t\t\t\tvec3 rayEnd = normalize( worldPos.xyz ) * 1e5;\n\t\t\t\tvec3 lineDir = worldEnd - worldStart;\n\t\t\t\tvec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );\n\t\t\t\tvec3 p1 = worldStart + lineDir * params.x;\n\t\t\t\tvec3 p2 = rayEnd * params.y;\n\t\t\t\tvec3 delta = p1 - p2;\n\t\t\t\tfloat len = length( delta );\n\t\t\t\tfloat norm = len / linewidth;\n\n                #if NUM_DASHES > 1\n                    discardPixelsOfDashedLines( vLineDistance );\n                #else\n\t\t\t\t\t#ifdef USE_ALPHA_TO_COVERAGE\n\t\t\t\t\t\tfloat dnorm = fwidth( norm );\n\t\t\t\t\t\talpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );\n\t\t\t\t\t#else\n\t\t\t\t\t\tif ( norm > 0.5 ) {\n\t\t\t\t\t\t\tdiscard;\n\t\t\t\t\t\t}\n\t\t\t\t\t#endif\n\t\t\t\t#endif\n\t\t\t#else\n                #if NUM_DASHES > 1\n                    #ifndef DASH_WORLD_UNITS\n                        vec2  dir  = (vertexPos.xy / vertexPos.w - segStartPos.xy / segStartPos.w) * resolution * 0.5;\n                        float dist = length(dir);\n                        discardPixelsOfDashedLines(dist);\n                    #else\n                        discardPixelsOfDashedLines(vLineDistance);\n                    #endif            \n                #endif\n\t\t\t\t#ifdef USE_ALPHA_TO_COVERAGE\n\t\t\t\t\t// artifacts appear on some hardware if a derivative is taken within a conditional\n\t\t\t\t\tfloat a = vUv.x;\n\t\t\t\t\tfloat b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;\n\t\t\t\t\tfloat len2 = a * a + b * b;\n\t\t\t\t\tfloat dlen = fwidth( len2 );\n\t\t\t\t\tif ( abs( vUv.y ) > 1.0 ) {\n\t\t\t\t\t\talpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );\n\t\t\t\t\t}\n\t\t\t\t#else\n\t\t\t\t\tif ( abs( vUv.y ) > 1.0 ) {\n\t\t\t\t\t\tfloat a = vUv.x;\n\t\t\t\t\t\tfloat b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;\n\t\t\t\t\t\tfloat len2 = a * a + b * b;\n\t\t\t\t\t\tif ( len2 > 1.0 ) discard;\n\t\t\t\t\t}\n\t\t\t\t#endif\n\t\t\t#endif\n\t\t\tvec4 diffuseColor = vec4( diffuse, alpha );\n\t\t\t#include <color_fragment>\n\t\t\tgl_FragColor = vec4( diffuseColor.rgb, alpha );\n\t\t\t#include <tonemapping_fragment>\n\t\t\t#include <colorspace_fragment>\n            \n            #ifdef OUT_NORMAL_EDGE_BUFFER   \n                gNormal = vec4(0.0);      \n                gFlagsAndCuts = vec4(0.0);\n\t\t\t    #if NUM_CLIPPING_PLANES > 0\n                    gFlagsAndCuts.r = 1.0 - clamp(planeDistance / length(vClipPosition) * 200.0, 0.0, 1.0); \n                #endif\n            #endif\n\t\t}\n',
      },
      e
    ),
      (this._parameters = t));
    const n = Object.assign({}, t);
    (delete n.color, delete n.transparent, this.setValues(n));
  }
  get hasVisibilityAttribute() {
    return !!this.defines.VISIBILITY_ATTRIBUTE;
  }
  set hasVisibilityAttribute(t) {
    this.hasVisibilityAttribute !== t && ((this.defines.VISIBILITY_ATTRIBUTE = t), (this.needsUpdate = !0));
  }
  set outputNormalEdgeBuffer(t) {
    ((this.defines.OUT_NORMAL_EDGE_BUFFER = t), (this.needsUpdate = !0));
  }
  get outputNormalEdgeBuffer() {
    return !!this.defines.OUT_NORMAL_EDGE_BUFFER;
  }
  get widthWorldUnits() {
    return !!this.defines.WIDTH_WORLD_UNITS;
  }
  set widthWorldUnits(t) {
    ((this.defines.WIDTH_WORLD_UNITS = t), (this.needsUpdate = !0));
  }
  get dashWorldUnits() {
    return !!this.defines.DASH_WORLD_UNITS;
  }
  set dashWorldUnits(t) {
    ((this.defines.DASH_WORLD_UNITS = t), (this.needsUpdate = !0));
  }
  get linewidth() {
    return this.uniforms.linewidth.value;
  }
  set linewidth(t) {
    this.uniforms && this.uniforms.linewidth && (this.uniforms.linewidth.value = t);
  }
  get dashed() {
    return this.dashes && this.dashes.length > 1;
  }
  get dashes() {
    return this.uniforms.dashes.value;
  }
  set dashes(t) {
    ((this.uniforms.dashes.value = t),
      t && t.length ? (this.defines.NUM_DASHES = t.length) : (this.defines.NUM_DASHES = 1),
      (this.uniforms.totalDashLength.value = t.reduce((t, e) => t + e, 0)),
      (this.needsUpdate = !0));
  }
  get opacity() {
    return this.uniforms.opacity.value;
  }
  set opacity(t) {
    this.uniforms && (this.uniforms.opacity.value = t);
  }
  get resolution() {
    return this.uniforms.resolution.value;
  }
  set resolution(t) {
    this.uniforms.resolution.value.copy(t);
  }
  get alphaToCoverage() {
    return Boolean('USE_ALPHA_TO_COVERAGE' in this.defines);
  }
  set alphaToCoverage(t) {
    this.defines &&
      (Boolean(t) !== Boolean('USE_ALPHA_TO_COVERAGE' in this.defines) && (this.needsUpdate = !0),
      !0 === t ? (this.defines.USE_ALPHA_TO_COVERAGE = '') : delete this.defines.USE_ALPHA_TO_COVERAGE);
  }
  clone() {
    return new he(this._parameters, this._globalUniforms);
  }
}
class ce {
  _settingsDispatcher;
  _renderingManager;
  camera;
  materialByHash = new Map();
  hashesByModelId = new Map();
  modelClipping = new Map();
  textures = new Map();
  _intersectingClipPlanes = !1;
  _loadingImagesCount = 0;
  lastTextTextureId = -1;
  checksum = new ue();
  canvasContext2D;
  clipPlaneCutsEnabled = !1;
  forceDoubleSideEnabled = !1;
  hoverMaterial;
  constructor(t, e, n) {
    ((this._settingsDispatcher = t), (this._renderingManager = e), (this.camera = n));
    const i = document.createElement('canvas');
    ((i.width = 3),
      (i.height = 3),
      (this.canvasContext2D = i.getContext('2d', { willReadFrequently: !0 })),
      (this.hoverMaterial = new v({
        color: t.settings.hoverColor,
        transparent: !0,
        opacity: 0.1,
        depthWrite: !1,
        side: l,
      })),
      (this.hoverMaterial.clippingPlanes = this._renderingManager.clippingPlanes),
      t.subscribe('forceDoubleSideMaterials', (t) => {
        ((this.forceDoubleSideEnabled = t), this.updateForceDoubleSide());
      }));
  }
  forEachMaterial(t) {
    for (const e of this.materialByHash.values()) {
      const n = e;
      n.isWVMaterial && t(n);
    }
  }
  forEachMeshMaterial(t) {
    for (const e of this.materialByHash.values()) {
      const n = e;
      n.isWVMeshMaterial && t(n);
    }
  }
  get intersectingClipPlanes() {
    return this._intersectingClipPlanes;
  }
  set intersectingClipPlanes(t) {
    ((this._intersectingClipPlanes = t), this.forEachMaterial((e) => e.setIntersection(t)));
  }
  enableClipPlaneCuts() {
    ((this.clipPlaneCutsEnabled = !0), this.updateForceDoubleSide());
  }
  disableClipPlaneCuts() {
    ((this.clipPlaneCutsEnabled = !1), this.updateForceDoubleSide());
  }
  updateForceDoubleSide() {
    (this.clipPlaneCutsEnabled || this.forceDoubleSideEnabled
      ? this.forEachMeshMaterial((t) => t.enableForceDoubleSide())
      : this.forEachMeshMaterial((t) => t.disableForceDoubleSide()),
      this._renderingManager.redraw());
  }
  setMaterialClipping(t, e) {
    this.modelClipping.set(t, e);
    const n = this.hashesByModelId.get(t);
    n && n.forEach((t) => (this.materialByHash.get(t).clippingPlanes = e ? this._renderingManager.clippingPlanes : []));
  }
  _toMaterialParameters(t) {
    const e = t.opacity ?? 1;
    return {
      opacity: e,
      transparent: t.transparent || e < 1,
      clippingPlanes: this._renderingManager.clippingPlanes,
      clipIntersection: this.intersectingClipPlanes,
    };
  }
  _toMeshMaterialParameters(e, n, i) {
    const r = this._toMaterialParameters(e),
      s = {
        color: e.color,
        map: n,
        side: e.side === t.Double ? l : x,
        isDoubleGeometryPart: e.side === t.BackFace || e.side === t.FrontFace,
        instancing: i,
        preciseEdges: !0,
        physical: { metalness: e.metalness, roughness: e.roughness },
      };
    return Object.assign(s, r);
  }
  createMeshMaterial(t) {
    const e = this._toMeshMaterialParameters(t.metaMaterial, t.map, t.instancing),
      n = ne.createSettingsAwareMaterial(this._settingsDispatcher, this._renderingManager, e);
    return ((this.clipPlaneCutsEnabled || this.forceDoubleSideEnabled) && n.enableForceDoubleSide(), n);
  }
  createLineMaterial(t, n) {
    const { metaMaterial: i } = t,
      r = Object.assign(
        { color: this.getLineColor(i, n), linewidth: i.lineWidth ?? 2, outputNormalEdgeBuffer: 1 === n.lodLevel },
        this._toMaterialParameters(i)
      ),
      s = new he(r, this._renderingManager.uniforms);
    return (i.lineStyle !== e.Normal && void 0 !== i.lineStyle && (s.dashes = [1, 0.5]), s);
  }
  getLineColor(t, e) {
    const n = new c(t.color);
    if (1 === e.lodLevel) {
      if (void 0 !== t.textureId) {
        const i = this.textures.get(e.modelId).get(t.textureId).averageColor;
        n.multiply(new c().set(i.x, i.y, i.z));
      }
      n.multiplyScalar(
        this._settingsDispatcher.settings.darkModeMaterials
          ? this._settingsDispatcher.settings.renderEdges
            ? 0.6
            : 0.75
          : this._settingsDispatcher.settings.renderEdges
            ? 0.75
            : 0.85
      );
    }
    return n;
  }
  createPointMaterial(t) {
    const { metaMaterial: e, map: n, isAttenuated: i = !1, transparent: r } = t,
      s = Object.assign({ color: e.color, map: n, useSizeBuffer: !0 }, this._toMaterialParameters(e));
    void 0 !== r && (s.transparent = r);
    const a = new ie(s, this._renderingManager.uniforms);
    return ((a.sizeAttenuation = i), a);
  }
  isLoadingImages() {
    return this._loadingImagesCount > 0;
  }
  getMaterial(t, e) {
    return (
      this.checksum
        .clear()
        .add(t.modelId)
        .add(t.objectType)
        .add(e)
        .add(t.textureId)
        .add(t.lodLevel)
        .add(void 0 !== t.templateId),
      this.queryCache(this.checksum.get(), e, t)
    );
  }
  queryCache(t, e, n) {
    const i = n.modelId;
    if (this.materialByHash.has(t)) return this.materialByHash.get(t);
    const r = this.generateMaterial(e, n);
    return (
      this.modelClipping.has(n.modelId) && !this.modelClipping.get(n.modelId) && (r.clippingPlanes = []),
      this.materialByHash.set(t, r),
      this.hashesByModelId.has(i) || this.hashesByModelId.set(i, new Set()),
      this.hashesByModelId.get(i).add(t),
      r
    );
  }
  generateMaterial(t, e) {
    const n = { metaMaterial: t };
    let i = t.textureId;
    return (
      void 0 !== e.textureId && ((i = e.textureId), (n.transparent = !0)),
      void 0 !== i && (n.map = this.textures.get(e.modelId).get(i).texture),
      (n.isAttenuated = 3 === e.objectType),
      (n.instancing = void 0 !== e.templateId),
      0 === e.objectType
        ? this.createMeshMaterial(n)
        : 1 === e.objectType
          ? this.createLineMaterial(n, e)
          : this.createPointMaterial(n)
    );
  }
  addModelTexture(t, e, n, i) {
    let r = this.textures.get(t);
    (r || ((r = new Map()), this.textures.set(t, r)), r.set(e, { texture: n, averageColor: i }));
  }
  async addTexture(t, e, n) {
    const i = this.createEmptyTexture();
    this._loadingImagesCount++;
    const r = await ((s = new Blob([n])), createImageBitmap(s, { imageOrientation: 'flipY' }));
    var s;
    ((i.image = r), (i.needsUpdate = !0), this._renderingManager.redraw(), this._loadingImagesCount--);
    const a = this.getAverageColor(r);
    return (this.addModelTexture(t, e, i, a), a.w < 1);
  }
  createEmptyTexture() {
    const t = new f();
    return (
      (t.wrapS = b),
      (t.wrapT = b),
      (t.generateMipmaps = !0),
      (t.anisotropy = 6),
      (t.magFilter = w),
      (t.minFilter = _),
      (t.onUpdate = wt),
      t
    );
  }
  getAverageColor(t) {
    (this.canvasContext2D.clearRect(0, 0, 3, 3), this.canvasContext2D.drawImage(t, 0, 0, 3, 3));
    const e = this.canvasContext2D.getImageData(0, 0, 3, 3).data,
      n = new M();
    for (let t = 0; t < e.length; t += 4) ((n.x += e[t]), (n.y += e[t + 1]), (n.z += e[t + 2]), (n.w += e[t + 3]));
    return (n.multiplyScalar(4 / e.length / 255), n);
  }
  addTextTexture(t, e) {
    const n = this.lastTextTextureId--;
    return (this.addModelTexture(t, n, e, new M(1, 1, 1, 1)), n);
  }
  toMaterialArray(t) {
    return [t, this.hoverMaterial];
  }
  disposeModel(t) {
    const e = this.hashesByModelId.get(t);
    if (e) {
      for (const t of e) (this.materialByHash.get(t).dispose(), this.materialByHash.delete(t));
      this.hashesByModelId.delete(t);
    }
    const n = this.textures.get(t);
    if (n) {
      for (const t of n.values()) t.texture.dispose();
      this.textures.delete(t);
    }
  }
}
const de = /#([^\s]*)(\s*)/gm;
class pe {
  elseIsValid = !0;
  branches = [];
  constructor(t) {
    this.pushBranch('if', t);
  }
  pushBranch(t, e) {
    if (!this.elseIsValid) throw new Error(`#${t} not preceeded by an #if or #elif`);
    ((this.elseIsValid = 'if' === t || 'elif' === t), this.branches.push({ expression: !!e, string: '' }));
  }
  appendStringToCurrentBranch(...t) {
    for (const e of t) this.branches[this.branches.length - 1].string += e;
  }
  resolve() {
    for (const t of this.branches) if (t.expression) return t.string;
    return '';
  }
}
function fe(t, ...e) {
  const n = [];
  let i = new pe(!0);
  i.elseIsValid = !1;
  const r = (t, e) => {
    if (t.index + t[0].length != e.length)
      throw new Error(`#${t[1]} must be immediately followed by a template expression (ie: \${value})`);
  };
  for (let s = 0; s < t.length; ++s) {
    const a = t[s],
      o = a.matchAll(de);
    let l = 0,
      u = !1;
    for (const t of o) {
      switch ((i.appendStringToCurrentBranch(a.substring(l, t.index)), t[1])) {
        case 'if':
          (r(t, a), (u = !0), n.push(i), (i = new pe(e[s])));
          break;
        case 'elif':
          (r(t, a), (u = !0), i.pushBranch(t[1], e[s]));
          break;
        case 'else':
          (i.pushBranch(t[1], !0), i.appendStringToCurrentBranch(t[2]));
          break;
        case 'endif':
          if (!n.length) throw new Error(`#${t[1]} not preceeded by an #if`);
          const o = i.resolve();
          ((i = n.pop()), i.appendStringToCurrentBranch(o, t[2]));
          break;
        default:
          i.appendStringToCurrentBranch(t[0]);
      }
      l = t.index + t[0].length;
    }
    (l != a.length && i.appendStringToCurrentBranch(a.substring(l, a.length)),
      !u && e.length > s && i.appendStringToCurrentBranch(e[s]));
  }
  if (n.length) throw new Error('Mismatched #if/#endif count');
  return i.resolve();
}
const me = new c();
class ge extends re {
  parameters;
  isWeb3DMeshNodeMaterial = !0;
  set renderEdges(t) {
    ((this.parameters.renderEdges = t), this.createNodes());
  }
  get renderEdges() {
    return this.parameters.renderEdges;
  }
  set preciseEdges(t) {
    ((this.parameters.preciseEdges = t), this.createNodes());
  }
  get preciseEdges() {
    return this.parameters.preciseEdges;
  }
  constructor(t, e) {
    const n = Object.assign({}, t);
    (delete n.isDoubleGeometryPart,
      delete n.color,
      delete n.map,
      delete n.phong,
      delete n.physical,
      delete n.outputNormalEdgeBuffer,
      delete n.renderEdges,
      delete n.vertexInterpolation,
      delete n.instancing,
      delete n.id,
      delete n.preciseEdges,
      super(n),
      (this.parameters = t),
      (this.side = t.side),
      (this.transparent = t.transparent),
      (this.parameters.renderEdges = this.parameters.renderEdges ?? !0),
      (this.parameters.preciseEdges = this.parameters.preciseEdges ?? !1),
      this.addUniform('opacity', t.opacity ?? 1),
      this.addUniform('color', mt(me.copy(t.color).getHex())),
      this.addUniform('ambient', t.phong.ambient),
      this.addUniform('intensity', t.phong.intensity),
      this.addUniform('specular', t.phong.specular),
      this.addUniform('specularHardness', t.phong.specularHardness),
      this.addUniform('uId', t.id || 0),
      this.parameters.map && this.addUniform('texture', this.parameters.map),
      this.createNodes());
  }
  createNodes() {
    let t = '',
      e = 'vec4<f32>(1.0)';
    this.parameters.map &&
      ((t = 'uv: vec2<f32>'), (e = 'textureSample(texture, texture_sampler, vec2(uv.x, 1 - uv.y))'));
    const n = ot(
        `\n            fn mainColor(vPosition: vec4<f32>, vNormal: vec3<f32>, ${t}) -> vec4<f32> {\n                var U = object;\n                var texel: vec4<f32> = ${e};\n                var diffuse: vec4<f32> = vec4(U.color, U.opacity) * texel; // TODO: Opacity\n                var color: vec4<f32> = calculateColor(diffuse, vPosition, vNormal);\n                var dithered: vec3<f32> = dithering(color.rgb, vPosition.xy);                \n                return vec4<f32>(dithered, color.a);\n            }\n\n            fn calculateColor(diffuse: vec4<f32>, vPosition: vec4<f32>, vNormal: vec3<f32>) -> vec4<f32> {\n                var U = object;\n\n                // Clamp color to avoid loosing details in absolute black and white color values\n                var clampedColor: vec3<f32> = clamp(diffuse.rgb, vec3<f32>(0.1), vec3<f32>(0.9));\n\n                var viewVector: vec3<f32> = normalize(-vPosition.xyz);\n                var attenuation: f32 = abs(dot(viewVector, normalize(-vNormal)));\n                var color: vec3<f32> = clampedColor * (U.ambient + attenuation * U.intensity) + pow(1.0 - attenuation, U.specularHardness) * U.specular;\n                return vec4<f32>(color, diffuse.a);\n            }\n            \n            \n    const PI: f32 = 3.141592653589793;\n            \n    fn mod_f(x: f32, y: f32) -> f32 {\n        return x - y * floor(x / y);\n    }\n    \n    fn rand(uv: vec2<f32>) -> f32 {\n        const a: f32 = 12.9898;\n        const b: f32 = 78.233;\n        const c: f32 = 43758.5453;\n        let dt: f32 = dot(uv, vec2<f32>(a, b));\n        let sn: f32 = mod_f(dt, PI);\n        return fract(sin(sn) * c);\n    }\n    \n    fn dithering(color: vec3<f32>, uv: vec2<f32>) -> vec3<f32> {\n        let grid_position: f32 = rand(uv);\n        const base_shift: vec3<f32> = vec3<f32>(0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0);\n        let dither_shift_RGB: vec3<f32> = mix(2.0 * base_shift, -2.0 * base_shift, vec3<f32>(grid_position));\n        return color + dither_shift_RGB;\n    }\n\n        `,
        this.getUniformsList()
      ),
      i = { vPosition: gt, vNormal: yt, uv: vt() },
      r = ot(fe`
            fn getNormals(vId: f32, vNormal: vec3<f32>) -> vec4<f32> {
                var U = object;
                return vec4(vNormal, vId + U.uId);
            }
        `),
      s = ot(fe`
            fn getFlagsAndCuts(vNormal: vec3<f32>, flatNormal: vec3<f32>) -> vec2<f32> {
                // TODO: clipping planes
                var gFlagsAndCuts: vec2<f32> = vec2(0.0, 0.0);               
                #if ${this.parameters.renderEdges} 
                    #if ${this.parameters.preciseEdges}
                        // dont render precise normal based edges on curved geometry                                             
                        var isFlatSurface: bool = abs(dot(vNormal, flatNormal)) > 0.9999 && !any(abs(dpdx(vNormal)) > vec3<f32>(0.001)) && !any(abs(dpdy(vNormal)) > vec3<f32>(0.001));
                        gFlagsAndCuts.g = select(
                            0.5, // render edges using depth only, to avoid artifacts on curved surfaces
                            1.0, // render edges using normals (more sensitive to normals angle) and depth
                            isFlatSurface);
                    #else
                        gFlagsAndCuts.g = 0.75; // render edges using normals and depth    
                    #endif
                #endif
                return gFlagsAndCuts;
            }
        `);
    ((this.outputNode = xt(
      n(i),
      r({ vId: ut('id', 'float'), vNormal: yt }),
      s({ vId: ut('id', 'float'), vNormal: yt, flatNormal: bt })
    )),
      (this.needsUpdate = !0));
  }
  static createSettingsAwareMaterial(t, e, n) {
    (n.phong || (n.phong = t.settings.darkModeMaterials ? ee : te),
      (n.outputNormalEdgeBuffer = t.settings.renderEdges),
      (n.vertexInterpolation = t.settings.vertexInterpolationMaterials),
      (n.clippingPlanes = e.clippingPlanes),
      (n.preciseEdges = n.preciseEdges && !e.isAdrenoGPU));
    const i = new ge(n, e.uniforms);
    return (
      t.subscribe('darkModeMaterials', () => {
        const e = t.settings.darkModeMaterials ? ee : te;
        ((i.uniforms.ambient.value = e.ambient),
          (i.uniforms.intensity.value = e.intensity),
          (i.uniforms.specular.value = e.specular),
          (i.uniforms.specularHardness.value = e.specularHardness));
      }),
      i
    );
  }
}
class ye extends ce {
  createMeshMaterial(t) {
    const e = this._toMeshMaterialParameters(t.metaMaterial, t.map, t.instancing);
    return ge.createSettingsAwareMaterial(this._settingsDispatcher, this._renderingManager, e);
  }
  createLineMaterial(t, e) {
    const n = t.metaMaterial,
      i = Object.assign(
        { color: this.getLineColor(n, e), linewidth: (n.lineWidth ?? 2) * devicePixelRatio },
        this._toMaterialParameters(n)
      );
    return new Wt(i);
  }
  createPointMaterial(t) {
    const { metaMaterial: e, map: n, isAttenuated: i = !1, transparent: r } = t,
      s = Object.assign({ color: e.color, map: n, useSizeBuffer: !0 }, this._toMaterialParameters(e));
    void 0 !== r && (s.transparent = r);
    const a = new se(s, this._renderingManager.uniforms);
    return ((a.sizeAttenuation = i), a);
  }
  createEmptyTexture() {
    const t = super.createEmptyTexture();
    return ((t.onUpdate = void 0), t);
  }
}
class ve extends g {
  _inverseMatrix = new S();
  _ray = new T();
  _frustum = new N();
  _box = new E();
  vStart = new m();
  vEnd = new m();
  interPoint = new m();
  segmentPoint = new m();
  constructor(t, e) {
    (super(t, e),
      (this.material = e),
      (this.onBeforeRender = (e) => {
        _t(this.material, (n) => {
          (n.resolution && e.getSize(n.resolution),
            t && t.hasVisibilityMask && n instanceof he && (n.hasVisibilityAttribute = !0));
        });
      }));
  }
  update(t) {
    (this.geometry.setLinePoints(t),
      this.material.dashed && this.computeLineDistances(),
      this.material.dashed && this.material.dashWorldUnits && this.computeLineDistances(),
      this.geometry.boundingBox && this.geometry.computeBoundingBox(),
      this.geometry.boundingSphere && this.geometry.computeBoundingSphere());
  }
  computeLineDistances() {
    this.geometry.computeLineDistances();
  }
  raycast(t, e) {
    if (!this.geometry.boundingBox) return;
    const n = this.geometry;
    if (!n.attributes.instanceEnd) return;
    const i = this.matrixWorld;
    if ((this._box.copy(n.boundingBox), this._box.applyMatrix4(i), !t.frustum.intersectsBox(this._box))) return;
    (this._inverseMatrix.copy(i).invert(),
      this._ray.copy(t.ray).applyMatrix4(this._inverseMatrix),
      this._frustum.copy(t.frustum));
    for (const t of this._frustum.planes) t.applyMatrix4(this._inverseMatrix);
    const r = this && this instanceof C ? 2 : 1,
      s = n.attributes.instanceEnd.data.array;
    for (let n = 0, i = s.length / 3 - 1; n < i; n += r) {
      if (
        (this.vStart.fromArray(s, 3 * n),
        this.vEnd.fromArray(s, 3 * n + 3),
        !this.intersect(this._ray, this._frustum, this.vStart, this.vEnd, this.interPoint))
      )
        continue;
      this.interPoint.applyMatrix4(this.matrixWorld);
      const i = t.ray.origin.distanceTo(this.interPoint);
      i < t.near ||
        i > t.far ||
        (this.segmentPoint.applyMatrix4(this.matrixWorld),
        e.push({ distance: i, point: this.segmentPoint.clone(), index: n, object: this }));
    }
  }
  intersect(t, e, n, i, r) {
    return (t.distanceSqToSegment(n, i, r, this.segmentPoint), e.containsPoint(this.segmentPoint));
  }
}
const xe = new z([-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0], 3),
  be = new z([-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2], 2),
  we = new R([0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5], 1),
  _e = new m(),
  Me = new E();
class Se extends k {
  isMeshLineGeometry = !0;
  constructor() {
    (super(), this.init());
  }
  init() {
    (this.setIndex(we), this.setAttribute('position', xe), this.setAttribute('uv', be));
  }
  get instanceStartAttribute() {
    return this.getAttribute('instanceStart');
  }
  get instanceEndAttribute() {
    return this.getAttribute('instanceEnd');
  }
  get instanceDistanceStartAttribute() {
    return this.getAttribute('instanceDistanceStart');
  }
  get instanceDistanceEndAttribute() {
    return this.getAttribute('instanceDistanceEnd');
  }
  get instanceColorStartAttribute() {
    return this.getAttribute('instanceColorStart');
  }
  get instanceColorEndAttribute() {
    return this.getAttribute('instanceColorEnd');
  }
  get visibilityMaskAttribute() {
    return this.getAttribute('visibilityMask');
  }
  setPositions(t, e) {
    let n,
      i = this.instanceStartAttribute,
      r = this.instanceEndAttribute;
    (i &&
      (i.data.array.length === t.length
        ? ((n = i.data), (n.array = t), (n.needsUpdate = !0))
        : ((i = void 0),
          (r = void 0),
          (this.index = null),
          delete this.attributes.position,
          delete this.attributes.uv,
          delete this.attributes.visibilityMask,
          this.dispose(),
          this.init())),
      i || ((n = new L(t, 6, 1)), (i = new D(n, 3, 0)), (r = new D(n, 3, 3))),
      e && (n.onUploadCallback = e),
      this.setAttribute('instanceStart', i),
      this.setAttribute('instanceEnd', r));
  }
  setColors(t, e) {
    let n,
      i = this.instanceColorStartAttribute,
      r = this.instanceColorEndAttribute;
    if (i) {
      if (i.data.array.length !== t.length) throw new Error('Colors buffer length changed');
      ((n = i.data), (n.array = t), (n.needsUpdate = !0));
    }
    (i || ((n = new L(t, 6, 1)), (i = new D(n, 3, 0, !0)), (r = new D(n, 3, 3, !0))),
      e && (n.onUploadCallback = e),
      this.setAttribute('instanceColorStart', i),
      this.setAttribute('instanceColorEnd', r));
  }
  setLinePoints(t) {
    const e = new Float32Array(3 * (t.length - 1) * 2);
    for (let n = 0; n < t.length - 1; n++) {
      const i = 3 * n * 2;
      ((e[i] = t[n].x),
        (e[i + 1] = t[n].y),
        (e[i + 2] = t[n].z || 0),
        (e[i + 3] = t[n + 1].x),
        (e[i + 4] = t[n + 1].y),
        (e[i + 5] = t[n + 1].z || 0));
    }
    this.setPositions(e);
  }
  setLinePositions(t) {
    const e = t.length - 3,
      n = new Float32Array(2 * e);
    for (let i = 0; i < e; i += 3)
      ((n[2 * i] = t[i]),
        (n[2 * i + 1] = t[i + 1]),
        (n[2 * i + 2] = t[i + 2]),
        (n[2 * i + 3] = t[i + 3]),
        (n[2 * i + 4] = t[i + 4]),
        (n[2 * i + 5] = t[i + 5]));
    this.setPositions(n);
  }
  setVisibilityMask(t) {
    const e = this.instanceStartAttribute;
    if (!e) throw new Error('Geometry was not built');
    const n = e.count;
    let i = this.visibilityMaskAttribute;
    (i ? i.array.fill(0) : ((i = new F(new Uint8Array(n), 1)), this.setAttribute('visibilityMask', i)),
      !0 === t ? i.array.fill(1) : t && this.addVisibilityMask(t),
      (i.needsUpdate = !0));
  }
  addVisibilityMask(t) {
    if (!this.hasVisibilityMask) throw new Error('Visibility attribute was not initialised');
    const e = this.visibilityMaskAttribute,
      n = e.array;
    for (let e = 0; e < t.starts.length; ++e) {
      const i = t.starts[e] / 2,
        r = t.counts[e] / 2;
      4294967295 === r ? n.fill(1, i) : n.fill(1, i, i + r);
    }
    e.needsUpdate = !0;
  }
  get hasVisibilityMask() {
    return !!this.visibilityMaskAttribute;
  }
  addGroup(t, e, n) {
    this.groups.push({ start: 0, count: 1 / 0, instanceOffset: t / 2, instanceCount: e / 2, materialIndex: n });
  }
  getNonInstancedGroups() {
    return this.groups.map((t) => ({
      start: 2 * t.instanceOffset,
      count: 2 * t.instanceCount,
      materialIndex: t.materialIndex,
    }));
  }
  applyMatrix4(t) {
    return (
      this.instanceStartAttribute.applyMatrix4(t),
      this.instanceEndAttribute.applyMatrix4(t),
      this.boundingBox && this.computeBoundingBox(),
      this.boundingSphere && this.computeBoundingSphere(),
      this
    );
  }
  computeBoundingBox() {
    this.boundingBox || (this.boundingBox = new E());
    const t = this.instanceStartAttribute;
    t ? this.boundingBox.setFromArray(t.data.array) : this.boundingBox.makeEmpty();
  }
  computeBoundingSphere() {
    this.boundingSphere || (this.boundingSphere = new B());
    const t = this.instanceStartAttribute;
    if (t) {
      const e = this.boundingSphere.center;
      (Me.setFromArray(t.data.array), Me.getCenter(e));
      let n = 0;
      for (let i = 0, r = t.data.array.length; i < r; i += 3)
        (_e.fromArray(t.data.array, i), (n = Math.max(n, e.distanceToSquared(_e))));
      this.boundingSphere.radius = Math.sqrt(n);
    }
  }
  computeLineDistances() {
    const t = new m(),
      e = new m(),
      n = this.instanceStartAttribute,
      i = this.instanceEndAttribute,
      r =
        this.instanceDistanceStartAttribute && this.instanceDistanceStartAttribute.count === n.count
          ? this.instanceDistanceStartAttribute.array
          : new Float32Array(2 * n.count);
    for (let s = 0, a = 0, o = n.count; s < o; s++, a += 2)
      (t.fromBufferAttribute(n, s),
        e.fromBufferAttribute(i, s),
        (r[a] = 0 === a ? 0 : r[a - 1]),
        (r[a + 1] = r[a] + t.distanceTo(e)));
    const s = new L(r, 2, 1);
    (this.setAttribute('instanceDistanceStart', new D(s, 1, 0)),
      this.setAttribute('instanceDistanceEnd', new D(s, 1, 1)));
  }
  setFromPoints(t) {
    throw new Error('Not implemented');
  }
  computeVertexNormals() {
    throw new Error('Not implemented');
  }
  computeTangents() {
    throw new Error('Not implemented');
  }
  toNonIndexed() {
    throw new Error('Not implemented');
  }
  normalizeNormals() {
    throw new Error('Not implemented');
  }
}
const Te = new z([1, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, -1, -1, 0], 3),
  Ne = new m(),
  Ae = new E();
class Ee extends k {
  isMeshPointGeometry = !0;
  constructor() {
    (super(), this.init());
  }
  init() {
    this.setAttribute('position', Te);
  }
  get instancePositionAttribute() {
    return this.getAttribute('instancePosition');
  }
  setPositions(t, e) {
    (this.hasAttribute('instancePosition') && this.clear(),
      this.setInstancedAttribute(new F(t, 3, !1, 1), 'instancePosition', e),
      (this.instanceCount = t.length / 3));
  }
  setPointUv(t, e) {
    this.setInstancedAttribute(new F(t, 4, !1, 1), 'pointUv', e);
  }
  setPointSizes(t, e) {
    this.setInstancedAttribute(new F(t, 4, !1, 1), 'pointSize', e);
  }
  setColors(t, e) {
    this.setInstancedAttribute(new F(t, 3, !0, 1), 'color', e);
  }
  setRotations(t, e) {
    this.setInstancedAttribute(new F(t, 1, !1, 1), 'rotation', e);
  }
  clear() {
    (this.deleteAttribute('instancePosition'),
      this.deleteAttribute('pointUv'),
      this.deleteAttribute('pointSize'),
      this.deleteAttribute('color'),
      this.deleteAttribute('rotation'),
      this.deleteAttribute('position'),
      this.dispose(),
      this.init());
  }
  setInstancedAttribute(t, e, n) {
    ((t.name = e), n && (t.onUploadCallback = n), this.setAttribute(e, t));
  }
  addGroup(t, e, n) {
    this.groups.push({ start: 0, count: 1 / 0, instanceOffset: t, instanceCount: e, materialIndex: n });
  }
  getNonInstancedGroups() {
    return this.groups.map((t) => ({
      start: t.instanceOffset,
      count: t.instanceCount,
      materialIndex: t.materialIndex,
    }));
  }
  applyMatrix4(t) {
    return (
      this.instancePositionAttribute.applyMatrix4(t),
      this.boundingBox && this.computeBoundingBox(),
      this.boundingSphere && this.computeBoundingSphere(),
      this
    );
  }
  computeBoundingBox() {
    this.boundingBox || (this.boundingBox = new E());
    const t = this.instancePositionAttribute;
    t ? this.boundingBox.setFromArray(t.array) : this.boundingBox.makeEmpty();
  }
  computeBoundingSphere() {
    this.boundingSphere || (this.boundingSphere = new B());
    const t = this.instancePositionAttribute;
    if (t) {
      const e = this.boundingSphere.center;
      (Ae.setFromArray(t.array), Ae.getCenter(e));
      let n = 0;
      for (let i = 0, r = t.array.length; i < r; i += 3)
        (Ne.fromArray(t.array, i), (n = Math.max(n, e.distanceToSquared(Ne))));
      this.boundingSphere.radius = Math.sqrt(n);
    }
  }
}
/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */ const Ce = 1001,
  Pe = 1003,
  Ie = 1006,
  ze = 'srgb',
  Re = 'srgb-linear',
  Oe = 'linear',
  ke = 'srgb',
  Le = 7680,
  De = 35044,
  Fe = 35048,
  Be = 2e3,
  Ue = 2001;
class Ve {
  addEventListener(t, e) {
    void 0 === this._listeners && (this._listeners = {});
    const n = this._listeners;
    (void 0 === n[t] && (n[t] = []), -1 === n[t].indexOf(e) && n[t].push(e));
  }
  hasEventListener(t, e) {
    const n = this._listeners;
    return void 0 !== n && void 0 !== n[t] && -1 !== n[t].indexOf(e);
  }
  removeEventListener(t, e) {
    const n = this._listeners;
    if (void 0 === n) return;
    const i = n[t];
    if (void 0 !== i) {
      const t = i.indexOf(e);
      -1 !== t && i.splice(t, 1);
    }
  }
  dispatchEvent(t) {
    const e = this._listeners;
    if (void 0 === e) return;
    const n = e[t.type];
    if (void 0 !== n) {
      t.target = this;
      const e = n.slice(0);
      for (let n = 0, i = e.length; n < i; n++) e[n].call(this, t);
      t.target = null;
    }
  }
}
const je = [
  '00',
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '0a',
  '0b',
  '0c',
  '0d',
  '0e',
  '0f',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '1a',
  '1b',
  '1c',
  '1d',
  '1e',
  '1f',
  '20',
  '21',
  '22',
  '23',
  '24',
  '25',
  '26',
  '27',
  '28',
  '29',
  '2a',
  '2b',
  '2c',
  '2d',
  '2e',
  '2f',
  '30',
  '31',
  '32',
  '33',
  '34',
  '35',
  '36',
  '37',
  '38',
  '39',
  '3a',
  '3b',
  '3c',
  '3d',
  '3e',
  '3f',
  '40',
  '41',
  '42',
  '43',
  '44',
  '45',
  '46',
  '47',
  '48',
  '49',
  '4a',
  '4b',
  '4c',
  '4d',
  '4e',
  '4f',
  '50',
  '51',
  '52',
  '53',
  '54',
  '55',
  '56',
  '57',
  '58',
  '59',
  '5a',
  '5b',
  '5c',
  '5d',
  '5e',
  '5f',
  '60',
  '61',
  '62',
  '63',
  '64',
  '65',
  '66',
  '67',
  '68',
  '69',
  '6a',
  '6b',
  '6c',
  '6d',
  '6e',
  '6f',
  '70',
  '71',
  '72',
  '73',
  '74',
  '75',
  '76',
  '77',
  '78',
  '79',
  '7a',
  '7b',
  '7c',
  '7d',
  '7e',
  '7f',
  '80',
  '81',
  '82',
  '83',
  '84',
  '85',
  '86',
  '87',
  '88',
  '89',
  '8a',
  '8b',
  '8c',
  '8d',
  '8e',
  '8f',
  '90',
  '91',
  '92',
  '93',
  '94',
  '95',
  '96',
  '97',
  '98',
  '99',
  '9a',
  '9b',
  '9c',
  '9d',
  '9e',
  '9f',
  'a0',
  'a1',
  'a2',
  'a3',
  'a4',
  'a5',
  'a6',
  'a7',
  'a8',
  'a9',
  'aa',
  'ab',
  'ac',
  'ad',
  'ae',
  'af',
  'b0',
  'b1',
  'b2',
  'b3',
  'b4',
  'b5',
  'b6',
  'b7',
  'b8',
  'b9',
  'ba',
  'bb',
  'bc',
  'bd',
  'be',
  'bf',
  'c0',
  'c1',
  'c2',
  'c3',
  'c4',
  'c5',
  'c6',
  'c7',
  'c8',
  'c9',
  'ca',
  'cb',
  'cc',
  'cd',
  'ce',
  'cf',
  'd0',
  'd1',
  'd2',
  'd3',
  'd4',
  'd5',
  'd6',
  'd7',
  'd8',
  'd9',
  'da',
  'db',
  'dc',
  'dd',
  'de',
  'df',
  'e0',
  'e1',
  'e2',
  'e3',
  'e4',
  'e5',
  'e6',
  'e7',
  'e8',
  'e9',
  'ea',
  'eb',
  'ec',
  'ed',
  'ee',
  'ef',
  'f0',
  'f1',
  'f2',
  'f3',
  'f4',
  'f5',
  'f6',
  'f7',
  'f8',
  'f9',
  'fa',
  'fb',
  'fc',
  'fd',
  'fe',
  'ff',
];
let We = 1234567;
const He = Math.PI / 180,
  qe = 180 / Math.PI;
function Ge() {
  const t = (4294967295 * Math.random()) | 0,
    e = (4294967295 * Math.random()) | 0,
    n = (4294967295 * Math.random()) | 0,
    i = (4294967295 * Math.random()) | 0;
  return (
    je[255 & t] +
    je[(t >> 8) & 255] +
    je[(t >> 16) & 255] +
    je[(t >> 24) & 255] +
    '-' +
    je[255 & e] +
    je[(e >> 8) & 255] +
    '-' +
    je[((e >> 16) & 15) | 64] +
    je[(e >> 24) & 255] +
    '-' +
    je[(63 & n) | 128] +
    je[(n >> 8) & 255] +
    '-' +
    je[(n >> 16) & 255] +
    je[(n >> 24) & 255] +
    je[255 & i] +
    je[(i >> 8) & 255] +
    je[(i >> 16) & 255] +
    je[(i >> 24) & 255]
  ).toLowerCase();
}
function Xe(t, e, n) {
  return Math.max(e, Math.min(n, t));
}
function Ye(t, e) {
  return ((t % e) + e) % e;
}
function Ze(t, e, n) {
  return (1 - n) * t + n * e;
}
function $e(t, e) {
  switch (e.constructor) {
    case Float32Array:
      return t;
    case Uint32Array:
      return t / 4294967295;
    case Uint16Array:
      return t / 65535;
    case Uint8Array:
      return t / 255;
    case Int32Array:
      return Math.max(t / 2147483647, -1);
    case Int16Array:
      return Math.max(t / 32767, -1);
    case Int8Array:
      return Math.max(t / 127, -1);
    default:
      throw new Error('Invalid component type.');
  }
}
function Qe(t, e) {
  switch (e.constructor) {
    case Float32Array:
      return t;
    case Uint32Array:
      return Math.round(4294967295 * t);
    case Uint16Array:
      return Math.round(65535 * t);
    case Uint8Array:
      return Math.round(255 * t);
    case Int32Array:
      return Math.round(2147483647 * t);
    case Int16Array:
      return Math.round(32767 * t);
    case Int8Array:
      return Math.round(127 * t);
    default:
      throw new Error('Invalid component type.');
  }
}
const Je = {
  DEG2RAD: He,
  RAD2DEG: qe,
  generateUUID: Ge,
  clamp: Xe,
  euclideanModulo: Ye,
  mapLinear: function (t, e, n, i, r) {
    return i + ((t - e) * (r - i)) / (n - e);
  },
  inverseLerp: function (t, e, n) {
    return t !== e ? (n - t) / (e - t) : 0;
  },
  lerp: Ze,
  damp: function (t, e, n, i) {
    return Ze(t, e, 1 - Math.exp(-n * i));
  },
  pingpong: function (t, e = 1) {
    return e - Math.abs(Ye(t, 2 * e) - e);
  },
  smoothstep: function (t, e, n) {
    return t <= e ? 0 : t >= n ? 1 : (t = (t - e) / (n - e)) * t * (3 - 2 * t);
  },
  smootherstep: function (t, e, n) {
    return t <= e ? 0 : t >= n ? 1 : (t = (t - e) / (n - e)) * t * t * (t * (6 * t - 15) + 10);
  },
  randInt: function (t, e) {
    return t + Math.floor(Math.random() * (e - t + 1));
  },
  randFloat: function (t, e) {
    return t + Math.random() * (e - t);
  },
  randFloatSpread: function (t) {
    return t * (0.5 - Math.random());
  },
  seededRandom: function (t) {
    void 0 !== t && (We = t);
    let e = (We += 1831565813);
    return (
      (e = Math.imul(e ^ (e >>> 15), 1 | e)),
      (e ^= e + Math.imul(e ^ (e >>> 7), 61 | e)),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  },
  degToRad: function (t) {
    return t * He;
  },
  radToDeg: function (t) {
    return t * qe;
  },
  isPowerOfTwo: function (t) {
    return !(t & (t - 1)) && 0 !== t;
  },
  ceilPowerOfTwo: function (t) {
    return Math.pow(2, Math.ceil(Math.log(t) / Math.LN2));
  },
  floorPowerOfTwo: function (t) {
    return Math.pow(2, Math.floor(Math.log(t) / Math.LN2));
  },
  setQuaternionFromProperEuler: function (t, e, n, i, r) {
    const s = Math.cos,
      a = Math.sin,
      o = s(n / 2),
      l = a(n / 2),
      u = s((e + i) / 2),
      h = a((e + i) / 2),
      c = s((e - i) / 2),
      d = a((e - i) / 2),
      p = s((i - e) / 2),
      f = a((i - e) / 2);
    switch (r) {
      case 'XYX':
        t.set(o * h, l * c, l * d, o * u);
        break;
      case 'YZY':
        t.set(l * d, o * h, l * c, o * u);
        break;
      case 'ZXZ':
        t.set(l * c, l * d, o * h, o * u);
        break;
      case 'XZX':
        t.set(o * h, l * f, l * p, o * u);
        break;
      case 'YXY':
        t.set(l * p, o * h, l * f, o * u);
        break;
      case 'ZYZ':
        t.set(l * f, l * p, o * h, o * u);
        break;
      default:
        console.warn('THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: ' + r);
    }
  },
  normalize: Qe,
  denormalize: $e,
};
class Ke {
  constructor(t = 0, e = 0) {
    ((Ke.prototype.isVector2 = !0), (this.x = t), (this.y = e));
  }
  get width() {
    return this.x;
  }
  set width(t) {
    this.x = t;
  }
  get height() {
    return this.y;
  }
  set height(t) {
    this.y = t;
  }
  set(t, e) {
    return ((this.x = t), (this.y = e), this);
  }
  setScalar(t) {
    return ((this.x = t), (this.y = t), this);
  }
  setX(t) {
    return ((this.x = t), this);
  }
  setY(t) {
    return ((this.y = t), this);
  }
  setComponent(t, e) {
    switch (t) {
      case 0:
        this.x = e;
        break;
      case 1:
        this.y = e;
        break;
      default:
        throw new Error('index is out of range: ' + t);
    }
    return this;
  }
  getComponent(t) {
    switch (t) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      default:
        throw new Error('index is out of range: ' + t);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y);
  }
  copy(t) {
    return ((this.x = t.x), (this.y = t.y), this);
  }
  add(t) {
    return ((this.x += t.x), (this.y += t.y), this);
  }
  addScalar(t) {
    return ((this.x += t), (this.y += t), this);
  }
  addVectors(t, e) {
    return ((this.x = t.x + e.x), (this.y = t.y + e.y), this);
  }
  addScaledVector(t, e) {
    return ((this.x += t.x * e), (this.y += t.y * e), this);
  }
  sub(t) {
    return ((this.x -= t.x), (this.y -= t.y), this);
  }
  subScalar(t) {
    return ((this.x -= t), (this.y -= t), this);
  }
  subVectors(t, e) {
    return ((this.x = t.x - e.x), (this.y = t.y - e.y), this);
  }
  multiply(t) {
    return ((this.x *= t.x), (this.y *= t.y), this);
  }
  multiplyScalar(t) {
    return ((this.x *= t), (this.y *= t), this);
  }
  divide(t) {
    return ((this.x /= t.x), (this.y /= t.y), this);
  }
  divideScalar(t) {
    return this.multiplyScalar(1 / t);
  }
  applyMatrix3(t) {
    const e = this.x,
      n = this.y,
      i = t.elements;
    return ((this.x = i[0] * e + i[3] * n + i[6]), (this.y = i[1] * e + i[4] * n + i[7]), this);
  }
  min(t) {
    return ((this.x = Math.min(this.x, t.x)), (this.y = Math.min(this.y, t.y)), this);
  }
  max(t) {
    return ((this.x = Math.max(this.x, t.x)), (this.y = Math.max(this.y, t.y)), this);
  }
  clamp(t, e) {
    return ((this.x = Xe(this.x, t.x, e.x)), (this.y = Xe(this.y, t.y, e.y)), this);
  }
  clampScalar(t, e) {
    return ((this.x = Xe(this.x, t, e)), (this.y = Xe(this.y, t, e)), this);
  }
  clampLength(t, e) {
    const n = this.length();
    return this.divideScalar(n || 1).multiplyScalar(Xe(n, t, e));
  }
  floor() {
    return ((this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), this);
  }
  ceil() {
    return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), this);
  }
  round() {
    return ((this.x = Math.round(this.x)), (this.y = Math.round(this.y)), this);
  }
  roundToZero() {
    return ((this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), this);
  }
  negate() {
    return ((this.x = -this.x), (this.y = -this.y), this);
  }
  dot(t) {
    return this.x * t.x + this.y * t.y;
  }
  cross(t) {
    return this.x * t.y - this.y * t.x;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  angle() {
    return Math.atan2(-this.y, -this.x) + Math.PI;
  }
  angleTo(t) {
    const e = Math.sqrt(this.lengthSq() * t.lengthSq());
    if (0 === e) return Math.PI / 2;
    const n = this.dot(t) / e;
    return Math.acos(Xe(n, -1, 1));
  }
  distanceTo(t) {
    return Math.sqrt(this.distanceToSquared(t));
  }
  distanceToSquared(t) {
    const e = this.x - t.x,
      n = this.y - t.y;
    return e * e + n * n;
  }
  manhattanDistanceTo(t) {
    return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
  }
  setLength(t) {
    return this.normalize().multiplyScalar(t);
  }
  lerp(t, e) {
    return ((this.x += (t.x - this.x) * e), (this.y += (t.y - this.y) * e), this);
  }
  lerpVectors(t, e, n) {
    return ((this.x = t.x + (e.x - t.x) * n), (this.y = t.y + (e.y - t.y) * n), this);
  }
  equals(t) {
    return t.x === this.x && t.y === this.y;
  }
  fromArray(t, e = 0) {
    return ((this.x = t[e]), (this.y = t[e + 1]), this);
  }
  toArray(t = [], e = 0) {
    return ((t[e] = this.x), (t[e + 1] = this.y), t);
  }
  fromBufferAttribute(t, e) {
    return ((this.x = t.getX(e)), (this.y = t.getY(e)), this);
  }
  rotateAround(t, e) {
    const n = Math.cos(e),
      i = Math.sin(e),
      r = this.x - t.x,
      s = this.y - t.y;
    return ((this.x = r * n - s * i + t.x), (this.y = r * i + s * n + t.y), this);
  }
  random() {
    return ((this.x = Math.random()), (this.y = Math.random()), this);
  }
  *[Symbol.iterator]() {
    (yield this.x, yield this.y);
  }
}
class tn {
  constructor(t = 0, e = 0, n = 0, i = 1) {
    ((this.isQuaternion = !0), (this._x = t), (this._y = e), (this._z = n), (this._w = i));
  }
  static slerpFlat(t, e, n, i, r, s, a) {
    let o = n[i + 0],
      l = n[i + 1],
      u = n[i + 2],
      h = n[i + 3];
    const c = r[s + 0],
      d = r[s + 1],
      p = r[s + 2],
      f = r[s + 3];
    if (0 === a) return ((t[e + 0] = o), (t[e + 1] = l), (t[e + 2] = u), void (t[e + 3] = h));
    if (1 === a) return ((t[e + 0] = c), (t[e + 1] = d), (t[e + 2] = p), void (t[e + 3] = f));
    if (h !== f || o !== c || l !== d || u !== p) {
      let t = 1 - a;
      const e = o * c + l * d + u * p + h * f,
        n = e >= 0 ? 1 : -1,
        i = 1 - e * e;
      if (i > Number.EPSILON) {
        const r = Math.sqrt(i),
          s = Math.atan2(r, e * n);
        ((t = Math.sin(t * s) / r), (a = Math.sin(a * s) / r));
      }
      const r = a * n;
      if (((o = o * t + c * r), (l = l * t + d * r), (u = u * t + p * r), (h = h * t + f * r), t === 1 - a)) {
        const t = 1 / Math.sqrt(o * o + l * l + u * u + h * h);
        ((o *= t), (l *= t), (u *= t), (h *= t));
      }
    }
    ((t[e] = o), (t[e + 1] = l), (t[e + 2] = u), (t[e + 3] = h));
  }
  static multiplyQuaternionsFlat(t, e, n, i, r, s) {
    const a = n[i],
      o = n[i + 1],
      l = n[i + 2],
      u = n[i + 3],
      h = r[s],
      c = r[s + 1],
      d = r[s + 2],
      p = r[s + 3];
    return (
      (t[e] = a * p + u * h + o * d - l * c),
      (t[e + 1] = o * p + u * c + l * h - a * d),
      (t[e + 2] = l * p + u * d + a * c - o * h),
      (t[e + 3] = u * p - a * h - o * c - l * d),
      t
    );
  }
  get x() {
    return this._x;
  }
  set x(t) {
    ((this._x = t), this._onChangeCallback());
  }
  get y() {
    return this._y;
  }
  set y(t) {
    ((this._y = t), this._onChangeCallback());
  }
  get z() {
    return this._z;
  }
  set z(t) {
    ((this._z = t), this._onChangeCallback());
  }
  get w() {
    return this._w;
  }
  set w(t) {
    ((this._w = t), this._onChangeCallback());
  }
  set(t, e, n, i) {
    return ((this._x = t), (this._y = e), (this._z = n), (this._w = i), this._onChangeCallback(), this);
  }
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._w);
  }
  copy(t) {
    return ((this._x = t.x), (this._y = t.y), (this._z = t.z), (this._w = t.w), this._onChangeCallback(), this);
  }
  setFromEuler(t, e = !0) {
    const n = t._x,
      i = t._y,
      r = t._z,
      s = t._order,
      a = Math.cos,
      o = Math.sin,
      l = a(n / 2),
      u = a(i / 2),
      h = a(r / 2),
      c = o(n / 2),
      d = o(i / 2),
      p = o(r / 2);
    switch (s) {
      case 'XYZ':
        ((this._x = c * u * h + l * d * p),
          (this._y = l * d * h - c * u * p),
          (this._z = l * u * p + c * d * h),
          (this._w = l * u * h - c * d * p));
        break;
      case 'YXZ':
        ((this._x = c * u * h + l * d * p),
          (this._y = l * d * h - c * u * p),
          (this._z = l * u * p - c * d * h),
          (this._w = l * u * h + c * d * p));
        break;
      case 'ZXY':
        ((this._x = c * u * h - l * d * p),
          (this._y = l * d * h + c * u * p),
          (this._z = l * u * p + c * d * h),
          (this._w = l * u * h - c * d * p));
        break;
      case 'ZYX':
        ((this._x = c * u * h - l * d * p),
          (this._y = l * d * h + c * u * p),
          (this._z = l * u * p - c * d * h),
          (this._w = l * u * h + c * d * p));
        break;
      case 'YZX':
        ((this._x = c * u * h + l * d * p),
          (this._y = l * d * h + c * u * p),
          (this._z = l * u * p - c * d * h),
          (this._w = l * u * h - c * d * p));
        break;
      case 'XZY':
        ((this._x = c * u * h - l * d * p),
          (this._y = l * d * h - c * u * p),
          (this._z = l * u * p + c * d * h),
          (this._w = l * u * h + c * d * p));
        break;
      default:
        console.warn('THREE.Quaternion: .setFromEuler() encountered an unknown order: ' + s);
    }
    return (!0 === e && this._onChangeCallback(), this);
  }
  setFromAxisAngle(t, e) {
    const n = e / 2,
      i = Math.sin(n);
    return (
      (this._x = t.x * i),
      (this._y = t.y * i),
      (this._z = t.z * i),
      (this._w = Math.cos(n)),
      this._onChangeCallback(),
      this
    );
  }
  setFromRotationMatrix(t) {
    const e = t.elements,
      n = e[0],
      i = e[4],
      r = e[8],
      s = e[1],
      a = e[5],
      o = e[9],
      l = e[2],
      u = e[6],
      h = e[10],
      c = n + a + h;
    if (c > 0) {
      const t = 0.5 / Math.sqrt(c + 1);
      ((this._w = 0.25 / t), (this._x = (u - o) * t), (this._y = (r - l) * t), (this._z = (s - i) * t));
    } else if (n > a && n > h) {
      const t = 2 * Math.sqrt(1 + n - a - h);
      ((this._w = (u - o) / t), (this._x = 0.25 * t), (this._y = (i + s) / t), (this._z = (r + l) / t));
    } else if (a > h) {
      const t = 2 * Math.sqrt(1 + a - n - h);
      ((this._w = (r - l) / t), (this._x = (i + s) / t), (this._y = 0.25 * t), (this._z = (o + u) / t));
    } else {
      const t = 2 * Math.sqrt(1 + h - n - a);
      ((this._w = (s - i) / t), (this._x = (r + l) / t), (this._y = (o + u) / t), (this._z = 0.25 * t));
    }
    return (this._onChangeCallback(), this);
  }
  setFromUnitVectors(t, e) {
    let n = t.dot(e) + 1;
    return (
      n < Number.EPSILON
        ? ((n = 0),
          Math.abs(t.x) > Math.abs(t.z)
            ? ((this._x = -t.y), (this._y = t.x), (this._z = 0), (this._w = n))
            : ((this._x = 0), (this._y = -t.z), (this._z = t.y), (this._w = n)))
        : ((this._x = t.y * e.z - t.z * e.y),
          (this._y = t.z * e.x - t.x * e.z),
          (this._z = t.x * e.y - t.y * e.x),
          (this._w = n)),
      this.normalize()
    );
  }
  angleTo(t) {
    return 2 * Math.acos(Math.abs(Xe(this.dot(t), -1, 1)));
  }
  rotateTowards(t, e) {
    const n = this.angleTo(t);
    if (0 === n) return this;
    const i = Math.min(1, e / n);
    return (this.slerp(t, i), this);
  }
  identity() {
    return this.set(0, 0, 0, 1);
  }
  invert() {
    return this.conjugate();
  }
  conjugate() {
    return ((this._x *= -1), (this._y *= -1), (this._z *= -1), this._onChangeCallback(), this);
  }
  dot(t) {
    return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
  }
  lengthSq() {
    return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
  }
  length() {
    return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
  }
  normalize() {
    let t = this.length();
    return (
      0 === t
        ? ((this._x = 0), (this._y = 0), (this._z = 0), (this._w = 1))
        : ((t = 1 / t),
          (this._x = this._x * t),
          (this._y = this._y * t),
          (this._z = this._z * t),
          (this._w = this._w * t)),
      this._onChangeCallback(),
      this
    );
  }
  multiply(t) {
    return this.multiplyQuaternions(this, t);
  }
  premultiply(t) {
    return this.multiplyQuaternions(t, this);
  }
  multiplyQuaternions(t, e) {
    const n = t._x,
      i = t._y,
      r = t._z,
      s = t._w,
      a = e._x,
      o = e._y,
      l = e._z,
      u = e._w;
    return (
      (this._x = n * u + s * a + i * l - r * o),
      (this._y = i * u + s * o + r * a - n * l),
      (this._z = r * u + s * l + n * o - i * a),
      (this._w = s * u - n * a - i * o - r * l),
      this._onChangeCallback(),
      this
    );
  }
  slerp(t, e) {
    if (0 === e) return this;
    if (1 === e) return this.copy(t);
    const n = this._x,
      i = this._y,
      r = this._z,
      s = this._w;
    let a = s * t._w + n * t._x + i * t._y + r * t._z;
    if (
      (a < 0 ? ((this._w = -t._w), (this._x = -t._x), (this._y = -t._y), (this._z = -t._z), (a = -a)) : this.copy(t),
      a >= 1)
    )
      return ((this._w = s), (this._x = n), (this._y = i), (this._z = r), this);
    const o = 1 - a * a;
    if (o <= Number.EPSILON) {
      const t = 1 - e;
      return (
        (this._w = t * s + e * this._w),
        (this._x = t * n + e * this._x),
        (this._y = t * i + e * this._y),
        (this._z = t * r + e * this._z),
        this.normalize(),
        this
      );
    }
    const l = Math.sqrt(o),
      u = Math.atan2(l, a),
      h = Math.sin((1 - e) * u) / l,
      c = Math.sin(e * u) / l;
    return (
      (this._w = s * h + this._w * c),
      (this._x = n * h + this._x * c),
      (this._y = i * h + this._y * c),
      (this._z = r * h + this._z * c),
      this._onChangeCallback(),
      this
    );
  }
  slerpQuaternions(t, e, n) {
    return this.copy(t).slerp(e, n);
  }
  random() {
    const t = 2 * Math.PI * Math.random(),
      e = 2 * Math.PI * Math.random(),
      n = Math.random(),
      i = Math.sqrt(1 - n),
      r = Math.sqrt(n);
    return this.set(i * Math.sin(t), i * Math.cos(t), r * Math.sin(e), r * Math.cos(e));
  }
  equals(t) {
    return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
  }
  fromArray(t, e = 0) {
    return (
      (this._x = t[e]),
      (this._y = t[e + 1]),
      (this._z = t[e + 2]),
      (this._w = t[e + 3]),
      this._onChangeCallback(),
      this
    );
  }
  toArray(t = [], e = 0) {
    return ((t[e] = this._x), (t[e + 1] = this._y), (t[e + 2] = this._z), (t[e + 3] = this._w), t);
  }
  fromBufferAttribute(t, e) {
    return (
      (this._x = t.getX(e)),
      (this._y = t.getY(e)),
      (this._z = t.getZ(e)),
      (this._w = t.getW(e)),
      this._onChangeCallback(),
      this
    );
  }
  toJSON() {
    return this.toArray();
  }
  _onChange(t) {
    return ((this._onChangeCallback = t), this);
  }
  _onChangeCallback() {}
  *[Symbol.iterator]() {
    (yield this._x, yield this._y, yield this._z, yield this._w);
  }
}
class en {
  constructor(t = 0, e = 0, n = 0) {
    ((en.prototype.isVector3 = !0), (this.x = t), (this.y = e), (this.z = n));
  }
  set(t, e, n) {
    return (void 0 === n && (n = this.z), (this.x = t), (this.y = e), (this.z = n), this);
  }
  setScalar(t) {
    return ((this.x = t), (this.y = t), (this.z = t), this);
  }
  setX(t) {
    return ((this.x = t), this);
  }
  setY(t) {
    return ((this.y = t), this);
  }
  setZ(t) {
    return ((this.z = t), this);
  }
  setComponent(t, e) {
    switch (t) {
      case 0:
        this.x = e;
        break;
      case 1:
        this.y = e;
        break;
      case 2:
        this.z = e;
        break;
      default:
        throw new Error('index is out of range: ' + t);
    }
    return this;
  }
  getComponent(t) {
    switch (t) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      case 2:
        return this.z;
      default:
        throw new Error('index is out of range: ' + t);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y, this.z);
  }
  copy(t) {
    return ((this.x = t.x), (this.y = t.y), (this.z = t.z), this);
  }
  add(t) {
    return ((this.x += t.x), (this.y += t.y), (this.z += t.z), this);
  }
  addScalar(t) {
    return ((this.x += t), (this.y += t), (this.z += t), this);
  }
  addVectors(t, e) {
    return ((this.x = t.x + e.x), (this.y = t.y + e.y), (this.z = t.z + e.z), this);
  }
  addScaledVector(t, e) {
    return ((this.x += t.x * e), (this.y += t.y * e), (this.z += t.z * e), this);
  }
  sub(t) {
    return ((this.x -= t.x), (this.y -= t.y), (this.z -= t.z), this);
  }
  subScalar(t) {
    return ((this.x -= t), (this.y -= t), (this.z -= t), this);
  }
  subVectors(t, e) {
    return ((this.x = t.x - e.x), (this.y = t.y - e.y), (this.z = t.z - e.z), this);
  }
  multiply(t) {
    return ((this.x *= t.x), (this.y *= t.y), (this.z *= t.z), this);
  }
  multiplyScalar(t) {
    return ((this.x *= t), (this.y *= t), (this.z *= t), this);
  }
  multiplyVectors(t, e) {
    return ((this.x = t.x * e.x), (this.y = t.y * e.y), (this.z = t.z * e.z), this);
  }
  applyEuler(t) {
    return this.applyQuaternion(rn.setFromEuler(t));
  }
  applyAxisAngle(t, e) {
    return this.applyQuaternion(rn.setFromAxisAngle(t, e));
  }
  applyMatrix3(t) {
    const e = this.x,
      n = this.y,
      i = this.z,
      r = t.elements;
    return (
      (this.x = r[0] * e + r[3] * n + r[6] * i),
      (this.y = r[1] * e + r[4] * n + r[7] * i),
      (this.z = r[2] * e + r[5] * n + r[8] * i),
      this
    );
  }
  applyNormalMatrix(t) {
    return this.applyMatrix3(t).normalize();
  }
  applyMatrix4(t) {
    const e = this.x,
      n = this.y,
      i = this.z,
      r = t.elements,
      s = 1 / (r[3] * e + r[7] * n + r[11] * i + r[15]);
    return (
      (this.x = (r[0] * e + r[4] * n + r[8] * i + r[12]) * s),
      (this.y = (r[1] * e + r[5] * n + r[9] * i + r[13]) * s),
      (this.z = (r[2] * e + r[6] * n + r[10] * i + r[14]) * s),
      this
    );
  }
  applyQuaternion(t) {
    const e = this.x,
      n = this.y,
      i = this.z,
      r = t.x,
      s = t.y,
      a = t.z,
      o = t.w,
      l = 2 * (s * i - a * n),
      u = 2 * (a * e - r * i),
      h = 2 * (r * n - s * e);
    return (
      (this.x = e + o * l + s * h - a * u),
      (this.y = n + o * u + a * l - r * h),
      (this.z = i + o * h + r * u - s * l),
      this
    );
  }
  project(t) {
    return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
  }
  unproject(t) {
    return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
  }
  transformDirection(t) {
    const e = this.x,
      n = this.y,
      i = this.z,
      r = t.elements;
    return (
      (this.x = r[0] * e + r[4] * n + r[8] * i),
      (this.y = r[1] * e + r[5] * n + r[9] * i),
      (this.z = r[2] * e + r[6] * n + r[10] * i),
      this.normalize()
    );
  }
  divide(t) {
    return ((this.x /= t.x), (this.y /= t.y), (this.z /= t.z), this);
  }
  divideScalar(t) {
    return this.multiplyScalar(1 / t);
  }
  min(t) {
    return ((this.x = Math.min(this.x, t.x)), (this.y = Math.min(this.y, t.y)), (this.z = Math.min(this.z, t.z)), this);
  }
  max(t) {
    return ((this.x = Math.max(this.x, t.x)), (this.y = Math.max(this.y, t.y)), (this.z = Math.max(this.z, t.z)), this);
  }
  clamp(t, e) {
    return ((this.x = Xe(this.x, t.x, e.x)), (this.y = Xe(this.y, t.y, e.y)), (this.z = Xe(this.z, t.z, e.z)), this);
  }
  clampScalar(t, e) {
    return ((this.x = Xe(this.x, t, e)), (this.y = Xe(this.y, t, e)), (this.z = Xe(this.z, t, e)), this);
  }
  clampLength(t, e) {
    const n = this.length();
    return this.divideScalar(n || 1).multiplyScalar(Xe(n, t, e));
  }
  floor() {
    return ((this.x = Math.floor(this.x)), (this.y = Math.floor(this.y)), (this.z = Math.floor(this.z)), this);
  }
  ceil() {
    return ((this.x = Math.ceil(this.x)), (this.y = Math.ceil(this.y)), (this.z = Math.ceil(this.z)), this);
  }
  round() {
    return ((this.x = Math.round(this.x)), (this.y = Math.round(this.y)), (this.z = Math.round(this.z)), this);
  }
  roundToZero() {
    return ((this.x = Math.trunc(this.x)), (this.y = Math.trunc(this.y)), (this.z = Math.trunc(this.z)), this);
  }
  negate() {
    return ((this.x = -this.x), (this.y = -this.y), (this.z = -this.z), this);
  }
  dot(t) {
    return this.x * t.x + this.y * t.y + this.z * t.z;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  setLength(t) {
    return this.normalize().multiplyScalar(t);
  }
  lerp(t, e) {
    return ((this.x += (t.x - this.x) * e), (this.y += (t.y - this.y) * e), (this.z += (t.z - this.z) * e), this);
  }
  lerpVectors(t, e, n) {
    return ((this.x = t.x + (e.x - t.x) * n), (this.y = t.y + (e.y - t.y) * n), (this.z = t.z + (e.z - t.z) * n), this);
  }
  cross(t) {
    return this.crossVectors(this, t);
  }
  crossVectors(t, e) {
    const n = t.x,
      i = t.y,
      r = t.z,
      s = e.x,
      a = e.y,
      o = e.z;
    return ((this.x = i * o - r * a), (this.y = r * s - n * o), (this.z = n * a - i * s), this);
  }
  projectOnVector(t) {
    const e = t.lengthSq();
    if (0 === e) return this.set(0, 0, 0);
    const n = t.dot(this) / e;
    return this.copy(t).multiplyScalar(n);
  }
  projectOnPlane(t) {
    return (nn.copy(this).projectOnVector(t), this.sub(nn));
  }
  reflect(t) {
    return this.sub(nn.copy(t).multiplyScalar(2 * this.dot(t)));
  }
  angleTo(t) {
    const e = Math.sqrt(this.lengthSq() * t.lengthSq());
    if (0 === e) return Math.PI / 2;
    const n = this.dot(t) / e;
    return Math.acos(Xe(n, -1, 1));
  }
  distanceTo(t) {
    return Math.sqrt(this.distanceToSquared(t));
  }
  distanceToSquared(t) {
    const e = this.x - t.x,
      n = this.y - t.y,
      i = this.z - t.z;
    return e * e + n * n + i * i;
  }
  manhattanDistanceTo(t) {
    return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
  }
  setFromSpherical(t) {
    return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
  }
  setFromSphericalCoords(t, e, n) {
    const i = Math.sin(e) * t;
    return ((this.x = i * Math.sin(n)), (this.y = Math.cos(e) * t), (this.z = i * Math.cos(n)), this);
  }
  setFromCylindrical(t) {
    return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
  }
  setFromCylindricalCoords(t, e, n) {
    return ((this.x = t * Math.sin(e)), (this.y = n), (this.z = t * Math.cos(e)), this);
  }
  setFromMatrixPosition(t) {
    const e = t.elements;
    return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), this);
  }
  setFromMatrixScale(t) {
    const e = this.setFromMatrixColumn(t, 0).length(),
      n = this.setFromMatrixColumn(t, 1).length(),
      i = this.setFromMatrixColumn(t, 2).length();
    return ((this.x = e), (this.y = n), (this.z = i), this);
  }
  setFromMatrixColumn(t, e) {
    return this.fromArray(t.elements, 4 * e);
  }
  setFromMatrix3Column(t, e) {
    return this.fromArray(t.elements, 3 * e);
  }
  setFromEuler(t) {
    return ((this.x = t._x), (this.y = t._y), (this.z = t._z), this);
  }
  setFromColor(t) {
    return ((this.x = t.r), (this.y = t.g), (this.z = t.b), this);
  }
  equals(t) {
    return t.x === this.x && t.y === this.y && t.z === this.z;
  }
  fromArray(t, e = 0) {
    return ((this.x = t[e]), (this.y = t[e + 1]), (this.z = t[e + 2]), this);
  }
  toArray(t = [], e = 0) {
    return ((t[e] = this.x), (t[e + 1] = this.y), (t[e + 2] = this.z), t);
  }
  fromBufferAttribute(t, e) {
    return ((this.x = t.getX(e)), (this.y = t.getY(e)), (this.z = t.getZ(e)), this);
  }
  random() {
    return ((this.x = Math.random()), (this.y = Math.random()), (this.z = Math.random()), this);
  }
  randomDirection() {
    const t = Math.random() * Math.PI * 2,
      e = 2 * Math.random() - 1,
      n = Math.sqrt(1 - e * e);
    return ((this.x = n * Math.cos(t)), (this.y = e), (this.z = n * Math.sin(t)), this);
  }
  *[Symbol.iterator]() {
    (yield this.x, yield this.y, yield this.z);
  }
}
const nn = new en(),
  rn = new tn();
class sn {
  constructor(t, e, n, i, r, s, a, o, l) {
    ((sn.prototype.isMatrix3 = !0),
      (this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1]),
      void 0 !== t && this.set(t, e, n, i, r, s, a, o, l));
  }
  set(t, e, n, i, r, s, a, o, l) {
    const u = this.elements;
    return (
      (u[0] = t),
      (u[1] = i),
      (u[2] = a),
      (u[3] = e),
      (u[4] = r),
      (u[5] = o),
      (u[6] = n),
      (u[7] = s),
      (u[8] = l),
      this
    );
  }
  identity() {
    return (this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this);
  }
  copy(t) {
    const e = this.elements,
      n = t.elements;
    return (
      (e[0] = n[0]),
      (e[1] = n[1]),
      (e[2] = n[2]),
      (e[3] = n[3]),
      (e[4] = n[4]),
      (e[5] = n[5]),
      (e[6] = n[6]),
      (e[7] = n[7]),
      (e[8] = n[8]),
      this
    );
  }
  extractBasis(t, e, n) {
    return (t.setFromMatrix3Column(this, 0), e.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this);
  }
  setFromMatrix4(t) {
    const e = t.elements;
    return (this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]), this);
  }
  multiply(t) {
    return this.multiplyMatrices(this, t);
  }
  premultiply(t) {
    return this.multiplyMatrices(t, this);
  }
  multiplyMatrices(t, e) {
    const n = t.elements,
      i = e.elements,
      r = this.elements,
      s = n[0],
      a = n[3],
      o = n[6],
      l = n[1],
      u = n[4],
      h = n[7],
      c = n[2],
      d = n[5],
      p = n[8],
      f = i[0],
      m = i[3],
      g = i[6],
      y = i[1],
      v = i[4],
      x = i[7],
      b = i[2],
      w = i[5],
      _ = i[8];
    return (
      (r[0] = s * f + a * y + o * b),
      (r[3] = s * m + a * v + o * w),
      (r[6] = s * g + a * x + o * _),
      (r[1] = l * f + u * y + h * b),
      (r[4] = l * m + u * v + h * w),
      (r[7] = l * g + u * x + h * _),
      (r[2] = c * f + d * y + p * b),
      (r[5] = c * m + d * v + p * w),
      (r[8] = c * g + d * x + p * _),
      this
    );
  }
  multiplyScalar(t) {
    const e = this.elements;
    return (
      (e[0] *= t),
      (e[3] *= t),
      (e[6] *= t),
      (e[1] *= t),
      (e[4] *= t),
      (e[7] *= t),
      (e[2] *= t),
      (e[5] *= t),
      (e[8] *= t),
      this
    );
  }
  determinant() {
    const t = this.elements,
      e = t[0],
      n = t[1],
      i = t[2],
      r = t[3],
      s = t[4],
      a = t[5],
      o = t[6],
      l = t[7],
      u = t[8];
    return e * s * u - e * a * l - n * r * u + n * a * o + i * r * l - i * s * o;
  }
  invert() {
    const t = this.elements,
      e = t[0],
      n = t[1],
      i = t[2],
      r = t[3],
      s = t[4],
      a = t[5],
      o = t[6],
      l = t[7],
      u = t[8],
      h = u * s - a * l,
      c = a * o - u * r,
      d = l * r - s * o,
      p = e * h + n * c + i * d;
    if (0 === p) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
    const f = 1 / p;
    return (
      (t[0] = h * f),
      (t[1] = (i * l - u * n) * f),
      (t[2] = (a * n - i * s) * f),
      (t[3] = c * f),
      (t[4] = (u * e - i * o) * f),
      (t[5] = (i * r - a * e) * f),
      (t[6] = d * f),
      (t[7] = (n * o - l * e) * f),
      (t[8] = (s * e - n * r) * f),
      this
    );
  }
  transpose() {
    let t;
    const e = this.elements;
    return (
      (t = e[1]),
      (e[1] = e[3]),
      (e[3] = t),
      (t = e[2]),
      (e[2] = e[6]),
      (e[6] = t),
      (t = e[5]),
      (e[5] = e[7]),
      (e[7] = t),
      this
    );
  }
  getNormalMatrix(t) {
    return this.setFromMatrix4(t).invert().transpose();
  }
  transposeIntoArray(t) {
    const e = this.elements;
    return (
      (t[0] = e[0]),
      (t[1] = e[3]),
      (t[2] = e[6]),
      (t[3] = e[1]),
      (t[4] = e[4]),
      (t[5] = e[7]),
      (t[6] = e[2]),
      (t[7] = e[5]),
      (t[8] = e[8]),
      this
    );
  }
  setUvTransform(t, e, n, i, r, s, a) {
    const o = Math.cos(r),
      l = Math.sin(r);
    return (
      this.set(n * o, n * l, -n * (o * s + l * a) + s + t, -i * l, i * o, -i * (-l * s + o * a) + a + e, 0, 0, 1),
      this
    );
  }
  scale(t, e) {
    return (this.premultiply(an.makeScale(t, e)), this);
  }
  rotate(t) {
    return (this.premultiply(an.makeRotation(-t)), this);
  }
  translate(t, e) {
    return (this.premultiply(an.makeTranslation(t, e)), this);
  }
  makeTranslation(t, e) {
    return (t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1), this);
  }
  makeRotation(t) {
    const e = Math.cos(t),
      n = Math.sin(t);
    return (this.set(e, -n, 0, n, e, 0, 0, 0, 1), this);
  }
  makeScale(t, e) {
    return (this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this);
  }
  equals(t) {
    const e = this.elements,
      n = t.elements;
    for (let t = 0; t < 9; t++) if (e[t] !== n[t]) return !1;
    return !0;
  }
  fromArray(t, e = 0) {
    for (let n = 0; n < 9; n++) this.elements[n] = t[n + e];
    return this;
  }
  toArray(t = [], e = 0) {
    const n = this.elements;
    return (
      (t[e] = n[0]),
      (t[e + 1] = n[1]),
      (t[e + 2] = n[2]),
      (t[e + 3] = n[3]),
      (t[e + 4] = n[4]),
      (t[e + 5] = n[5]),
      (t[e + 6] = n[6]),
      (t[e + 7] = n[7]),
      (t[e + 8] = n[8]),
      t
    );
  }
  clone() {
    return new this.constructor().fromArray(this.elements);
  }
}
const an = new sn();
function on(t) {
  return document.createElementNS('http://www.w3.org/1999/xhtml', t);
}
const ln = {};
function un(t) {
  t in ln || ((ln[t] = !0), console.warn(t));
}
const hn = new sn().set(
    0.4123908,
    0.3575843,
    0.1804808,
    0.212639,
    0.7151687,
    0.0721923,
    0.0193308,
    0.1191948,
    0.9505322
  ),
  cn = new sn().set(
    3.2409699,
    -1.5373832,
    -0.4986108,
    -0.9692436,
    1.8759675,
    0.0415551,
    0.0556301,
    -0.203977,
    1.0569715
  );
function dn() {
  const t = {
      enabled: !0,
      workingColorSpace: Re,
      spaces: {},
      convert: function (t, e, n) {
        return !1 !== this.enabled && e !== n && e && n
          ? (this.spaces[e].transfer === ke && ((t.r = fn(t.r)), (t.g = fn(t.g)), (t.b = fn(t.b))),
            this.spaces[e].primaries !== this.spaces[n].primaries &&
              (t.applyMatrix3(this.spaces[e].toXYZ), t.applyMatrix3(this.spaces[n].fromXYZ)),
            this.spaces[n].transfer === ke && ((t.r = mn(t.r)), (t.g = mn(t.g)), (t.b = mn(t.b))),
            t)
          : t;
      },
      workingToColorSpace: function (t, e) {
        return this.convert(t, this.workingColorSpace, e);
      },
      colorSpaceToWorking: function (t, e) {
        return this.convert(t, e, this.workingColorSpace);
      },
      getPrimaries: function (t) {
        return this.spaces[t].primaries;
      },
      getTransfer: function (t) {
        return '' === t ? Oe : this.spaces[t].transfer;
      },
      getLuminanceCoefficients: function (t, e = this.workingColorSpace) {
        return t.fromArray(this.spaces[e].luminanceCoefficients);
      },
      define: function (t) {
        Object.assign(this.spaces, t);
      },
      _getMatrix: function (t, e, n) {
        return t.copy(this.spaces[e].toXYZ).multiply(this.spaces[n].fromXYZ);
      },
      _getDrawingBufferColorSpace: function (t) {
        return this.spaces[t].outputColorSpaceConfig.drawingBufferColorSpace;
      },
      _getUnpackColorSpace: function (t = this.workingColorSpace) {
        return this.spaces[t].workingColorSpaceConfig.unpackColorSpace;
      },
      fromWorkingColorSpace: function (e, n) {
        return (
          un('THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().'),
          t.workingToColorSpace(e, n)
        );
      },
      toWorkingColorSpace: function (e, n) {
        return (
          un('THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().'),
          t.colorSpaceToWorking(e, n)
        );
      },
    },
    e = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06],
    n = [0.2126, 0.7152, 0.0722],
    i = [0.3127, 0.329];
  return (
    t.define({
      [Re]: {
        primaries: e,
        whitePoint: i,
        transfer: Oe,
        toXYZ: hn,
        fromXYZ: cn,
        luminanceCoefficients: n,
        workingColorSpaceConfig: { unpackColorSpace: ze },
        outputColorSpaceConfig: { drawingBufferColorSpace: ze },
      },
      [ze]: {
        primaries: e,
        whitePoint: i,
        transfer: ke,
        toXYZ: hn,
        fromXYZ: cn,
        luminanceCoefficients: n,
        outputColorSpaceConfig: { drawingBufferColorSpace: ze },
      },
    }),
    t
  );
}
const pn = dn();
function fn(t) {
  return t < 0.04045 ? 0.0773993808 * t : Math.pow(0.9478672986 * t + 0.0521327014, 2.4);
}
function mn(t) {
  return t < 0.0031308 ? 12.92 * t : 1.055 * Math.pow(t, 0.41666) - 0.055;
}
let gn;
class yn {
  static getDataURL(t, e = 'image/png') {
    if (/^data:/i.test(t.src)) return t.src;
    if ('undefined' == typeof HTMLCanvasElement) return t.src;
    let n;
    if (t instanceof HTMLCanvasElement) n = t;
    else {
      (void 0 === gn && (gn = on('canvas')), (gn.width = t.width), (gn.height = t.height));
      const e = gn.getContext('2d');
      (t instanceof ImageData ? e.putImageData(t, 0, 0) : e.drawImage(t, 0, 0, t.width, t.height), (n = gn));
    }
    return n.toDataURL(e);
  }
  static sRGBToLinear(t) {
    if (
      ('undefined' != typeof HTMLImageElement && t instanceof HTMLImageElement) ||
      ('undefined' != typeof HTMLCanvasElement && t instanceof HTMLCanvasElement) ||
      ('undefined' != typeof ImageBitmap && t instanceof ImageBitmap)
    ) {
      const e = on('canvas');
      ((e.width = t.width), (e.height = t.height));
      const n = e.getContext('2d');
      n.drawImage(t, 0, 0, t.width, t.height);
      const i = n.getImageData(0, 0, t.width, t.height),
        r = i.data;
      for (let t = 0; t < r.length; t++) r[t] = 255 * fn(r[t] / 255);
      return (n.putImageData(i, 0, 0), e);
    }
    if (t.data) {
      const e = t.data.slice(0);
      for (let t = 0; t < e.length; t++)
        e instanceof Uint8Array || e instanceof Uint8ClampedArray
          ? (e[t] = Math.floor(255 * fn(e[t] / 255)))
          : (e[t] = fn(e[t]));
      return { data: e, width: t.width, height: t.height };
    }
    return (
      console.warn('THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.'),
      t
    );
  }
}
let vn = 0;
class xn {
  constructor(t = null) {
    ((this.isSource = !0),
      Object.defineProperty(this, 'id', { value: vn++ }),
      (this.uuid = Ge()),
      (this.data = t),
      (this.dataReady = !0),
      (this.version = 0));
  }
  getSize(t) {
    const e = this.data;
    return (
      e instanceof HTMLVideoElement
        ? t.set(e.videoWidth, e.videoHeight)
        : null !== e
          ? t.set(e.width, e.height, e.depth || 0)
          : t.set(0, 0, 0),
      t
    );
  }
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t;
    if (!e && void 0 !== t.images[this.uuid]) return t.images[this.uuid];
    const n = { uuid: this.uuid, url: '' },
      i = this.data;
    if (null !== i) {
      let t;
      if (Array.isArray(i)) {
        t = [];
        for (let e = 0, n = i.length; e < n; e++) i[e].isDataTexture ? t.push(bn(i[e].image)) : t.push(bn(i[e]));
      } else t = bn(i);
      n.url = t;
    }
    return (e || (t.images[this.uuid] = n), n);
  }
}
function bn(t) {
  return ('undefined' != typeof HTMLImageElement && t instanceof HTMLImageElement) ||
    ('undefined' != typeof HTMLCanvasElement && t instanceof HTMLCanvasElement) ||
    ('undefined' != typeof ImageBitmap && t instanceof ImageBitmap)
    ? yn.getDataURL(t)
    : t.data
      ? { data: Array.from(t.data), width: t.width, height: t.height, type: t.data.constructor.name }
      : (console.warn('THREE.Texture: Unable to serialize Texture.'), {});
}
let wn = 0;
const _n = new en();
class Mn extends Ve {
  constructor(
    t = Mn.DEFAULT_IMAGE,
    e = Mn.DEFAULT_MAPPING,
    n = 1001,
    i = 1001,
    r = 1006,
    s = 1008,
    a = 1023,
    o = 1009,
    l = Mn.DEFAULT_ANISOTROPY,
    u = ''
  ) {
    (super(),
      (this.isTexture = !0),
      Object.defineProperty(this, 'id', { value: wn++ }),
      (this.uuid = Ge()),
      (this.name = ''),
      (this.source = new xn(t)),
      (this.mipmaps = []),
      (this.mapping = e),
      (this.channel = 0),
      (this.wrapS = n),
      (this.wrapT = i),
      (this.magFilter = r),
      (this.minFilter = s),
      (this.anisotropy = l),
      (this.format = a),
      (this.internalFormat = null),
      (this.type = o),
      (this.offset = new Ke(0, 0)),
      (this.repeat = new Ke(1, 1)),
      (this.center = new Ke(0, 0)),
      (this.rotation = 0),
      (this.matrixAutoUpdate = !0),
      (this.matrix = new sn()),
      (this.generateMipmaps = !0),
      (this.premultiplyAlpha = !1),
      (this.flipY = !0),
      (this.unpackAlignment = 4),
      (this.colorSpace = u),
      (this.userData = {}),
      (this.updateRanges = []),
      (this.version = 0),
      (this.onUpdate = null),
      (this.renderTarget = null),
      (this.isRenderTargetTexture = !1),
      (this.isArrayTexture = !!(t && t.depth && t.depth > 1)),
      (this.pmremVersion = 0));
  }
  get width() {
    return this.source.getSize(_n).x;
  }
  get height() {
    return this.source.getSize(_n).y;
  }
  get depth() {
    return this.source.getSize(_n).z;
  }
  get image() {
    return this.source.data;
  }
  set image(t = null) {
    this.source.data = t;
  }
  updateMatrix() {
    this.matrix.setUvTransform(
      this.offset.x,
      this.offset.y,
      this.repeat.x,
      this.repeat.y,
      this.rotation,
      this.center.x,
      this.center.y
    );
  }
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    return (
      (this.name = t.name),
      (this.source = t.source),
      (this.mipmaps = t.mipmaps.slice(0)),
      (this.mapping = t.mapping),
      (this.channel = t.channel),
      (this.wrapS = t.wrapS),
      (this.wrapT = t.wrapT),
      (this.magFilter = t.magFilter),
      (this.minFilter = t.minFilter),
      (this.anisotropy = t.anisotropy),
      (this.format = t.format),
      (this.internalFormat = t.internalFormat),
      (this.type = t.type),
      this.offset.copy(t.offset),
      this.repeat.copy(t.repeat),
      this.center.copy(t.center),
      (this.rotation = t.rotation),
      (this.matrixAutoUpdate = t.matrixAutoUpdate),
      this.matrix.copy(t.matrix),
      (this.generateMipmaps = t.generateMipmaps),
      (this.premultiplyAlpha = t.premultiplyAlpha),
      (this.flipY = t.flipY),
      (this.unpackAlignment = t.unpackAlignment),
      (this.colorSpace = t.colorSpace),
      (this.renderTarget = t.renderTarget),
      (this.isRenderTargetTexture = t.isRenderTargetTexture),
      (this.isArrayTexture = t.isArrayTexture),
      (this.userData = JSON.parse(JSON.stringify(t.userData))),
      (this.needsUpdate = !0),
      this
    );
  }
  setValues(t) {
    for (const e in t) {
      const n = t[e];
      if (void 0 === n) {
        console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);
        continue;
      }
      const i = this[e];
      void 0 !== i
        ? (i && n && i.isVector2 && n.isVector2) ||
          (i && n && i.isVector3 && n.isVector3) ||
          (i && n && i.isMatrix3 && n.isMatrix3)
          ? i.copy(n)
          : (this[e] = n)
        : console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);
    }
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t;
    if (!e && void 0 !== t.textures[this.uuid]) return t.textures[this.uuid];
    const n = {
      metadata: { version: 4.7, type: 'Texture', generator: 'Texture.toJSON' },
      uuid: this.uuid,
      name: this.name,
      image: this.source.toJSON(t).uuid,
      mapping: this.mapping,
      channel: this.channel,
      repeat: [this.repeat.x, this.repeat.y],
      offset: [this.offset.x, this.offset.y],
      center: [this.center.x, this.center.y],
      rotation: this.rotation,
      wrap: [this.wrapS, this.wrapT],
      format: this.format,
      internalFormat: this.internalFormat,
      type: this.type,
      colorSpace: this.colorSpace,
      minFilter: this.minFilter,
      magFilter: this.magFilter,
      anisotropy: this.anisotropy,
      flipY: this.flipY,
      generateMipmaps: this.generateMipmaps,
      premultiplyAlpha: this.premultiplyAlpha,
      unpackAlignment: this.unpackAlignment,
    };
    return (Object.keys(this.userData).length > 0 && (n.userData = this.userData), e || (t.textures[this.uuid] = n), n);
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
  transformUv(t) {
    if (300 !== this.mapping) return t;
    if ((t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1))
      switch (this.wrapS) {
        case 1e3:
          t.x = t.x - Math.floor(t.x);
          break;
        case Ce:
          t.x = t.x < 0 ? 0 : 1;
          break;
        case 1002:
          1 === Math.abs(Math.floor(t.x) % 2) ? (t.x = Math.ceil(t.x) - t.x) : (t.x = t.x - Math.floor(t.x));
      }
    if (t.y < 0 || t.y > 1)
      switch (this.wrapT) {
        case 1e3:
          t.y = t.y - Math.floor(t.y);
          break;
        case Ce:
          t.y = t.y < 0 ? 0 : 1;
          break;
        case 1002:
          1 === Math.abs(Math.floor(t.y) % 2) ? (t.y = Math.ceil(t.y) - t.y) : (t.y = t.y - Math.floor(t.y));
      }
    return (this.flipY && (t.y = 1 - t.y), t);
  }
  set needsUpdate(t) {
    !0 === t && (this.version++, (this.source.needsUpdate = !0));
  }
  set needsPMREMUpdate(t) {
    !0 === t && this.pmremVersion++;
  }
}
((Mn.DEFAULT_IMAGE = null), (Mn.DEFAULT_MAPPING = 300), (Mn.DEFAULT_ANISOTROPY = 1));
class Sn {
  constructor(t = 0, e = 0, n = 0, i = 1) {
    ((Sn.prototype.isVector4 = !0), (this.x = t), (this.y = e), (this.z = n), (this.w = i));
  }
  get width() {
    return this.z;
  }
  set width(t) {
    this.z = t;
  }
  get height() {
    return this.w;
  }
  set height(t) {
    this.w = t;
  }
  set(t, e, n, i) {
    return ((this.x = t), (this.y = e), (this.z = n), (this.w = i), this);
  }
  setScalar(t) {
    return ((this.x = t), (this.y = t), (this.z = t), (this.w = t), this);
  }
  setX(t) {
    return ((this.x = t), this);
  }
  setY(t) {
    return ((this.y = t), this);
  }
  setZ(t) {
    return ((this.z = t), this);
  }
  setW(t) {
    return ((this.w = t), this);
  }
  setComponent(t, e) {
    switch (t) {
      case 0:
        this.x = e;
        break;
      case 1:
        this.y = e;
        break;
      case 2:
        this.z = e;
        break;
      case 3:
        this.w = e;
        break;
      default:
        throw new Error('index is out of range: ' + t);
    }
    return this;
  }
  getComponent(t) {
    switch (t) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      case 2:
        return this.z;
      case 3:
        return this.w;
      default:
        throw new Error('index is out of range: ' + t);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y, this.z, this.w);
  }
  copy(t) {
    return ((this.x = t.x), (this.y = t.y), (this.z = t.z), (this.w = void 0 !== t.w ? t.w : 1), this);
  }
  add(t) {
    return ((this.x += t.x), (this.y += t.y), (this.z += t.z), (this.w += t.w), this);
  }
  addScalar(t) {
    return ((this.x += t), (this.y += t), (this.z += t), (this.w += t), this);
  }
  addVectors(t, e) {
    return ((this.x = t.x + e.x), (this.y = t.y + e.y), (this.z = t.z + e.z), (this.w = t.w + e.w), this);
  }
  addScaledVector(t, e) {
    return ((this.x += t.x * e), (this.y += t.y * e), (this.z += t.z * e), (this.w += t.w * e), this);
  }
  sub(t) {
    return ((this.x -= t.x), (this.y -= t.y), (this.z -= t.z), (this.w -= t.w), this);
  }
  subScalar(t) {
    return ((this.x -= t), (this.y -= t), (this.z -= t), (this.w -= t), this);
  }
  subVectors(t, e) {
    return ((this.x = t.x - e.x), (this.y = t.y - e.y), (this.z = t.z - e.z), (this.w = t.w - e.w), this);
  }
  multiply(t) {
    return ((this.x *= t.x), (this.y *= t.y), (this.z *= t.z), (this.w *= t.w), this);
  }
  multiplyScalar(t) {
    return ((this.x *= t), (this.y *= t), (this.z *= t), (this.w *= t), this);
  }
  applyMatrix4(t) {
    const e = this.x,
      n = this.y,
      i = this.z,
      r = this.w,
      s = t.elements;
    return (
      (this.x = s[0] * e + s[4] * n + s[8] * i + s[12] * r),
      (this.y = s[1] * e + s[5] * n + s[9] * i + s[13] * r),
      (this.z = s[2] * e + s[6] * n + s[10] * i + s[14] * r),
      (this.w = s[3] * e + s[7] * n + s[11] * i + s[15] * r),
      this
    );
  }
  divide(t) {
    return ((this.x /= t.x), (this.y /= t.y), (this.z /= t.z), (this.w /= t.w), this);
  }
  divideScalar(t) {
    return this.multiplyScalar(1 / t);
  }
  setAxisAngleFromQuaternion(t) {
    this.w = 2 * Math.acos(t.w);
    const e = Math.sqrt(1 - t.w * t.w);
    return (
      e < 1e-4
        ? ((this.x = 1), (this.y = 0), (this.z = 0))
        : ((this.x = t.x / e), (this.y = t.y / e), (this.z = t.z / e)),
      this
    );
  }
  setAxisAngleFromRotationMatrix(t) {
    let e, n, i, r;
    const s = 0.01,
      a = 0.1,
      o = t.elements,
      l = o[0],
      u = o[4],
      h = o[8],
      c = o[1],
      d = o[5],
      p = o[9],
      f = o[2],
      m = o[6],
      g = o[10];
    if (Math.abs(u - c) < s && Math.abs(h - f) < s && Math.abs(p - m) < s) {
      if (Math.abs(u + c) < a && Math.abs(h + f) < a && Math.abs(p + m) < a && Math.abs(l + d + g - 3) < a)
        return (this.set(1, 0, 0, 0), this);
      e = Math.PI;
      const t = (l + 1) / 2,
        o = (d + 1) / 2,
        y = (g + 1) / 2,
        v = (u + c) / 4,
        x = (h + f) / 4,
        b = (p + m) / 4;
      return (
        t > o && t > y
          ? t < s
            ? ((n = 0), (i = 0.707106781), (r = 0.707106781))
            : ((n = Math.sqrt(t)), (i = v / n), (r = x / n))
          : o > y
            ? o < s
              ? ((n = 0.707106781), (i = 0), (r = 0.707106781))
              : ((i = Math.sqrt(o)), (n = v / i), (r = b / i))
            : y < s
              ? ((n = 0.707106781), (i = 0.707106781), (r = 0))
              : ((r = Math.sqrt(y)), (n = x / r), (i = b / r)),
        this.set(n, i, r, e),
        this
      );
    }
    let y = Math.sqrt((m - p) * (m - p) + (h - f) * (h - f) + (c - u) * (c - u));
    return (
      Math.abs(y) < 0.001 && (y = 1),
      (this.x = (m - p) / y),
      (this.y = (h - f) / y),
      (this.z = (c - u) / y),
      (this.w = Math.acos((l + d + g - 1) / 2)),
      this
    );
  }
  setFromMatrixPosition(t) {
    const e = t.elements;
    return ((this.x = e[12]), (this.y = e[13]), (this.z = e[14]), (this.w = e[15]), this);
  }
  min(t) {
    return (
      (this.x = Math.min(this.x, t.x)),
      (this.y = Math.min(this.y, t.y)),
      (this.z = Math.min(this.z, t.z)),
      (this.w = Math.min(this.w, t.w)),
      this
    );
  }
  max(t) {
    return (
      (this.x = Math.max(this.x, t.x)),
      (this.y = Math.max(this.y, t.y)),
      (this.z = Math.max(this.z, t.z)),
      (this.w = Math.max(this.w, t.w)),
      this
    );
  }
  clamp(t, e) {
    return (
      (this.x = Xe(this.x, t.x, e.x)),
      (this.y = Xe(this.y, t.y, e.y)),
      (this.z = Xe(this.z, t.z, e.z)),
      (this.w = Xe(this.w, t.w, e.w)),
      this
    );
  }
  clampScalar(t, e) {
    return (
      (this.x = Xe(this.x, t, e)),
      (this.y = Xe(this.y, t, e)),
      (this.z = Xe(this.z, t, e)),
      (this.w = Xe(this.w, t, e)),
      this
    );
  }
  clampLength(t, e) {
    const n = this.length();
    return this.divideScalar(n || 1).multiplyScalar(Xe(n, t, e));
  }
  floor() {
    return (
      (this.x = Math.floor(this.x)),
      (this.y = Math.floor(this.y)),
      (this.z = Math.floor(this.z)),
      (this.w = Math.floor(this.w)),
      this
    );
  }
  ceil() {
    return (
      (this.x = Math.ceil(this.x)),
      (this.y = Math.ceil(this.y)),
      (this.z = Math.ceil(this.z)),
      (this.w = Math.ceil(this.w)),
      this
    );
  }
  round() {
    return (
      (this.x = Math.round(this.x)),
      (this.y = Math.round(this.y)),
      (this.z = Math.round(this.z)),
      (this.w = Math.round(this.w)),
      this
    );
  }
  roundToZero() {
    return (
      (this.x = Math.trunc(this.x)),
      (this.y = Math.trunc(this.y)),
      (this.z = Math.trunc(this.z)),
      (this.w = Math.trunc(this.w)),
      this
    );
  }
  negate() {
    return ((this.x = -this.x), (this.y = -this.y), (this.z = -this.z), (this.w = -this.w), this);
  }
  dot(t) {
    return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  setLength(t) {
    return this.normalize().multiplyScalar(t);
  }
  lerp(t, e) {
    return (
      (this.x += (t.x - this.x) * e),
      (this.y += (t.y - this.y) * e),
      (this.z += (t.z - this.z) * e),
      (this.w += (t.w - this.w) * e),
      this
    );
  }
  lerpVectors(t, e, n) {
    return (
      (this.x = t.x + (e.x - t.x) * n),
      (this.y = t.y + (e.y - t.y) * n),
      (this.z = t.z + (e.z - t.z) * n),
      (this.w = t.w + (e.w - t.w) * n),
      this
    );
  }
  equals(t) {
    return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
  }
  fromArray(t, e = 0) {
    return ((this.x = t[e]), (this.y = t[e + 1]), (this.z = t[e + 2]), (this.w = t[e + 3]), this);
  }
  toArray(t = [], e = 0) {
    return ((t[e] = this.x), (t[e + 1] = this.y), (t[e + 2] = this.z), (t[e + 3] = this.w), t);
  }
  fromBufferAttribute(t, e) {
    return ((this.x = t.getX(e)), (this.y = t.getY(e)), (this.z = t.getZ(e)), (this.w = t.getW(e)), this);
  }
  random() {
    return (
      (this.x = Math.random()),
      (this.y = Math.random()),
      (this.z = Math.random()),
      (this.w = Math.random()),
      this
    );
  }
  *[Symbol.iterator]() {
    (yield this.x, yield this.y, yield this.z, yield this.w);
  }
}
class Tn extends Ve {
  constructor(t = 1, e = 1, n = {}) {
    (super(),
      (n = Object.assign(
        {
          generateMipmaps: !1,
          internalFormat: null,
          minFilter: Ie,
          depthBuffer: !0,
          stencilBuffer: !1,
          resolveDepthBuffer: !0,
          resolveStencilBuffer: !0,
          depthTexture: null,
          samples: 0,
          count: 1,
          depth: 1,
          multiview: !1,
        },
        n
      )),
      (this.isRenderTarget = !0),
      (this.width = t),
      (this.height = e),
      (this.depth = n.depth),
      (this.scissor = new Sn(0, 0, t, e)),
      (this.scissorTest = !1),
      (this.viewport = new Sn(0, 0, t, e)));
    const i = { width: t, height: e, depth: n.depth },
      r = new Mn(i);
    this.textures = [];
    const s = n.count;
    for (let t = 0; t < s; t++)
      ((this.textures[t] = r.clone()),
        (this.textures[t].isRenderTargetTexture = !0),
        (this.textures[t].renderTarget = this));
    (this._setTextureOptions(n),
      (this.depthBuffer = n.depthBuffer),
      (this.stencilBuffer = n.stencilBuffer),
      (this.resolveDepthBuffer = n.resolveDepthBuffer),
      (this.resolveStencilBuffer = n.resolveStencilBuffer),
      (this._depthTexture = null),
      (this.depthTexture = n.depthTexture),
      (this.samples = n.samples),
      (this.multiview = n.multiview));
  }
  _setTextureOptions(t = {}) {
    const e = { minFilter: Ie, generateMipmaps: !1, flipY: !1, internalFormat: null };
    (void 0 !== t.mapping && (e.mapping = t.mapping),
      void 0 !== t.wrapS && (e.wrapS = t.wrapS),
      void 0 !== t.wrapT && (e.wrapT = t.wrapT),
      void 0 !== t.wrapR && (e.wrapR = t.wrapR),
      void 0 !== t.magFilter && (e.magFilter = t.magFilter),
      void 0 !== t.minFilter && (e.minFilter = t.minFilter),
      void 0 !== t.format && (e.format = t.format),
      void 0 !== t.type && (e.type = t.type),
      void 0 !== t.anisotropy && (e.anisotropy = t.anisotropy),
      void 0 !== t.colorSpace && (e.colorSpace = t.colorSpace),
      void 0 !== t.flipY && (e.flipY = t.flipY),
      void 0 !== t.generateMipmaps && (e.generateMipmaps = t.generateMipmaps),
      void 0 !== t.internalFormat && (e.internalFormat = t.internalFormat));
    for (let t = 0; t < this.textures.length; t++) {
      this.textures[t].setValues(e);
    }
  }
  get texture() {
    return this.textures[0];
  }
  set texture(t) {
    this.textures[0] = t;
  }
  set depthTexture(t) {
    (null !== this._depthTexture && (this._depthTexture.renderTarget = null),
      null !== t && (t.renderTarget = this),
      (this._depthTexture = t));
  }
  get depthTexture() {
    return this._depthTexture;
  }
  setSize(t, e, n = 1) {
    if (this.width !== t || this.height !== e || this.depth !== n) {
      ((this.width = t), (this.height = e), (this.depth = n));
      for (let i = 0, r = this.textures.length; i < r; i++)
        ((this.textures[i].image.width = t),
          (this.textures[i].image.height = e),
          (this.textures[i].image.depth = n),
          (this.textures[i].isArrayTexture = this.textures[i].image.depth > 1));
      this.dispose();
    }
    (this.viewport.set(0, 0, t, e), this.scissor.set(0, 0, t, e));
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    ((this.width = t.width),
      (this.height = t.height),
      (this.depth = t.depth),
      this.scissor.copy(t.scissor),
      (this.scissorTest = t.scissorTest),
      this.viewport.copy(t.viewport),
      (this.textures.length = 0));
    for (let e = 0, n = t.textures.length; e < n; e++) {
      ((this.textures[e] = t.textures[e].clone()),
        (this.textures[e].isRenderTargetTexture = !0),
        (this.textures[e].renderTarget = this));
      const n = Object.assign({}, t.textures[e].image);
      this.textures[e].source = new xn(n);
    }
    return (
      (this.depthBuffer = t.depthBuffer),
      (this.stencilBuffer = t.stencilBuffer),
      (this.resolveDepthBuffer = t.resolveDepthBuffer),
      (this.resolveStencilBuffer = t.resolveStencilBuffer),
      null !== t.depthTexture && (this.depthTexture = t.depthTexture.clone()),
      (this.samples = t.samples),
      this
    );
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
}
class Nn extends Mn {
  constructor(t = null, e = 1, n = 1, i = 1) {
    (super(null),
      (this.isDataArrayTexture = !0),
      (this.image = { data: t, width: e, height: n, depth: i }),
      (this.magFilter = Pe),
      (this.minFilter = Pe),
      (this.wrapR = Ce),
      (this.generateMipmaps = !1),
      (this.flipY = !1),
      (this.unpackAlignment = 1),
      (this.layerUpdates = new Set()));
  }
  addLayerUpdate(t) {
    this.layerUpdates.add(t);
  }
  clearLayerUpdates() {
    this.layerUpdates.clear();
  }
}
class An {
  constructor(t = new en(1 / 0, 1 / 0, 1 / 0), e = new en(-1 / 0, -1 / 0, -1 / 0)) {
    ((this.isBox3 = !0), (this.min = t), (this.max = e));
  }
  set(t, e) {
    return (this.min.copy(t), this.max.copy(e), this);
  }
  setFromArray(t) {
    this.makeEmpty();
    for (let e = 0, n = t.length; e < n; e += 3) this.expandByPoint(Cn.fromArray(t, e));
    return this;
  }
  setFromBufferAttribute(t) {
    this.makeEmpty();
    for (let e = 0, n = t.count; e < n; e++) this.expandByPoint(Cn.fromBufferAttribute(t, e));
    return this;
  }
  setFromPoints(t) {
    this.makeEmpty();
    for (let e = 0, n = t.length; e < n; e++) this.expandByPoint(t[e]);
    return this;
  }
  setFromCenterAndSize(t, e) {
    const n = Cn.copy(e).multiplyScalar(0.5);
    return (this.min.copy(t).sub(n), this.max.copy(t).add(n), this);
  }
  setFromObject(t, e = !1) {
    return (this.makeEmpty(), this.expandByObject(t, e));
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    return (this.min.copy(t.min), this.max.copy(t.max), this);
  }
  makeEmpty() {
    return ((this.min.x = this.min.y = this.min.z = 1 / 0), (this.max.x = this.max.y = this.max.z = -1 / 0), this);
  }
  isEmpty() {
    return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
  }
  getCenter(t) {
    return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(0.5);
  }
  getSize(t) {
    return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min);
  }
  expandByPoint(t) {
    return (this.min.min(t), this.max.max(t), this);
  }
  expandByVector(t) {
    return (this.min.sub(t), this.max.add(t), this);
  }
  expandByScalar(t) {
    return (this.min.addScalar(-t), this.max.addScalar(t), this);
  }
  expandByObject(t, e = !1) {
    t.updateWorldMatrix(!1, !1);
    const n = t.geometry;
    if (void 0 !== n) {
      const i = n.getAttribute('position');
      if (!0 === e && void 0 !== i && !0 !== t.isInstancedMesh)
        for (let e = 0, n = i.count; e < n; e++)
          (!0 === t.isMesh ? t.getVertexPosition(e, Cn) : Cn.fromBufferAttribute(i, e),
            Cn.applyMatrix4(t.matrixWorld),
            this.expandByPoint(Cn));
      else
        (void 0 !== t.boundingBox
          ? (null === t.boundingBox && t.computeBoundingBox(), Pn.copy(t.boundingBox))
          : (null === n.boundingBox && n.computeBoundingBox(), Pn.copy(n.boundingBox)),
          Pn.applyMatrix4(t.matrixWorld),
          this.union(Pn));
    }
    const i = t.children;
    for (let t = 0, n = i.length; t < n; t++) this.expandByObject(i[t], e);
    return this;
  }
  containsPoint(t) {
    return (
      t.x >= this.min.x &&
      t.x <= this.max.x &&
      t.y >= this.min.y &&
      t.y <= this.max.y &&
      t.z >= this.min.z &&
      t.z <= this.max.z
    );
  }
  containsBox(t) {
    return (
      this.min.x <= t.min.x &&
      t.max.x <= this.max.x &&
      this.min.y <= t.min.y &&
      t.max.y <= this.max.y &&
      this.min.z <= t.min.z &&
      t.max.z <= this.max.z
    );
  }
  getParameter(t, e) {
    return e.set(
      (t.x - this.min.x) / (this.max.x - this.min.x),
      (t.y - this.min.y) / (this.max.y - this.min.y),
      (t.z - this.min.z) / (this.max.z - this.min.z)
    );
  }
  intersectsBox(t) {
    return (
      t.max.x >= this.min.x &&
      t.min.x <= this.max.x &&
      t.max.y >= this.min.y &&
      t.min.y <= this.max.y &&
      t.max.z >= this.min.z &&
      t.min.z <= this.max.z
    );
  }
  intersectsSphere(t) {
    return (this.clampPoint(t.center, Cn), Cn.distanceToSquared(t.center) <= t.radius * t.radius);
  }
  intersectsPlane(t) {
    let e, n;
    return (
      t.normal.x > 0
        ? ((e = t.normal.x * this.min.x), (n = t.normal.x * this.max.x))
        : ((e = t.normal.x * this.max.x), (n = t.normal.x * this.min.x)),
      t.normal.y > 0
        ? ((e += t.normal.y * this.min.y), (n += t.normal.y * this.max.y))
        : ((e += t.normal.y * this.max.y), (n += t.normal.y * this.min.y)),
      t.normal.z > 0
        ? ((e += t.normal.z * this.min.z), (n += t.normal.z * this.max.z))
        : ((e += t.normal.z * this.max.z), (n += t.normal.z * this.min.z)),
      e <= -t.constant && n >= -t.constant
    );
  }
  intersectsTriangle(t) {
    if (this.isEmpty()) return !1;
    (this.getCenter(Dn),
      Fn.subVectors(this.max, Dn),
      In.subVectors(t.a, Dn),
      zn.subVectors(t.b, Dn),
      Rn.subVectors(t.c, Dn),
      On.subVectors(zn, In),
      kn.subVectors(Rn, zn),
      Ln.subVectors(In, Rn));
    let e = [
      0,
      -On.z,
      On.y,
      0,
      -kn.z,
      kn.y,
      0,
      -Ln.z,
      Ln.y,
      On.z,
      0,
      -On.x,
      kn.z,
      0,
      -kn.x,
      Ln.z,
      0,
      -Ln.x,
      -On.y,
      On.x,
      0,
      -kn.y,
      kn.x,
      0,
      -Ln.y,
      Ln.x,
      0,
    ];
    return (
      !!Vn(e, In, zn, Rn, Fn) &&
      ((e = [1, 0, 0, 0, 1, 0, 0, 0, 1]),
      !!Vn(e, In, zn, Rn, Fn) && (Bn.crossVectors(On, kn), (e = [Bn.x, Bn.y, Bn.z]), Vn(e, In, zn, Rn, Fn)))
    );
  }
  clampPoint(t, e) {
    return e.copy(t).clamp(this.min, this.max);
  }
  distanceToPoint(t) {
    return this.clampPoint(t, Cn).distanceTo(t);
  }
  getBoundingSphere(t) {
    return (
      this.isEmpty() ? t.makeEmpty() : (this.getCenter(t.center), (t.radius = 0.5 * this.getSize(Cn).length())),
      t
    );
  }
  intersect(t) {
    return (this.min.max(t.min), this.max.min(t.max), this.isEmpty() && this.makeEmpty(), this);
  }
  union(t) {
    return (this.min.min(t.min), this.max.max(t.max), this);
  }
  applyMatrix4(t) {
    return (
      this.isEmpty() ||
        (En[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t),
        En[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t),
        En[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t),
        En[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t),
        En[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t),
        En[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t),
        En[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t),
        En[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t),
        this.setFromPoints(En)),
      this
    );
  }
  translate(t) {
    return (this.min.add(t), this.max.add(t), this);
  }
  equals(t) {
    return t.min.equals(this.min) && t.max.equals(this.max);
  }
  toJSON() {
    return { min: this.min.toArray(), max: this.max.toArray() };
  }
  fromJSON(t) {
    return (this.min.fromArray(t.min), this.max.fromArray(t.max), this);
  }
}
const En = [new en(), new en(), new en(), new en(), new en(), new en(), new en(), new en()],
  Cn = new en(),
  Pn = new An(),
  In = new en(),
  zn = new en(),
  Rn = new en(),
  On = new en(),
  kn = new en(),
  Ln = new en(),
  Dn = new en(),
  Fn = new en(),
  Bn = new en(),
  Un = new en();
function Vn(t, e, n, i, r) {
  for (let s = 0, a = t.length - 3; s <= a; s += 3) {
    Un.fromArray(t, s);
    const a = r.x * Math.abs(Un.x) + r.y * Math.abs(Un.y) + r.z * Math.abs(Un.z),
      o = e.dot(Un),
      l = n.dot(Un),
      u = i.dot(Un);
    if (Math.max(-Math.max(o, l, u), Math.min(o, l, u)) > a) return !1;
  }
  return !0;
}
const jn = new An(),
  Wn = new en(),
  Hn = new en();
class qn {
  constructor(t = new en(), e = -1) {
    ((this.isSphere = !0), (this.center = t), (this.radius = e));
  }
  set(t, e) {
    return (this.center.copy(t), (this.radius = e), this);
  }
  setFromPoints(t, e) {
    const n = this.center;
    void 0 !== e ? n.copy(e) : jn.setFromPoints(t).getCenter(n);
    let i = 0;
    for (let e = 0, r = t.length; e < r; e++) i = Math.max(i, n.distanceToSquared(t[e]));
    return ((this.radius = Math.sqrt(i)), this);
  }
  copy(t) {
    return (this.center.copy(t.center), (this.radius = t.radius), this);
  }
  isEmpty() {
    return this.radius < 0;
  }
  makeEmpty() {
    return (this.center.set(0, 0, 0), (this.radius = -1), this);
  }
  containsPoint(t) {
    return t.distanceToSquared(this.center) <= this.radius * this.radius;
  }
  distanceToPoint(t) {
    return t.distanceTo(this.center) - this.radius;
  }
  intersectsSphere(t) {
    const e = this.radius + t.radius;
    return t.center.distanceToSquared(this.center) <= e * e;
  }
  intersectsBox(t) {
    return t.intersectsSphere(this);
  }
  intersectsPlane(t) {
    return Math.abs(t.distanceToPoint(this.center)) <= this.radius;
  }
  clampPoint(t, e) {
    const n = this.center.distanceToSquared(t);
    return (
      e.copy(t),
      n > this.radius * this.radius && (e.sub(this.center).normalize(), e.multiplyScalar(this.radius).add(this.center)),
      e
    );
  }
  getBoundingBox(t) {
    return this.isEmpty() ? (t.makeEmpty(), t) : (t.set(this.center, this.center), t.expandByScalar(this.radius), t);
  }
  applyMatrix4(t) {
    return (this.center.applyMatrix4(t), (this.radius = this.radius * t.getMaxScaleOnAxis()), this);
  }
  translate(t) {
    return (this.center.add(t), this);
  }
  expandByPoint(t) {
    if (this.isEmpty()) return (this.center.copy(t), (this.radius = 0), this);
    Wn.subVectors(t, this.center);
    const e = Wn.lengthSq();
    if (e > this.radius * this.radius) {
      const t = Math.sqrt(e),
        n = 0.5 * (t - this.radius);
      (this.center.addScaledVector(Wn, n / t), (this.radius += n));
    }
    return this;
  }
  union(t) {
    return t.isEmpty()
      ? this
      : this.isEmpty()
        ? (this.copy(t), this)
        : (!0 === this.center.equals(t.center)
            ? (this.radius = Math.max(this.radius, t.radius))
            : (Hn.subVectors(t.center, this.center).setLength(t.radius),
              this.expandByPoint(Wn.copy(t.center).add(Hn)),
              this.expandByPoint(Wn.copy(t.center).sub(Hn))),
          this);
  }
  equals(t) {
    return t.center.equals(this.center) && t.radius === this.radius;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  toJSON() {
    return { radius: this.radius, center: this.center.toArray() };
  }
  fromJSON(t) {
    return ((this.radius = t.radius), this.center.fromArray(t.center), this);
  }
}
const Gn = new en(),
  Xn = new en(),
  Yn = new en(),
  Zn = new en(),
  $n = new en(),
  Qn = new en(),
  Jn = new en();
class Kn {
  constructor(t = new en(), e = new en(0, 0, -1)) {
    ((this.origin = t), (this.direction = e));
  }
  set(t, e) {
    return (this.origin.copy(t), this.direction.copy(e), this);
  }
  copy(t) {
    return (this.origin.copy(t.origin), this.direction.copy(t.direction), this);
  }
  at(t, e) {
    return e.copy(this.origin).addScaledVector(this.direction, t);
  }
  lookAt(t) {
    return (this.direction.copy(t).sub(this.origin).normalize(), this);
  }
  recast(t) {
    return (this.origin.copy(this.at(t, Gn)), this);
  }
  closestPointToPoint(t, e) {
    e.subVectors(t, this.origin);
    const n = e.dot(this.direction);
    return n < 0 ? e.copy(this.origin) : e.copy(this.origin).addScaledVector(this.direction, n);
  }
  distanceToPoint(t) {
    return Math.sqrt(this.distanceSqToPoint(t));
  }
  distanceSqToPoint(t) {
    const e = Gn.subVectors(t, this.origin).dot(this.direction);
    return e < 0
      ? this.origin.distanceToSquared(t)
      : (Gn.copy(this.origin).addScaledVector(this.direction, e), Gn.distanceToSquared(t));
  }
  distanceSqToSegment(t, e, n, i) {
    (Xn.copy(t).add(e).multiplyScalar(0.5), Yn.copy(e).sub(t).normalize(), Zn.copy(this.origin).sub(Xn));
    const r = 0.5 * t.distanceTo(e),
      s = -this.direction.dot(Yn),
      a = Zn.dot(this.direction),
      o = -Zn.dot(Yn),
      l = Zn.lengthSq(),
      u = Math.abs(1 - s * s);
    let h, c, d, p;
    if (u > 0)
      if (((h = s * o - a), (c = s * a - o), (p = r * u), h >= 0))
        if (c >= -p)
          if (c <= p) {
            const t = 1 / u;
            ((h *= t), (c *= t), (d = h * (h + s * c + 2 * a) + c * (s * h + c + 2 * o) + l));
          } else ((c = r), (h = Math.max(0, -(s * c + a))), (d = -h * h + c * (c + 2 * o) + l));
        else ((c = -r), (h = Math.max(0, -(s * c + a))), (d = -h * h + c * (c + 2 * o) + l));
      else
        c <= -p
          ? ((h = Math.max(0, -(-s * r + a))),
            (c = h > 0 ? -r : Math.min(Math.max(-r, -o), r)),
            (d = -h * h + c * (c + 2 * o) + l))
          : c <= p
            ? ((h = 0), (c = Math.min(Math.max(-r, -o), r)), (d = c * (c + 2 * o) + l))
            : ((h = Math.max(0, -(s * r + a))),
              (c = h > 0 ? r : Math.min(Math.max(-r, -o), r)),
              (d = -h * h + c * (c + 2 * o) + l));
    else ((c = s > 0 ? -r : r), (h = Math.max(0, -(s * c + a))), (d = -h * h + c * (c + 2 * o) + l));
    return (n && n.copy(this.origin).addScaledVector(this.direction, h), i && i.copy(Xn).addScaledVector(Yn, c), d);
  }
  intersectSphere(t, e) {
    Gn.subVectors(t.center, this.origin);
    const n = Gn.dot(this.direction),
      i = Gn.dot(Gn) - n * n,
      r = t.radius * t.radius;
    if (i > r) return null;
    const s = Math.sqrt(r - i),
      a = n - s,
      o = n + s;
    return o < 0 ? null : a < 0 ? this.at(o, e) : this.at(a, e);
  }
  intersectsSphere(t) {
    return !(t.radius < 0) && this.distanceSqToPoint(t.center) <= t.radius * t.radius;
  }
  distanceToPlane(t) {
    const e = t.normal.dot(this.direction);
    if (0 === e) return 0 === t.distanceToPoint(this.origin) ? 0 : null;
    const n = -(this.origin.dot(t.normal) + t.constant) / e;
    return n >= 0 ? n : null;
  }
  intersectPlane(t, e) {
    const n = this.distanceToPlane(t);
    return null === n ? null : this.at(n, e);
  }
  intersectsPlane(t) {
    const e = t.distanceToPoint(this.origin);
    if (0 === e) return !0;
    return t.normal.dot(this.direction) * e < 0;
  }
  intersectBox(t, e) {
    let n, i, r, s, a, o;
    const l = 1 / this.direction.x,
      u = 1 / this.direction.y,
      h = 1 / this.direction.z,
      c = this.origin;
    return (
      l >= 0
        ? ((n = (t.min.x - c.x) * l), (i = (t.max.x - c.x) * l))
        : ((n = (t.max.x - c.x) * l), (i = (t.min.x - c.x) * l)),
      u >= 0
        ? ((r = (t.min.y - c.y) * u), (s = (t.max.y - c.y) * u))
        : ((r = (t.max.y - c.y) * u), (s = (t.min.y - c.y) * u)),
      n > s || r > i
        ? null
        : ((r > n || isNaN(n)) && (n = r),
          (s < i || isNaN(i)) && (i = s),
          h >= 0
            ? ((a = (t.min.z - c.z) * h), (o = (t.max.z - c.z) * h))
            : ((a = (t.max.z - c.z) * h), (o = (t.min.z - c.z) * h)),
          n > o || a > i
            ? null
            : ((a > n || n != n) && (n = a), (o < i || i != i) && (i = o), i < 0 ? null : this.at(n >= 0 ? n : i, e)))
    );
  }
  intersectsBox(t) {
    return null !== this.intersectBox(t, Gn);
  }
  intersectTriangle(t, e, n, i, r) {
    ($n.subVectors(e, t), Qn.subVectors(n, t), Jn.crossVectors($n, Qn));
    let s,
      a = this.direction.dot(Jn);
    if (a > 0) {
      if (i) return null;
      s = 1;
    } else {
      if (!(a < 0)) return null;
      ((s = -1), (a = -a));
    }
    Zn.subVectors(this.origin, t);
    const o = s * this.direction.dot(Qn.crossVectors(Zn, Qn));
    if (o < 0) return null;
    const l = s * this.direction.dot($n.cross(Zn));
    if (l < 0) return null;
    if (o + l > a) return null;
    const u = -s * Zn.dot(Jn);
    return u < 0 ? null : this.at(u / a, r);
  }
  applyMatrix4(t) {
    return (this.origin.applyMatrix4(t), this.direction.transformDirection(t), this);
  }
  equals(t) {
    return t.origin.equals(this.origin) && t.direction.equals(this.direction);
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
class ti {
  constructor(t, e, n, i, r, s, a, o, l, u, h, c, d, p, f, m) {
    ((ti.prototype.isMatrix4 = !0),
      (this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
      void 0 !== t && this.set(t, e, n, i, r, s, a, o, l, u, h, c, d, p, f, m));
  }
  set(t, e, n, i, r, s, a, o, l, u, h, c, d, p, f, m) {
    const g = this.elements;
    return (
      (g[0] = t),
      (g[4] = e),
      (g[8] = n),
      (g[12] = i),
      (g[1] = r),
      (g[5] = s),
      (g[9] = a),
      (g[13] = o),
      (g[2] = l),
      (g[6] = u),
      (g[10] = h),
      (g[14] = c),
      (g[3] = d),
      (g[7] = p),
      (g[11] = f),
      (g[15] = m),
      this
    );
  }
  identity() {
    return (this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
  }
  clone() {
    return new ti().fromArray(this.elements);
  }
  copy(t) {
    const e = this.elements,
      n = t.elements;
    return (
      (e[0] = n[0]),
      (e[1] = n[1]),
      (e[2] = n[2]),
      (e[3] = n[3]),
      (e[4] = n[4]),
      (e[5] = n[5]),
      (e[6] = n[6]),
      (e[7] = n[7]),
      (e[8] = n[8]),
      (e[9] = n[9]),
      (e[10] = n[10]),
      (e[11] = n[11]),
      (e[12] = n[12]),
      (e[13] = n[13]),
      (e[14] = n[14]),
      (e[15] = n[15]),
      this
    );
  }
  copyPosition(t) {
    const e = this.elements,
      n = t.elements;
    return ((e[12] = n[12]), (e[13] = n[13]), (e[14] = n[14]), this);
  }
  setFromMatrix3(t) {
    const e = t.elements;
    return (this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), this);
  }
  extractBasis(t, e, n) {
    return (t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this);
  }
  makeBasis(t, e, n) {
    return (this.set(t.x, e.x, n.x, 0, t.y, e.y, n.y, 0, t.z, e.z, n.z, 0, 0, 0, 0, 1), this);
  }
  extractRotation(t) {
    const e = this.elements,
      n = t.elements,
      i = 1 / ei.setFromMatrixColumn(t, 0).length(),
      r = 1 / ei.setFromMatrixColumn(t, 1).length(),
      s = 1 / ei.setFromMatrixColumn(t, 2).length();
    return (
      (e[0] = n[0] * i),
      (e[1] = n[1] * i),
      (e[2] = n[2] * i),
      (e[3] = 0),
      (e[4] = n[4] * r),
      (e[5] = n[5] * r),
      (e[6] = n[6] * r),
      (e[7] = 0),
      (e[8] = n[8] * s),
      (e[9] = n[9] * s),
      (e[10] = n[10] * s),
      (e[11] = 0),
      (e[12] = 0),
      (e[13] = 0),
      (e[14] = 0),
      (e[15] = 1),
      this
    );
  }
  makeRotationFromEuler(t) {
    const e = this.elements,
      n = t.x,
      i = t.y,
      r = t.z,
      s = Math.cos(n),
      a = Math.sin(n),
      o = Math.cos(i),
      l = Math.sin(i),
      u = Math.cos(r),
      h = Math.sin(r);
    if ('XYZ' === t.order) {
      const t = s * u,
        n = s * h,
        i = a * u,
        r = a * h;
      ((e[0] = o * u),
        (e[4] = -o * h),
        (e[8] = l),
        (e[1] = n + i * l),
        (e[5] = t - r * l),
        (e[9] = -a * o),
        (e[2] = r - t * l),
        (e[6] = i + n * l),
        (e[10] = s * o));
    } else if ('YXZ' === t.order) {
      const t = o * u,
        n = o * h,
        i = l * u,
        r = l * h;
      ((e[0] = t + r * a),
        (e[4] = i * a - n),
        (e[8] = s * l),
        (e[1] = s * h),
        (e[5] = s * u),
        (e[9] = -a),
        (e[2] = n * a - i),
        (e[6] = r + t * a),
        (e[10] = s * o));
    } else if ('ZXY' === t.order) {
      const t = o * u,
        n = o * h,
        i = l * u,
        r = l * h;
      ((e[0] = t - r * a),
        (e[4] = -s * h),
        (e[8] = i + n * a),
        (e[1] = n + i * a),
        (e[5] = s * u),
        (e[9] = r - t * a),
        (e[2] = -s * l),
        (e[6] = a),
        (e[10] = s * o));
    } else if ('ZYX' === t.order) {
      const t = s * u,
        n = s * h,
        i = a * u,
        r = a * h;
      ((e[0] = o * u),
        (e[4] = i * l - n),
        (e[8] = t * l + r),
        (e[1] = o * h),
        (e[5] = r * l + t),
        (e[9] = n * l - i),
        (e[2] = -l),
        (e[6] = a * o),
        (e[10] = s * o));
    } else if ('YZX' === t.order) {
      const t = s * o,
        n = s * l,
        i = a * o,
        r = a * l;
      ((e[0] = o * u),
        (e[4] = r - t * h),
        (e[8] = i * h + n),
        (e[1] = h),
        (e[5] = s * u),
        (e[9] = -a * u),
        (e[2] = -l * u),
        (e[6] = n * h + i),
        (e[10] = t - r * h));
    } else if ('XZY' === t.order) {
      const t = s * o,
        n = s * l,
        i = a * o,
        r = a * l;
      ((e[0] = o * u),
        (e[4] = -h),
        (e[8] = l * u),
        (e[1] = t * h + r),
        (e[5] = s * u),
        (e[9] = n * h - i),
        (e[2] = i * h - n),
        (e[6] = a * u),
        (e[10] = r * h + t));
    }
    return ((e[3] = 0), (e[7] = 0), (e[11] = 0), (e[12] = 0), (e[13] = 0), (e[14] = 0), (e[15] = 1), this);
  }
  makeRotationFromQuaternion(t) {
    return this.compose(ii, t, ri);
  }
  lookAt(t, e, n) {
    const i = this.elements;
    return (
      oi.subVectors(t, e),
      0 === oi.lengthSq() && (oi.z = 1),
      oi.normalize(),
      si.crossVectors(n, oi),
      0 === si.lengthSq() &&
        (1 === Math.abs(n.z) ? (oi.x += 1e-4) : (oi.z += 1e-4), oi.normalize(), si.crossVectors(n, oi)),
      si.normalize(),
      ai.crossVectors(oi, si),
      (i[0] = si.x),
      (i[4] = ai.x),
      (i[8] = oi.x),
      (i[1] = si.y),
      (i[5] = ai.y),
      (i[9] = oi.y),
      (i[2] = si.z),
      (i[6] = ai.z),
      (i[10] = oi.z),
      this
    );
  }
  multiply(t) {
    return this.multiplyMatrices(this, t);
  }
  premultiply(t) {
    return this.multiplyMatrices(t, this);
  }
  multiplyMatrices(t, e) {
    const n = t.elements,
      i = e.elements,
      r = this.elements,
      s = n[0],
      a = n[4],
      o = n[8],
      l = n[12],
      u = n[1],
      h = n[5],
      c = n[9],
      d = n[13],
      p = n[2],
      f = n[6],
      m = n[10],
      g = n[14],
      y = n[3],
      v = n[7],
      x = n[11],
      b = n[15],
      w = i[0],
      _ = i[4],
      M = i[8],
      S = i[12],
      T = i[1],
      N = i[5],
      A = i[9],
      E = i[13],
      C = i[2],
      P = i[6],
      I = i[10],
      z = i[14],
      R = i[3],
      O = i[7],
      k = i[11],
      L = i[15];
    return (
      (r[0] = s * w + a * T + o * C + l * R),
      (r[4] = s * _ + a * N + o * P + l * O),
      (r[8] = s * M + a * A + o * I + l * k),
      (r[12] = s * S + a * E + o * z + l * L),
      (r[1] = u * w + h * T + c * C + d * R),
      (r[5] = u * _ + h * N + c * P + d * O),
      (r[9] = u * M + h * A + c * I + d * k),
      (r[13] = u * S + h * E + c * z + d * L),
      (r[2] = p * w + f * T + m * C + g * R),
      (r[6] = p * _ + f * N + m * P + g * O),
      (r[10] = p * M + f * A + m * I + g * k),
      (r[14] = p * S + f * E + m * z + g * L),
      (r[3] = y * w + v * T + x * C + b * R),
      (r[7] = y * _ + v * N + x * P + b * O),
      (r[11] = y * M + v * A + x * I + b * k),
      (r[15] = y * S + v * E + x * z + b * L),
      this
    );
  }
  multiplyScalar(t) {
    const e = this.elements;
    return (
      (e[0] *= t),
      (e[4] *= t),
      (e[8] *= t),
      (e[12] *= t),
      (e[1] *= t),
      (e[5] *= t),
      (e[9] *= t),
      (e[13] *= t),
      (e[2] *= t),
      (e[6] *= t),
      (e[10] *= t),
      (e[14] *= t),
      (e[3] *= t),
      (e[7] *= t),
      (e[11] *= t),
      (e[15] *= t),
      this
    );
  }
  determinant() {
    const t = this.elements,
      e = t[0],
      n = t[4],
      i = t[8],
      r = t[12],
      s = t[1],
      a = t[5],
      o = t[9],
      l = t[13],
      u = t[2],
      h = t[6],
      c = t[10],
      d = t[14];
    return (
      t[3] * (+r * o * h - i * l * h - r * a * c + n * l * c + i * a * d - n * o * d) +
      t[7] * (+e * o * d - e * l * c + r * s * c - i * s * d + i * l * u - r * o * u) +
      t[11] * (+e * l * h - e * a * d - r * s * h + n * s * d + r * a * u - n * l * u) +
      t[15] * (-i * a * u - e * o * h + e * a * c + i * s * h - n * s * c + n * o * u)
    );
  }
  transpose() {
    const t = this.elements;
    let e;
    return (
      (e = t[1]),
      (t[1] = t[4]),
      (t[4] = e),
      (e = t[2]),
      (t[2] = t[8]),
      (t[8] = e),
      (e = t[6]),
      (t[6] = t[9]),
      (t[9] = e),
      (e = t[3]),
      (t[3] = t[12]),
      (t[12] = e),
      (e = t[7]),
      (t[7] = t[13]),
      (t[13] = e),
      (e = t[11]),
      (t[11] = t[14]),
      (t[14] = e),
      this
    );
  }
  setPosition(t, e, n) {
    const i = this.elements;
    return (
      t.isVector3 ? ((i[12] = t.x), (i[13] = t.y), (i[14] = t.z)) : ((i[12] = t), (i[13] = e), (i[14] = n)),
      this
    );
  }
  invert() {
    const t = this.elements,
      e = t[0],
      n = t[1],
      i = t[2],
      r = t[3],
      s = t[4],
      a = t[5],
      o = t[6],
      l = t[7],
      u = t[8],
      h = t[9],
      c = t[10],
      d = t[11],
      p = t[12],
      f = t[13],
      m = t[14],
      g = t[15],
      y = h * m * l - f * c * l + f * o * d - a * m * d - h * o * g + a * c * g,
      v = p * c * l - u * m * l - p * o * d + s * m * d + u * o * g - s * c * g,
      x = u * f * l - p * h * l + p * a * d - s * f * d - u * a * g + s * h * g,
      b = p * h * o - u * f * o - p * a * c + s * f * c + u * a * m - s * h * m,
      w = e * y + n * v + i * x + r * b;
    if (0 === w) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    const _ = 1 / w;
    return (
      (t[0] = y * _),
      (t[1] = (f * c * r - h * m * r - f * i * d + n * m * d + h * i * g - n * c * g) * _),
      (t[2] = (a * m * r - f * o * r + f * i * l - n * m * l - a * i * g + n * o * g) * _),
      (t[3] = (h * o * r - a * c * r - h * i * l + n * c * l + a * i * d - n * o * d) * _),
      (t[4] = v * _),
      (t[5] = (u * m * r - p * c * r + p * i * d - e * m * d - u * i * g + e * c * g) * _),
      (t[6] = (p * o * r - s * m * r - p * i * l + e * m * l + s * i * g - e * o * g) * _),
      (t[7] = (s * c * r - u * o * r + u * i * l - e * c * l - s * i * d + e * o * d) * _),
      (t[8] = x * _),
      (t[9] = (p * h * r - u * f * r - p * n * d + e * f * d + u * n * g - e * h * g) * _),
      (t[10] = (s * f * r - p * a * r + p * n * l - e * f * l - s * n * g + e * a * g) * _),
      (t[11] = (u * a * r - s * h * r - u * n * l + e * h * l + s * n * d - e * a * d) * _),
      (t[12] = b * _),
      (t[13] = (u * f * i - p * h * i + p * n * c - e * f * c - u * n * m + e * h * m) * _),
      (t[14] = (p * a * i - s * f * i - p * n * o + e * f * o + s * n * m - e * a * m) * _),
      (t[15] = (s * h * i - u * a * i + u * n * o - e * h * o - s * n * c + e * a * c) * _),
      this
    );
  }
  scale(t) {
    const e = this.elements,
      n = t.x,
      i = t.y,
      r = t.z;
    return (
      (e[0] *= n),
      (e[4] *= i),
      (e[8] *= r),
      (e[1] *= n),
      (e[5] *= i),
      (e[9] *= r),
      (e[2] *= n),
      (e[6] *= i),
      (e[10] *= r),
      (e[3] *= n),
      (e[7] *= i),
      (e[11] *= r),
      this
    );
  }
  getMaxScaleOnAxis() {
    const t = this.elements,
      e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2],
      n = t[4] * t[4] + t[5] * t[5] + t[6] * t[6],
      i = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
    return Math.sqrt(Math.max(e, n, i));
  }
  makeTranslation(t, e, n) {
    return (
      t.isVector3
        ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1)
        : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, n, 0, 0, 0, 1),
      this
    );
  }
  makeRotationX(t) {
    const e = Math.cos(t),
      n = Math.sin(t);
    return (this.set(1, 0, 0, 0, 0, e, -n, 0, 0, n, e, 0, 0, 0, 0, 1), this);
  }
  makeRotationY(t) {
    const e = Math.cos(t),
      n = Math.sin(t);
    return (this.set(e, 0, n, 0, 0, 1, 0, 0, -n, 0, e, 0, 0, 0, 0, 1), this);
  }
  makeRotationZ(t) {
    const e = Math.cos(t),
      n = Math.sin(t);
    return (this.set(e, -n, 0, 0, n, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this);
  }
  makeRotationAxis(t, e) {
    const n = Math.cos(e),
      i = Math.sin(e),
      r = 1 - n,
      s = t.x,
      a = t.y,
      o = t.z,
      l = r * s,
      u = r * a;
    return (
      this.set(
        l * s + n,
        l * a - i * o,
        l * o + i * a,
        0,
        l * a + i * o,
        u * a + n,
        u * o - i * s,
        0,
        l * o - i * a,
        u * o + i * s,
        r * o * o + n,
        0,
        0,
        0,
        0,
        1
      ),
      this
    );
  }
  makeScale(t, e, n) {
    return (this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, n, 0, 0, 0, 0, 1), this);
  }
  makeShear(t, e, n, i, r, s) {
    return (this.set(1, n, r, 0, t, 1, s, 0, e, i, 1, 0, 0, 0, 0, 1), this);
  }
  compose(t, e, n) {
    const i = this.elements,
      r = e._x,
      s = e._y,
      a = e._z,
      o = e._w,
      l = r + r,
      u = s + s,
      h = a + a,
      c = r * l,
      d = r * u,
      p = r * h,
      f = s * u,
      m = s * h,
      g = a * h,
      y = o * l,
      v = o * u,
      x = o * h,
      b = n.x,
      w = n.y,
      _ = n.z;
    return (
      (i[0] = (1 - (f + g)) * b),
      (i[1] = (d + x) * b),
      (i[2] = (p - v) * b),
      (i[3] = 0),
      (i[4] = (d - x) * w),
      (i[5] = (1 - (c + g)) * w),
      (i[6] = (m + y) * w),
      (i[7] = 0),
      (i[8] = (p + v) * _),
      (i[9] = (m - y) * _),
      (i[10] = (1 - (c + f)) * _),
      (i[11] = 0),
      (i[12] = t.x),
      (i[13] = t.y),
      (i[14] = t.z),
      (i[15] = 1),
      this
    );
  }
  decompose(t, e, n) {
    const i = this.elements;
    let r = ei.set(i[0], i[1], i[2]).length();
    const s = ei.set(i[4], i[5], i[6]).length(),
      a = ei.set(i[8], i[9], i[10]).length();
    (this.determinant() < 0 && (r = -r), (t.x = i[12]), (t.y = i[13]), (t.z = i[14]), ni.copy(this));
    const o = 1 / r,
      l = 1 / s,
      u = 1 / a;
    return (
      (ni.elements[0] *= o),
      (ni.elements[1] *= o),
      (ni.elements[2] *= o),
      (ni.elements[4] *= l),
      (ni.elements[5] *= l),
      (ni.elements[6] *= l),
      (ni.elements[8] *= u),
      (ni.elements[9] *= u),
      (ni.elements[10] *= u),
      e.setFromRotationMatrix(ni),
      (n.x = r),
      (n.y = s),
      (n.z = a),
      this
    );
  }
  makePerspective(t, e, n, i, r, s, a = 2e3) {
    const o = this.elements,
      l = (2 * r) / (e - t),
      u = (2 * r) / (n - i),
      h = (e + t) / (e - t),
      c = (n + i) / (n - i);
    let d, p;
    if (a === Be) ((d = -(s + r) / (s - r)), (p = (-2 * s * r) / (s - r)));
    else {
      if (a !== Ue) throw new Error('THREE.Matrix4.makePerspective(): Invalid coordinate system: ' + a);
      ((d = -s / (s - r)), (p = (-s * r) / (s - r)));
    }
    return (
      (o[0] = l),
      (o[4] = 0),
      (o[8] = h),
      (o[12] = 0),
      (o[1] = 0),
      (o[5] = u),
      (o[9] = c),
      (o[13] = 0),
      (o[2] = 0),
      (o[6] = 0),
      (o[10] = d),
      (o[14] = p),
      (o[3] = 0),
      (o[7] = 0),
      (o[11] = -1),
      (o[15] = 0),
      this
    );
  }
  makeOrthographic(t, e, n, i, r, s, a = 2e3) {
    const o = this.elements,
      l = 1 / (e - t),
      u = 1 / (n - i),
      h = 1 / (s - r),
      c = (e + t) * l,
      d = (n + i) * u;
    let p, f;
    if (a === Be) ((p = (s + r) * h), (f = -2 * h));
    else {
      if (a !== Ue) throw new Error('THREE.Matrix4.makeOrthographic(): Invalid coordinate system: ' + a);
      ((p = r * h), (f = -1 * h));
    }
    return (
      (o[0] = 2 * l),
      (o[4] = 0),
      (o[8] = 0),
      (o[12] = -c),
      (o[1] = 0),
      (o[5] = 2 * u),
      (o[9] = 0),
      (o[13] = -d),
      (o[2] = 0),
      (o[6] = 0),
      (o[10] = f),
      (o[14] = -p),
      (o[3] = 0),
      (o[7] = 0),
      (o[11] = 0),
      (o[15] = 1),
      this
    );
  }
  equals(t) {
    const e = this.elements,
      n = t.elements;
    for (let t = 0; t < 16; t++) if (e[t] !== n[t]) return !1;
    return !0;
  }
  fromArray(t, e = 0) {
    for (let n = 0; n < 16; n++) this.elements[n] = t[n + e];
    return this;
  }
  toArray(t = [], e = 0) {
    const n = this.elements;
    return (
      (t[e] = n[0]),
      (t[e + 1] = n[1]),
      (t[e + 2] = n[2]),
      (t[e + 3] = n[3]),
      (t[e + 4] = n[4]),
      (t[e + 5] = n[5]),
      (t[e + 6] = n[6]),
      (t[e + 7] = n[7]),
      (t[e + 8] = n[8]),
      (t[e + 9] = n[9]),
      (t[e + 10] = n[10]),
      (t[e + 11] = n[11]),
      (t[e + 12] = n[12]),
      (t[e + 13] = n[13]),
      (t[e + 14] = n[14]),
      (t[e + 15] = n[15]),
      t
    );
  }
}
const ei = new en(),
  ni = new ti(),
  ii = new en(0, 0, 0),
  ri = new en(1, 1, 1),
  si = new en(),
  ai = new en(),
  oi = new en(),
  li = new ti(),
  ui = new tn();
class hi {
  constructor(t = 0, e = 0, n = 0, i = hi.DEFAULT_ORDER) {
    ((this.isEuler = !0), (this._x = t), (this._y = e), (this._z = n), (this._order = i));
  }
  get x() {
    return this._x;
  }
  set x(t) {
    ((this._x = t), this._onChangeCallback());
  }
  get y() {
    return this._y;
  }
  set y(t) {
    ((this._y = t), this._onChangeCallback());
  }
  get z() {
    return this._z;
  }
  set z(t) {
    ((this._z = t), this._onChangeCallback());
  }
  get order() {
    return this._order;
  }
  set order(t) {
    ((this._order = t), this._onChangeCallback());
  }
  set(t, e, n, i = this._order) {
    return ((this._x = t), (this._y = e), (this._z = n), (this._order = i), this._onChangeCallback(), this);
  }
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._order);
  }
  copy(t) {
    return (
      (this._x = t._x),
      (this._y = t._y),
      (this._z = t._z),
      (this._order = t._order),
      this._onChangeCallback(),
      this
    );
  }
  setFromRotationMatrix(t, e = this._order, n = !0) {
    const i = t.elements,
      r = i[0],
      s = i[4],
      a = i[8],
      o = i[1],
      l = i[5],
      u = i[9],
      h = i[2],
      c = i[6],
      d = i[10];
    switch (e) {
      case 'XYZ':
        ((this._y = Math.asin(Xe(a, -1, 1))),
          Math.abs(a) < 0.9999999
            ? ((this._x = Math.atan2(-u, d)), (this._z = Math.atan2(-s, r)))
            : ((this._x = Math.atan2(c, l)), (this._z = 0)));
        break;
      case 'YXZ':
        ((this._x = Math.asin(-Xe(u, -1, 1))),
          Math.abs(u) < 0.9999999
            ? ((this._y = Math.atan2(a, d)), (this._z = Math.atan2(o, l)))
            : ((this._y = Math.atan2(-h, r)), (this._z = 0)));
        break;
      case 'ZXY':
        ((this._x = Math.asin(Xe(c, -1, 1))),
          Math.abs(c) < 0.9999999
            ? ((this._y = Math.atan2(-h, d)), (this._z = Math.atan2(-s, l)))
            : ((this._y = 0), (this._z = Math.atan2(o, r))));
        break;
      case 'ZYX':
        ((this._y = Math.asin(-Xe(h, -1, 1))),
          Math.abs(h) < 0.9999999
            ? ((this._x = Math.atan2(c, d)), (this._z = Math.atan2(o, r)))
            : ((this._x = 0), (this._z = Math.atan2(-s, l))));
        break;
      case 'YZX':
        ((this._z = Math.asin(Xe(o, -1, 1))),
          Math.abs(o) < 0.9999999
            ? ((this._x = Math.atan2(-u, l)), (this._y = Math.atan2(-h, r)))
            : ((this._x = 0), (this._y = Math.atan2(a, d))));
        break;
      case 'XZY':
        ((this._z = Math.asin(-Xe(s, -1, 1))),
          Math.abs(s) < 0.9999999
            ? ((this._x = Math.atan2(c, l)), (this._y = Math.atan2(a, r)))
            : ((this._x = Math.atan2(-u, d)), (this._y = 0)));
        break;
      default:
        console.warn('THREE.Euler: .setFromRotationMatrix() encountered an unknown order: ' + e);
    }
    return ((this._order = e), !0 === n && this._onChangeCallback(), this);
  }
  setFromQuaternion(t, e, n) {
    return (li.makeRotationFromQuaternion(t), this.setFromRotationMatrix(li, e, n));
  }
  setFromVector3(t, e = this._order) {
    return this.set(t.x, t.y, t.z, e);
  }
  reorder(t) {
    return (ui.setFromEuler(this), this.setFromQuaternion(ui, t));
  }
  equals(t) {
    return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
  }
  fromArray(t) {
    return (
      (this._x = t[0]),
      (this._y = t[1]),
      (this._z = t[2]),
      void 0 !== t[3] && (this._order = t[3]),
      this._onChangeCallback(),
      this
    );
  }
  toArray(t = [], e = 0) {
    return ((t[e] = this._x), (t[e + 1] = this._y), (t[e + 2] = this._z), (t[e + 3] = this._order), t);
  }
  _onChange(t) {
    return ((this._onChangeCallback = t), this);
  }
  _onChangeCallback() {}
  *[Symbol.iterator]() {
    (yield this._x, yield this._y, yield this._z, yield this._order);
  }
}
hi.DEFAULT_ORDER = 'XYZ';
class ci {
  constructor() {
    this.mask = 1;
  }
  set(t) {
    this.mask = (1 << t) >>> 0;
  }
  enable(t) {
    this.mask |= 1 << t;
  }
  enableAll() {
    this.mask = -1;
  }
  toggle(t) {
    this.mask ^= 1 << t;
  }
  disable(t) {
    this.mask &= ~(1 << t);
  }
  disableAll() {
    this.mask = 0;
  }
  test(t) {
    return 0 !== (this.mask & t.mask);
  }
  isEnabled(t) {
    return !!(this.mask & (1 << t));
  }
}
let di = 0;
const pi = new en(),
  fi = new tn(),
  mi = new ti(),
  gi = new en(),
  yi = new en(),
  vi = new en(),
  xi = new tn(),
  bi = new en(1, 0, 0),
  wi = new en(0, 1, 0),
  _i = new en(0, 0, 1),
  Mi = { type: 'added' },
  Si = { type: 'removed' },
  Ti = { type: 'childadded', child: null },
  Ni = { type: 'childremoved', child: null };
class Ai extends Ve {
  constructor() {
    (super(),
      (this.isObject3D = !0),
      Object.defineProperty(this, 'id', { value: di++ }),
      (this.uuid = Ge()),
      (this.name = ''),
      (this.type = 'Object3D'),
      (this.parent = null),
      (this.children = []),
      (this.up = Ai.DEFAULT_UP.clone()));
    const t = new en(),
      e = new hi(),
      n = new tn(),
      i = new en(1, 1, 1);
    (e._onChange(function () {
      n.setFromEuler(e, !1);
    }),
      n._onChange(function () {
        e.setFromQuaternion(n, void 0, !1);
      }),
      Object.defineProperties(this, {
        position: { configurable: !0, enumerable: !0, value: t },
        rotation: { configurable: !0, enumerable: !0, value: e },
        quaternion: { configurable: !0, enumerable: !0, value: n },
        scale: { configurable: !0, enumerable: !0, value: i },
        modelViewMatrix: { value: new ti() },
        normalMatrix: { value: new sn() },
      }),
      (this.matrix = new ti()),
      (this.matrixWorld = new ti()),
      (this.matrixAutoUpdate = Ai.DEFAULT_MATRIX_AUTO_UPDATE),
      (this.matrixWorldAutoUpdate = Ai.DEFAULT_MATRIX_WORLD_AUTO_UPDATE),
      (this.matrixWorldNeedsUpdate = !1),
      (this.layers = new ci()),
      (this.visible = !0),
      (this.castShadow = !1),
      (this.receiveShadow = !1),
      (this.frustumCulled = !0),
      (this.renderOrder = 0),
      (this.animations = []),
      (this.customDepthMaterial = void 0),
      (this.customDistanceMaterial = void 0),
      (this.userData = {}));
  }
  onBeforeShadow() {}
  onAfterShadow() {}
  onBeforeRender() {}
  onAfterRender() {}
  applyMatrix4(t) {
    (this.matrixAutoUpdate && this.updateMatrix(),
      this.matrix.premultiply(t),
      this.matrix.decompose(this.position, this.quaternion, this.scale));
  }
  applyQuaternion(t) {
    return (this.quaternion.premultiply(t), this);
  }
  setRotationFromAxisAngle(t, e) {
    this.quaternion.setFromAxisAngle(t, e);
  }
  setRotationFromEuler(t) {
    this.quaternion.setFromEuler(t, !0);
  }
  setRotationFromMatrix(t) {
    this.quaternion.setFromRotationMatrix(t);
  }
  setRotationFromQuaternion(t) {
    this.quaternion.copy(t);
  }
  rotateOnAxis(t, e) {
    return (fi.setFromAxisAngle(t, e), this.quaternion.multiply(fi), this);
  }
  rotateOnWorldAxis(t, e) {
    return (fi.setFromAxisAngle(t, e), this.quaternion.premultiply(fi), this);
  }
  rotateX(t) {
    return this.rotateOnAxis(bi, t);
  }
  rotateY(t) {
    return this.rotateOnAxis(wi, t);
  }
  rotateZ(t) {
    return this.rotateOnAxis(_i, t);
  }
  translateOnAxis(t, e) {
    return (pi.copy(t).applyQuaternion(this.quaternion), this.position.add(pi.multiplyScalar(e)), this);
  }
  translateX(t) {
    return this.translateOnAxis(bi, t);
  }
  translateY(t) {
    return this.translateOnAxis(wi, t);
  }
  translateZ(t) {
    return this.translateOnAxis(_i, t);
  }
  localToWorld(t) {
    return (this.updateWorldMatrix(!0, !1), t.applyMatrix4(this.matrixWorld));
  }
  worldToLocal(t) {
    return (this.updateWorldMatrix(!0, !1), t.applyMatrix4(mi.copy(this.matrixWorld).invert()));
  }
  lookAt(t, e, n) {
    t.isVector3 ? gi.copy(t) : gi.set(t, e, n);
    const i = this.parent;
    (this.updateWorldMatrix(!0, !1),
      yi.setFromMatrixPosition(this.matrixWorld),
      this.isCamera || this.isLight ? mi.lookAt(yi, gi, this.up) : mi.lookAt(gi, yi, this.up),
      this.quaternion.setFromRotationMatrix(mi),
      i && (mi.extractRotation(i.matrixWorld), fi.setFromRotationMatrix(mi), this.quaternion.premultiply(fi.invert())));
  }
  add(t) {
    if (arguments.length > 1) {
      for (let t = 0; t < arguments.length; t++) this.add(arguments[t]);
      return this;
    }
    return t === this
      ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", t), this)
      : (t && t.isObject3D
          ? (t.removeFromParent(),
            (t.parent = this),
            this.children.push(t),
            t.dispatchEvent(Mi),
            (Ti.child = t),
            this.dispatchEvent(Ti),
            (Ti.child = null))
          : console.error('THREE.Object3D.add: object not an instance of THREE.Object3D.', t),
        this);
  }
  remove(t) {
    if (arguments.length > 1) {
      for (let t = 0; t < arguments.length; t++) this.remove(arguments[t]);
      return this;
    }
    const e = this.children.indexOf(t);
    return (
      -1 !== e &&
        ((t.parent = null),
        this.children.splice(e, 1),
        t.dispatchEvent(Si),
        (Ni.child = t),
        this.dispatchEvent(Ni),
        (Ni.child = null)),
      this
    );
  }
  removeFromParent() {
    const t = this.parent;
    return (null !== t && t.remove(this), this);
  }
  clear() {
    return this.remove(...this.children);
  }
  attach(t) {
    return (
      this.updateWorldMatrix(!0, !1),
      mi.copy(this.matrixWorld).invert(),
      null !== t.parent && (t.parent.updateWorldMatrix(!0, !1), mi.multiply(t.parent.matrixWorld)),
      t.applyMatrix4(mi),
      t.removeFromParent(),
      (t.parent = this),
      this.children.push(t),
      t.updateWorldMatrix(!1, !0),
      t.dispatchEvent(Mi),
      (Ti.child = t),
      this.dispatchEvent(Ti),
      (Ti.child = null),
      this
    );
  }
  getObjectById(t) {
    return this.getObjectByProperty('id', t);
  }
  getObjectByName(t) {
    return this.getObjectByProperty('name', t);
  }
  getObjectByProperty(t, e) {
    if (this[t] === e) return this;
    for (let n = 0, i = this.children.length; n < i; n++) {
      const i = this.children[n].getObjectByProperty(t, e);
      if (void 0 !== i) return i;
    }
  }
  getObjectsByProperty(t, e, n = []) {
    this[t] === e && n.push(this);
    const i = this.children;
    for (let r = 0, s = i.length; r < s; r++) i[r].getObjectsByProperty(t, e, n);
    return n;
  }
  getWorldPosition(t) {
    return (this.updateWorldMatrix(!0, !1), t.setFromMatrixPosition(this.matrixWorld));
  }
  getWorldQuaternion(t) {
    return (this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(yi, t, vi), t);
  }
  getWorldScale(t) {
    return (this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(yi, xi, t), t);
  }
  getWorldDirection(t) {
    this.updateWorldMatrix(!0, !1);
    const e = this.matrixWorld.elements;
    return t.set(e[8], e[9], e[10]).normalize();
  }
  raycast() {}
  traverse(t) {
    t(this);
    const e = this.children;
    for (let n = 0, i = e.length; n < i; n++) e[n].traverse(t);
  }
  traverseVisible(t) {
    if (!1 === this.visible) return;
    t(this);
    const e = this.children;
    for (let n = 0, i = e.length; n < i; n++) e[n].traverseVisible(t);
  }
  traverseAncestors(t) {
    const e = this.parent;
    null !== e && (t(e), e.traverseAncestors(t));
  }
  updateMatrix() {
    (this.matrix.compose(this.position, this.quaternion, this.scale), (this.matrixWorldNeedsUpdate = !0));
  }
  updateMatrixWorld(t) {
    (this.matrixAutoUpdate && this.updateMatrix(),
      (this.matrixWorldNeedsUpdate || t) &&
        (!0 === this.matrixWorldAutoUpdate &&
          (null === this.parent
            ? this.matrixWorld.copy(this.matrix)
            : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
        (this.matrixWorldNeedsUpdate = !1),
        (t = !0)));
    const e = this.children;
    for (let n = 0, i = e.length; n < i; n++) {
      e[n].updateMatrixWorld(t);
    }
  }
  updateWorldMatrix(t, e) {
    const n = this.parent;
    if (
      (!0 === t && null !== n && n.updateWorldMatrix(!0, !1),
      this.matrixAutoUpdate && this.updateMatrix(),
      !0 === this.matrixWorldAutoUpdate &&
        (null === this.parent
          ? this.matrixWorld.copy(this.matrix)
          : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)),
      !0 === e)
    ) {
      const t = this.children;
      for (let e = 0, n = t.length; e < n; e++) {
        t[e].updateWorldMatrix(!1, !0);
      }
    }
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t,
      n = {};
    e &&
      ((t = {
        geometries: {},
        materials: {},
        textures: {},
        images: {},
        shapes: {},
        skeletons: {},
        animations: {},
        nodes: {},
      }),
      (n.metadata = { version: 4.7, type: 'Object', generator: 'Object3D.toJSON' }));
    const i = {};
    function r(e, n) {
      return (void 0 === e[n.uuid] && (e[n.uuid] = n.toJSON(t)), n.uuid);
    }
    if (
      ((i.uuid = this.uuid),
      (i.type = this.type),
      '' !== this.name && (i.name = this.name),
      !0 === this.castShadow && (i.castShadow = !0),
      !0 === this.receiveShadow && (i.receiveShadow = !0),
      !1 === this.visible && (i.visible = !1),
      !1 === this.frustumCulled && (i.frustumCulled = !1),
      0 !== this.renderOrder && (i.renderOrder = this.renderOrder),
      Object.keys(this.userData).length > 0 && (i.userData = this.userData),
      (i.layers = this.layers.mask),
      (i.matrix = this.matrix.toArray()),
      (i.up = this.up.toArray()),
      !1 === this.matrixAutoUpdate && (i.matrixAutoUpdate = !1),
      this.isInstancedMesh &&
        ((i.type = 'InstancedMesh'),
        (i.count = this.count),
        (i.instanceMatrix = this.instanceMatrix.toJSON()),
        null !== this.instanceColor && (i.instanceColor = this.instanceColor.toJSON())),
      this.isBatchedMesh &&
        ((i.type = 'BatchedMesh'),
        (i.perObjectFrustumCulled = this.perObjectFrustumCulled),
        (i.sortObjects = this.sortObjects),
        (i.drawRanges = this._drawRanges),
        (i.reservedRanges = this._reservedRanges),
        (i.geometryInfo = this._geometryInfo.map((t) => ({
          ...t,
          boundingBox: t.boundingBox ? t.boundingBox.toJSON() : void 0,
          boundingSphere: t.boundingSphere ? t.boundingSphere.toJSON() : void 0,
        }))),
        (i.instanceInfo = this._instanceInfo.map((t) => ({ ...t }))),
        (i.availableInstanceIds = this._availableInstanceIds.slice()),
        (i.availableGeometryIds = this._availableGeometryIds.slice()),
        (i.nextIndexStart = this._nextIndexStart),
        (i.nextVertexStart = this._nextVertexStart),
        (i.geometryCount = this._geometryCount),
        (i.maxInstanceCount = this._maxInstanceCount),
        (i.maxVertexCount = this._maxVertexCount),
        (i.maxIndexCount = this._maxIndexCount),
        (i.geometryInitialized = this._geometryInitialized),
        (i.matricesTexture = this._matricesTexture.toJSON(t)),
        (i.indirectTexture = this._indirectTexture.toJSON(t)),
        null !== this._colorsTexture && (i.colorsTexture = this._colorsTexture.toJSON(t)),
        null !== this.boundingSphere && (i.boundingSphere = this.boundingSphere.toJSON()),
        null !== this.boundingBox && (i.boundingBox = this.boundingBox.toJSON())),
      this.isScene)
    )
      (this.background &&
        (this.background.isColor
          ? (i.background = this.background.toJSON())
          : this.background.isTexture && (i.background = this.background.toJSON(t).uuid)),
        this.environment &&
          this.environment.isTexture &&
          !0 !== this.environment.isRenderTargetTexture &&
          (i.environment = this.environment.toJSON(t).uuid));
    else if (this.isMesh || this.isLine || this.isPoints) {
      i.geometry = r(t.geometries, this.geometry);
      const e = this.geometry.parameters;
      if (void 0 !== e && void 0 !== e.shapes) {
        const n = e.shapes;
        if (Array.isArray(n))
          for (let e = 0, i = n.length; e < i; e++) {
            const i = n[e];
            r(t.shapes, i);
          }
        else r(t.shapes, n);
      }
    }
    if (
      (this.isSkinnedMesh &&
        ((i.bindMode = this.bindMode),
        (i.bindMatrix = this.bindMatrix.toArray()),
        void 0 !== this.skeleton && (r(t.skeletons, this.skeleton), (i.skeleton = this.skeleton.uuid))),
      void 0 !== this.material)
    )
      if (Array.isArray(this.material)) {
        const e = [];
        for (let n = 0, i = this.material.length; n < i; n++) e.push(r(t.materials, this.material[n]));
        i.material = e;
      } else i.material = r(t.materials, this.material);
    if (this.children.length > 0) {
      i.children = [];
      for (let e = 0; e < this.children.length; e++) i.children.push(this.children[e].toJSON(t).object);
    }
    if (this.animations.length > 0) {
      i.animations = [];
      for (let e = 0; e < this.animations.length; e++) {
        const n = this.animations[e];
        i.animations.push(r(t.animations, n));
      }
    }
    if (e) {
      const e = s(t.geometries),
        i = s(t.materials),
        r = s(t.textures),
        a = s(t.images),
        o = s(t.shapes),
        l = s(t.skeletons),
        u = s(t.animations),
        h = s(t.nodes);
      (e.length > 0 && (n.geometries = e),
        i.length > 0 && (n.materials = i),
        r.length > 0 && (n.textures = r),
        a.length > 0 && (n.images = a),
        o.length > 0 && (n.shapes = o),
        l.length > 0 && (n.skeletons = l),
        u.length > 0 && (n.animations = u),
        h.length > 0 && (n.nodes = h));
    }
    return ((n.object = i), n);
    function s(t) {
      const e = [];
      for (const n in t) {
        const i = t[n];
        (delete i.metadata, e.push(i));
      }
      return e;
    }
  }
  clone(t) {
    return new this.constructor().copy(this, t);
  }
  copy(t, e = !0) {
    if (
      ((this.name = t.name),
      this.up.copy(t.up),
      this.position.copy(t.position),
      (this.rotation.order = t.rotation.order),
      this.quaternion.copy(t.quaternion),
      this.scale.copy(t.scale),
      this.matrix.copy(t.matrix),
      this.matrixWorld.copy(t.matrixWorld),
      (this.matrixAutoUpdate = t.matrixAutoUpdate),
      (this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate),
      (this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate),
      (this.layers.mask = t.layers.mask),
      (this.visible = t.visible),
      (this.castShadow = t.castShadow),
      (this.receiveShadow = t.receiveShadow),
      (this.frustumCulled = t.frustumCulled),
      (this.renderOrder = t.renderOrder),
      (this.animations = t.animations.slice()),
      (this.userData = JSON.parse(JSON.stringify(t.userData))),
      !0 === e)
    )
      for (let e = 0; e < t.children.length; e++) {
        const n = t.children[e];
        this.add(n.clone());
      }
    return this;
  }
}
((Ai.DEFAULT_UP = new en(0, 1, 0)), (Ai.DEFAULT_MATRIX_AUTO_UPDATE = !0), (Ai.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0));
const Ei = new en(),
  Ci = new en(),
  Pi = new en(),
  Ii = new en(),
  zi = new en(),
  Ri = new en(),
  Oi = new en(),
  ki = new en(),
  Li = new en(),
  Di = new en(),
  Fi = new Sn(),
  Bi = new Sn(),
  Ui = new Sn();
class Vi {
  constructor(t = new en(), e = new en(), n = new en()) {
    ((this.a = t), (this.b = e), (this.c = n));
  }
  static getNormal(t, e, n, i) {
    (i.subVectors(n, e), Ei.subVectors(t, e), i.cross(Ei));
    const r = i.lengthSq();
    return r > 0 ? i.multiplyScalar(1 / Math.sqrt(r)) : i.set(0, 0, 0);
  }
  static getBarycoord(t, e, n, i, r) {
    (Ei.subVectors(i, e), Ci.subVectors(n, e), Pi.subVectors(t, e));
    const s = Ei.dot(Ei),
      a = Ei.dot(Ci),
      o = Ei.dot(Pi),
      l = Ci.dot(Ci),
      u = Ci.dot(Pi),
      h = s * l - a * a;
    if (0 === h) return (r.set(0, 0, 0), null);
    const c = 1 / h,
      d = (l * o - a * u) * c,
      p = (s * u - a * o) * c;
    return r.set(1 - d - p, p, d);
  }
  static containsPoint(t, e, n, i) {
    return null !== this.getBarycoord(t, e, n, i, Ii) && Ii.x >= 0 && Ii.y >= 0 && Ii.x + Ii.y <= 1;
  }
  static getInterpolation(t, e, n, i, r, s, a, o) {
    return null === this.getBarycoord(t, e, n, i, Ii)
      ? ((o.x = 0), (o.y = 0), 'z' in o && (o.z = 0), 'w' in o && (o.w = 0), null)
      : (o.setScalar(0), o.addScaledVector(r, Ii.x), o.addScaledVector(s, Ii.y), o.addScaledVector(a, Ii.z), o);
  }
  static getInterpolatedAttribute(t, e, n, i, r, s) {
    return (
      Fi.setScalar(0),
      Bi.setScalar(0),
      Ui.setScalar(0),
      Fi.fromBufferAttribute(t, e),
      Bi.fromBufferAttribute(t, n),
      Ui.fromBufferAttribute(t, i),
      s.setScalar(0),
      s.addScaledVector(Fi, r.x),
      s.addScaledVector(Bi, r.y),
      s.addScaledVector(Ui, r.z),
      s
    );
  }
  static isFrontFacing(t, e, n, i) {
    return (Ei.subVectors(n, e), Ci.subVectors(t, e), Ei.cross(Ci).dot(i) < 0);
  }
  set(t, e, n) {
    return (this.a.copy(t), this.b.copy(e), this.c.copy(n), this);
  }
  setFromPointsAndIndices(t, e, n, i) {
    return (this.a.copy(t[e]), this.b.copy(t[n]), this.c.copy(t[i]), this);
  }
  setFromAttributeAndIndices(t, e, n, i) {
    return (this.a.fromBufferAttribute(t, e), this.b.fromBufferAttribute(t, n), this.c.fromBufferAttribute(t, i), this);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    return (this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this);
  }
  getArea() {
    return (Ei.subVectors(this.c, this.b), Ci.subVectors(this.a, this.b), 0.5 * Ei.cross(Ci).length());
  }
  getMidpoint(t) {
    return t
      .addVectors(this.a, this.b)
      .add(this.c)
      .multiplyScalar(1 / 3);
  }
  getNormal(t) {
    return Vi.getNormal(this.a, this.b, this.c, t);
  }
  getPlane(t) {
    return t.setFromCoplanarPoints(this.a, this.b, this.c);
  }
  getBarycoord(t, e) {
    return Vi.getBarycoord(t, this.a, this.b, this.c, e);
  }
  getInterpolation(t, e, n, i, r) {
    return Vi.getInterpolation(t, this.a, this.b, this.c, e, n, i, r);
  }
  containsPoint(t) {
    return Vi.containsPoint(t, this.a, this.b, this.c);
  }
  isFrontFacing(t) {
    return Vi.isFrontFacing(this.a, this.b, this.c, t);
  }
  intersectsBox(t) {
    return t.intersectsTriangle(this);
  }
  closestPointToPoint(t, e) {
    const n = this.a,
      i = this.b,
      r = this.c;
    let s, a;
    (zi.subVectors(i, n), Ri.subVectors(r, n), ki.subVectors(t, n));
    const o = zi.dot(ki),
      l = Ri.dot(ki);
    if (o <= 0 && l <= 0) return e.copy(n);
    Li.subVectors(t, i);
    const u = zi.dot(Li),
      h = Ri.dot(Li);
    if (u >= 0 && h <= u) return e.copy(i);
    const c = o * h - u * l;
    if (c <= 0 && o >= 0 && u <= 0) return ((s = o / (o - u)), e.copy(n).addScaledVector(zi, s));
    Di.subVectors(t, r);
    const d = zi.dot(Di),
      p = Ri.dot(Di);
    if (p >= 0 && d <= p) return e.copy(r);
    const f = d * l - o * p;
    if (f <= 0 && l >= 0 && p <= 0) return ((a = l / (l - p)), e.copy(n).addScaledVector(Ri, a));
    const m = u * p - d * h;
    if (m <= 0 && h - u >= 0 && d - p >= 0)
      return (Oi.subVectors(r, i), (a = (h - u) / (h - u + (d - p))), e.copy(i).addScaledVector(Oi, a));
    const g = 1 / (m + f + c);
    return ((s = f * g), (a = c * g), e.copy(n).addScaledVector(zi, s).addScaledVector(Ri, a));
  }
  equals(t) {
    return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
  }
}
const ji = {
    aliceblue: 15792383,
    antiquewhite: 16444375,
    aqua: 65535,
    aquamarine: 8388564,
    azure: 15794175,
    beige: 16119260,
    bisque: 16770244,
    black: 0,
    blanchedalmond: 16772045,
    blue: 255,
    blueviolet: 9055202,
    brown: 10824234,
    burlywood: 14596231,
    cadetblue: 6266528,
    chartreuse: 8388352,
    chocolate: 13789470,
    coral: 16744272,
    cornflowerblue: 6591981,
    cornsilk: 16775388,
    crimson: 14423100,
    cyan: 65535,
    darkblue: 139,
    darkcyan: 35723,
    darkgoldenrod: 12092939,
    darkgray: 11119017,
    darkgreen: 25600,
    darkgrey: 11119017,
    darkkhaki: 12433259,
    darkmagenta: 9109643,
    darkolivegreen: 5597999,
    darkorange: 16747520,
    darkorchid: 10040012,
    darkred: 9109504,
    darksalmon: 15308410,
    darkseagreen: 9419919,
    darkslateblue: 4734347,
    darkslategray: 3100495,
    darkslategrey: 3100495,
    darkturquoise: 52945,
    darkviolet: 9699539,
    deeppink: 16716947,
    deepskyblue: 49151,
    dimgray: 6908265,
    dimgrey: 6908265,
    dodgerblue: 2003199,
    firebrick: 11674146,
    floralwhite: 16775920,
    forestgreen: 2263842,
    fuchsia: 16711935,
    gainsboro: 14474460,
    ghostwhite: 16316671,
    gold: 16766720,
    goldenrod: 14329120,
    gray: 8421504,
    green: 32768,
    greenyellow: 11403055,
    grey: 8421504,
    honeydew: 15794160,
    hotpink: 16738740,
    indianred: 13458524,
    indigo: 4915330,
    ivory: 16777200,
    khaki: 15787660,
    lavender: 15132410,
    lavenderblush: 16773365,
    lawngreen: 8190976,
    lemonchiffon: 16775885,
    lightblue: 11393254,
    lightcoral: 15761536,
    lightcyan: 14745599,
    lightgoldenrodyellow: 16448210,
    lightgray: 13882323,
    lightgreen: 9498256,
    lightgrey: 13882323,
    lightpink: 16758465,
    lightsalmon: 16752762,
    lightseagreen: 2142890,
    lightskyblue: 8900346,
    lightslategray: 7833753,
    lightslategrey: 7833753,
    lightsteelblue: 11584734,
    lightyellow: 16777184,
    lime: 65280,
    limegreen: 3329330,
    linen: 16445670,
    magenta: 16711935,
    maroon: 8388608,
    mediumaquamarine: 6737322,
    mediumblue: 205,
    mediumorchid: 12211667,
    mediumpurple: 9662683,
    mediumseagreen: 3978097,
    mediumslateblue: 8087790,
    mediumspringgreen: 64154,
    mediumturquoise: 4772300,
    mediumvioletred: 13047173,
    midnightblue: 1644912,
    mintcream: 16121850,
    mistyrose: 16770273,
    moccasin: 16770229,
    navajowhite: 16768685,
    navy: 128,
    oldlace: 16643558,
    olive: 8421376,
    olivedrab: 7048739,
    orange: 16753920,
    orangered: 16729344,
    orchid: 14315734,
    palegoldenrod: 15657130,
    palegreen: 10025880,
    paleturquoise: 11529966,
    palevioletred: 14381203,
    papayawhip: 16773077,
    peachpuff: 16767673,
    peru: 13468991,
    pink: 16761035,
    plum: 14524637,
    powderblue: 11591910,
    purple: 8388736,
    rebeccapurple: 6697881,
    red: 16711680,
    rosybrown: 12357519,
    royalblue: 4286945,
    saddlebrown: 9127187,
    salmon: 16416882,
    sandybrown: 16032864,
    seagreen: 3050327,
    seashell: 16774638,
    sienna: 10506797,
    silver: 12632256,
    skyblue: 8900331,
    slateblue: 6970061,
    slategray: 7372944,
    slategrey: 7372944,
    snow: 16775930,
    springgreen: 65407,
    steelblue: 4620980,
    tan: 13808780,
    teal: 32896,
    thistle: 14204888,
    tomato: 16737095,
    turquoise: 4251856,
    violet: 15631086,
    wheat: 16113331,
    white: 16777215,
    whitesmoke: 16119285,
    yellow: 16776960,
    yellowgreen: 10145074,
  },
  Wi = { h: 0, s: 0, l: 0 },
  Hi = { h: 0, s: 0, l: 0 };
function qi(t, e, n) {
  return (
    n < 0 && (n += 1),
    n > 1 && (n -= 1),
    n < 1 / 6 ? t + 6 * (e - t) * n : n < 0.5 ? e : n < 2 / 3 ? t + 6 * (e - t) * (2 / 3 - n) : t
  );
}
class Gi {
  constructor(t, e, n) {
    return ((this.isColor = !0), (this.r = 1), (this.g = 1), (this.b = 1), this.set(t, e, n));
  }
  set(t, e, n) {
    if (void 0 === e && void 0 === n) {
      const e = t;
      e && e.isColor ? this.copy(e) : 'number' == typeof e ? this.setHex(e) : 'string' == typeof e && this.setStyle(e);
    } else this.setRGB(t, e, n);
    return this;
  }
  setScalar(t) {
    return ((this.r = t), (this.g = t), (this.b = t), this);
  }
  setHex(t, e = ze) {
    return (
      (t = Math.floor(t)),
      (this.r = ((t >> 16) & 255) / 255),
      (this.g = ((t >> 8) & 255) / 255),
      (this.b = (255 & t) / 255),
      pn.colorSpaceToWorking(this, e),
      this
    );
  }
  setRGB(t, e, n, i = pn.workingColorSpace) {
    return ((this.r = t), (this.g = e), (this.b = n), pn.colorSpaceToWorking(this, i), this);
  }
  setHSL(t, e, n, i = pn.workingColorSpace) {
    if (((t = Ye(t, 1)), (e = Xe(e, 0, 1)), (n = Xe(n, 0, 1)), 0 === e)) this.r = this.g = this.b = n;
    else {
      const i = n <= 0.5 ? n * (1 + e) : n + e - n * e,
        r = 2 * n - i;
      ((this.r = qi(r, i, t + 1 / 3)), (this.g = qi(r, i, t)), (this.b = qi(r, i, t - 1 / 3)));
    }
    return (pn.colorSpaceToWorking(this, i), this);
  }
  setStyle(t, e = ze) {
    function n(e) {
      void 0 !== e && parseFloat(e) < 1 && console.warn('THREE.Color: Alpha component of ' + t + ' will be ignored.');
    }
    let i;
    if ((i = /^(\w+)\(([^\)]*)\)/.exec(t))) {
      let r;
      const s = i[1],
        a = i[2];
      switch (s) {
        case 'rgb':
        case 'rgba':
          if ((r = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a)))
            return (
              n(r[4]),
              this.setRGB(
                Math.min(255, parseInt(r[1], 10)) / 255,
                Math.min(255, parseInt(r[2], 10)) / 255,
                Math.min(255, parseInt(r[3], 10)) / 255,
                e
              )
            );
          if ((r = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a)))
            return (
              n(r[4]),
              this.setRGB(
                Math.min(100, parseInt(r[1], 10)) / 100,
                Math.min(100, parseInt(r[2], 10)) / 100,
                Math.min(100, parseInt(r[3], 10)) / 100,
                e
              )
            );
          break;
        case 'hsl':
        case 'hsla':
          if ((r = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a)))
            return (n(r[4]), this.setHSL(parseFloat(r[1]) / 360, parseFloat(r[2]) / 100, parseFloat(r[3]) / 100, e));
          break;
        default:
          console.warn('THREE.Color: Unknown color model ' + t);
      }
    } else if ((i = /^\#([A-Fa-f\d]+)$/.exec(t))) {
      const n = i[1],
        r = n.length;
      if (3 === r)
        return this.setRGB(
          parseInt(n.charAt(0), 16) / 15,
          parseInt(n.charAt(1), 16) / 15,
          parseInt(n.charAt(2), 16) / 15,
          e
        );
      if (6 === r) return this.setHex(parseInt(n, 16), e);
      console.warn('THREE.Color: Invalid hex color ' + t);
    } else if (t && t.length > 0) return this.setColorName(t, e);
    return this;
  }
  setColorName(t, e = ze) {
    const n = ji[t.toLowerCase()];
    return (void 0 !== n ? this.setHex(n, e) : console.warn('THREE.Color: Unknown color ' + t), this);
  }
  clone() {
    return new this.constructor(this.r, this.g, this.b);
  }
  copy(t) {
    return ((this.r = t.r), (this.g = t.g), (this.b = t.b), this);
  }
  copySRGBToLinear(t) {
    return ((this.r = fn(t.r)), (this.g = fn(t.g)), (this.b = fn(t.b)), this);
  }
  copyLinearToSRGB(t) {
    return ((this.r = mn(t.r)), (this.g = mn(t.g)), (this.b = mn(t.b)), this);
  }
  convertSRGBToLinear() {
    return (this.copySRGBToLinear(this), this);
  }
  convertLinearToSRGB() {
    return (this.copyLinearToSRGB(this), this);
  }
  getHex(t = ze) {
    return (
      pn.workingToColorSpace(Xi.copy(this), t),
      65536 * Math.round(Xe(255 * Xi.r, 0, 255)) +
        256 * Math.round(Xe(255 * Xi.g, 0, 255)) +
        Math.round(Xe(255 * Xi.b, 0, 255))
    );
  }
  getHexString(t = ze) {
    return ('000000' + this.getHex(t).toString(16)).slice(-6);
  }
  getHSL(t, e = pn.workingColorSpace) {
    pn.workingToColorSpace(Xi.copy(this), e);
    const n = Xi.r,
      i = Xi.g,
      r = Xi.b,
      s = Math.max(n, i, r),
      a = Math.min(n, i, r);
    let o, l;
    const u = (a + s) / 2;
    if (a === s) ((o = 0), (l = 0));
    else {
      const t = s - a;
      switch (((l = u <= 0.5 ? t / (s + a) : t / (2 - s - a)), s)) {
        case n:
          o = (i - r) / t + (i < r ? 6 : 0);
          break;
        case i:
          o = (r - n) / t + 2;
          break;
        case r:
          o = (n - i) / t + 4;
      }
      o /= 6;
    }
    return ((t.h = o), (t.s = l), (t.l = u), t);
  }
  getRGB(t, e = pn.workingColorSpace) {
    return (pn.workingToColorSpace(Xi.copy(this), e), (t.r = Xi.r), (t.g = Xi.g), (t.b = Xi.b), t);
  }
  getStyle(t = ze) {
    pn.workingToColorSpace(Xi.copy(this), t);
    const e = Xi.r,
      n = Xi.g,
      i = Xi.b;
    return t !== ze
      ? `color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`
      : `rgb(${Math.round(255 * e)},${Math.round(255 * n)},${Math.round(255 * i)})`;
  }
  offsetHSL(t, e, n) {
    return (this.getHSL(Wi), this.setHSL(Wi.h + t, Wi.s + e, Wi.l + n));
  }
  add(t) {
    return ((this.r += t.r), (this.g += t.g), (this.b += t.b), this);
  }
  addColors(t, e) {
    return ((this.r = t.r + e.r), (this.g = t.g + e.g), (this.b = t.b + e.b), this);
  }
  addScalar(t) {
    return ((this.r += t), (this.g += t), (this.b += t), this);
  }
  sub(t) {
    return (
      (this.r = Math.max(0, this.r - t.r)),
      (this.g = Math.max(0, this.g - t.g)),
      (this.b = Math.max(0, this.b - t.b)),
      this
    );
  }
  multiply(t) {
    return ((this.r *= t.r), (this.g *= t.g), (this.b *= t.b), this);
  }
  multiplyScalar(t) {
    return ((this.r *= t), (this.g *= t), (this.b *= t), this);
  }
  lerp(t, e) {
    return ((this.r += (t.r - this.r) * e), (this.g += (t.g - this.g) * e), (this.b += (t.b - this.b) * e), this);
  }
  lerpColors(t, e, n) {
    return ((this.r = t.r + (e.r - t.r) * n), (this.g = t.g + (e.g - t.g) * n), (this.b = t.b + (e.b - t.b) * n), this);
  }
  lerpHSL(t, e) {
    (this.getHSL(Wi), t.getHSL(Hi));
    const n = Ze(Wi.h, Hi.h, e),
      i = Ze(Wi.s, Hi.s, e),
      r = Ze(Wi.l, Hi.l, e);
    return (this.setHSL(n, i, r), this);
  }
  setFromVector3(t) {
    return ((this.r = t.x), (this.g = t.y), (this.b = t.z), this);
  }
  applyMatrix3(t) {
    const e = this.r,
      n = this.g,
      i = this.b,
      r = t.elements;
    return (
      (this.r = r[0] * e + r[3] * n + r[6] * i),
      (this.g = r[1] * e + r[4] * n + r[7] * i),
      (this.b = r[2] * e + r[5] * n + r[8] * i),
      this
    );
  }
  equals(t) {
    return t.r === this.r && t.g === this.g && t.b === this.b;
  }
  fromArray(t, e = 0) {
    return ((this.r = t[e]), (this.g = t[e + 1]), (this.b = t[e + 2]), this);
  }
  toArray(t = [], e = 0) {
    return ((t[e] = this.r), (t[e + 1] = this.g), (t[e + 2] = this.b), t);
  }
  fromBufferAttribute(t, e) {
    return ((this.r = t.getX(e)), (this.g = t.getY(e)), (this.b = t.getZ(e)), this);
  }
  toJSON() {
    return this.getHex();
  }
  *[Symbol.iterator]() {
    (yield this.r, yield this.g, yield this.b);
  }
}
const Xi = new Gi();
Gi.NAMES = ji;
let Yi = 0;
class Zi extends Ve {
  constructor() {
    (super(),
      (this.isMaterial = !0),
      Object.defineProperty(this, 'id', { value: Yi++ }),
      (this.uuid = Ge()),
      (this.name = ''),
      (this.type = 'Material'),
      (this.blending = 1),
      (this.side = 0),
      (this.vertexColors = !1),
      (this.opacity = 1),
      (this.transparent = !1),
      (this.alphaHash = !1),
      (this.blendSrc = 204),
      (this.blendDst = 205),
      (this.blendEquation = 100),
      (this.blendSrcAlpha = null),
      (this.blendDstAlpha = null),
      (this.blendEquationAlpha = null),
      (this.blendColor = new Gi(0, 0, 0)),
      (this.blendAlpha = 0),
      (this.depthFunc = 3),
      (this.depthTest = !0),
      (this.depthWrite = !0),
      (this.stencilWriteMask = 255),
      (this.stencilFunc = 519),
      (this.stencilRef = 0),
      (this.stencilFuncMask = 255),
      (this.stencilFail = Le),
      (this.stencilZFail = Le),
      (this.stencilZPass = Le),
      (this.stencilWrite = !1),
      (this.clippingPlanes = null),
      (this.clipIntersection = !1),
      (this.clipShadows = !1),
      (this.shadowSide = null),
      (this.colorWrite = !0),
      (this.precision = null),
      (this.polygonOffset = !1),
      (this.polygonOffsetFactor = 0),
      (this.polygonOffsetUnits = 0),
      (this.dithering = !1),
      (this.alphaToCoverage = !1),
      (this.premultipliedAlpha = !1),
      (this.forceSinglePass = !1),
      (this.allowOverride = !0),
      (this.visible = !0),
      (this.toneMapped = !0),
      (this.userData = {}),
      (this.version = 0),
      (this._alphaTest = 0));
  }
  get alphaTest() {
    return this._alphaTest;
  }
  set alphaTest(t) {
    (this._alphaTest > 0 != t > 0 && this.version++, (this._alphaTest = t));
  }
  onBeforeRender() {}
  onBeforeCompile() {}
  customProgramCacheKey() {
    return this.onBeforeCompile.toString();
  }
  setValues(t) {
    if (void 0 !== t)
      for (const e in t) {
        const n = t[e];
        if (void 0 === n) {
          console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);
          continue;
        }
        const i = this[e];
        void 0 !== i
          ? i && i.isColor
            ? i.set(n)
            : i && i.isVector3 && n && n.isVector3
              ? i.copy(n)
              : (this[e] = n)
          : console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);
      }
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t;
    e && (t = { textures: {}, images: {} });
    const n = { metadata: { version: 4.7, type: 'Material', generator: 'Material.toJSON' } };
    function i(t) {
      const e = [];
      for (const n in t) {
        const i = t[n];
        (delete i.metadata, e.push(i));
      }
      return e;
    }
    if (
      ((n.uuid = this.uuid),
      (n.type = this.type),
      '' !== this.name && (n.name = this.name),
      this.color && this.color.isColor && (n.color = this.color.getHex()),
      void 0 !== this.roughness && (n.roughness = this.roughness),
      void 0 !== this.metalness && (n.metalness = this.metalness),
      void 0 !== this.sheen && (n.sheen = this.sheen),
      this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()),
      void 0 !== this.sheenRoughness && (n.sheenRoughness = this.sheenRoughness),
      this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()),
      void 0 !== this.emissiveIntensity &&
        1 !== this.emissiveIntensity &&
        (n.emissiveIntensity = this.emissiveIntensity),
      this.specular && this.specular.isColor && (n.specular = this.specular.getHex()),
      void 0 !== this.specularIntensity && (n.specularIntensity = this.specularIntensity),
      this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()),
      void 0 !== this.shininess && (n.shininess = this.shininess),
      void 0 !== this.clearcoat && (n.clearcoat = this.clearcoat),
      void 0 !== this.clearcoatRoughness && (n.clearcoatRoughness = this.clearcoatRoughness),
      this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(t).uuid),
      this.clearcoatRoughnessMap &&
        this.clearcoatRoughnessMap.isTexture &&
        (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(t).uuid),
      this.clearcoatNormalMap &&
        this.clearcoatNormalMap.isTexture &&
        ((n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(t).uuid),
        (n.clearcoatNormalScale = this.clearcoatNormalScale.toArray())),
      void 0 !== this.dispersion && (n.dispersion = this.dispersion),
      void 0 !== this.iridescence && (n.iridescence = this.iridescence),
      void 0 !== this.iridescenceIOR && (n.iridescenceIOR = this.iridescenceIOR),
      void 0 !== this.iridescenceThicknessRange && (n.iridescenceThicknessRange = this.iridescenceThicknessRange),
      this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(t).uuid),
      this.iridescenceThicknessMap &&
        this.iridescenceThicknessMap.isTexture &&
        (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(t).uuid),
      void 0 !== this.anisotropy && (n.anisotropy = this.anisotropy),
      void 0 !== this.anisotropyRotation && (n.anisotropyRotation = this.anisotropyRotation),
      this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(t).uuid),
      this.map && this.map.isTexture && (n.map = this.map.toJSON(t).uuid),
      this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(t).uuid),
      this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(t).uuid),
      this.lightMap &&
        this.lightMap.isTexture &&
        ((n.lightMap = this.lightMap.toJSON(t).uuid), (n.lightMapIntensity = this.lightMapIntensity)),
      this.aoMap &&
        this.aoMap.isTexture &&
        ((n.aoMap = this.aoMap.toJSON(t).uuid), (n.aoMapIntensity = this.aoMapIntensity)),
      this.bumpMap &&
        this.bumpMap.isTexture &&
        ((n.bumpMap = this.bumpMap.toJSON(t).uuid), (n.bumpScale = this.bumpScale)),
      this.normalMap &&
        this.normalMap.isTexture &&
        ((n.normalMap = this.normalMap.toJSON(t).uuid),
        (n.normalMapType = this.normalMapType),
        (n.normalScale = this.normalScale.toArray())),
      this.displacementMap &&
        this.displacementMap.isTexture &&
        ((n.displacementMap = this.displacementMap.toJSON(t).uuid),
        (n.displacementScale = this.displacementScale),
        (n.displacementBias = this.displacementBias)),
      this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(t).uuid),
      this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(t).uuid),
      this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(t).uuid),
      this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(t).uuid),
      this.specularIntensityMap &&
        this.specularIntensityMap.isTexture &&
        (n.specularIntensityMap = this.specularIntensityMap.toJSON(t).uuid),
      this.specularColorMap &&
        this.specularColorMap.isTexture &&
        (n.specularColorMap = this.specularColorMap.toJSON(t).uuid),
      this.envMap &&
        this.envMap.isTexture &&
        ((n.envMap = this.envMap.toJSON(t).uuid), void 0 !== this.combine && (n.combine = this.combine)),
      void 0 !== this.envMapRotation && (n.envMapRotation = this.envMapRotation.toArray()),
      void 0 !== this.envMapIntensity && (n.envMapIntensity = this.envMapIntensity),
      void 0 !== this.reflectivity && (n.reflectivity = this.reflectivity),
      void 0 !== this.refractionRatio && (n.refractionRatio = this.refractionRatio),
      this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(t).uuid),
      void 0 !== this.transmission && (n.transmission = this.transmission),
      this.transmissionMap &&
        this.transmissionMap.isTexture &&
        (n.transmissionMap = this.transmissionMap.toJSON(t).uuid),
      void 0 !== this.thickness && (n.thickness = this.thickness),
      this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(t).uuid),
      void 0 !== this.attenuationDistance &&
        this.attenuationDistance !== 1 / 0 &&
        (n.attenuationDistance = this.attenuationDistance),
      void 0 !== this.attenuationColor && (n.attenuationColor = this.attenuationColor.getHex()),
      void 0 !== this.size && (n.size = this.size),
      null !== this.shadowSide && (n.shadowSide = this.shadowSide),
      void 0 !== this.sizeAttenuation && (n.sizeAttenuation = this.sizeAttenuation),
      1 !== this.blending && (n.blending = this.blending),
      0 !== this.side && (n.side = this.side),
      !0 === this.vertexColors && (n.vertexColors = !0),
      this.opacity < 1 && (n.opacity = this.opacity),
      !0 === this.transparent && (n.transparent = !0),
      204 !== this.blendSrc && (n.blendSrc = this.blendSrc),
      205 !== this.blendDst && (n.blendDst = this.blendDst),
      100 !== this.blendEquation && (n.blendEquation = this.blendEquation),
      null !== this.blendSrcAlpha && (n.blendSrcAlpha = this.blendSrcAlpha),
      null !== this.blendDstAlpha && (n.blendDstAlpha = this.blendDstAlpha),
      null !== this.blendEquationAlpha && (n.blendEquationAlpha = this.blendEquationAlpha),
      this.blendColor && this.blendColor.isColor && (n.blendColor = this.blendColor.getHex()),
      0 !== this.blendAlpha && (n.blendAlpha = this.blendAlpha),
      3 !== this.depthFunc && (n.depthFunc = this.depthFunc),
      !1 === this.depthTest && (n.depthTest = this.depthTest),
      !1 === this.depthWrite && (n.depthWrite = this.depthWrite),
      !1 === this.colorWrite && (n.colorWrite = this.colorWrite),
      255 !== this.stencilWriteMask && (n.stencilWriteMask = this.stencilWriteMask),
      519 !== this.stencilFunc && (n.stencilFunc = this.stencilFunc),
      0 !== this.stencilRef && (n.stencilRef = this.stencilRef),
      255 !== this.stencilFuncMask && (n.stencilFuncMask = this.stencilFuncMask),
      this.stencilFail !== Le && (n.stencilFail = this.stencilFail),
      this.stencilZFail !== Le && (n.stencilZFail = this.stencilZFail),
      this.stencilZPass !== Le && (n.stencilZPass = this.stencilZPass),
      !0 === this.stencilWrite && (n.stencilWrite = this.stencilWrite),
      void 0 !== this.rotation && 0 !== this.rotation && (n.rotation = this.rotation),
      !0 === this.polygonOffset && (n.polygonOffset = !0),
      0 !== this.polygonOffsetFactor && (n.polygonOffsetFactor = this.polygonOffsetFactor),
      0 !== this.polygonOffsetUnits && (n.polygonOffsetUnits = this.polygonOffsetUnits),
      void 0 !== this.linewidth && 1 !== this.linewidth && (n.linewidth = this.linewidth),
      void 0 !== this.dashSize && (n.dashSize = this.dashSize),
      void 0 !== this.gapSize && (n.gapSize = this.gapSize),
      void 0 !== this.scale && (n.scale = this.scale),
      !0 === this.dithering && (n.dithering = !0),
      this.alphaTest > 0 && (n.alphaTest = this.alphaTest),
      !0 === this.alphaHash && (n.alphaHash = !0),
      !0 === this.alphaToCoverage && (n.alphaToCoverage = !0),
      !0 === this.premultipliedAlpha && (n.premultipliedAlpha = !0),
      !0 === this.forceSinglePass && (n.forceSinglePass = !0),
      !0 === this.wireframe && (n.wireframe = !0),
      this.wireframeLinewidth > 1 && (n.wireframeLinewidth = this.wireframeLinewidth),
      'round' !== this.wireframeLinecap && (n.wireframeLinecap = this.wireframeLinecap),
      'round' !== this.wireframeLinejoin && (n.wireframeLinejoin = this.wireframeLinejoin),
      !0 === this.flatShading && (n.flatShading = !0),
      !1 === this.visible && (n.visible = !1),
      !1 === this.toneMapped && (n.toneMapped = !1),
      !1 === this.fog && (n.fog = !1),
      Object.keys(this.userData).length > 0 && (n.userData = this.userData),
      e)
    ) {
      const e = i(t.textures),
        r = i(t.images);
      (e.length > 0 && (n.textures = e), r.length > 0 && (n.images = r));
    }
    return n;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    ((this.name = t.name),
      (this.blending = t.blending),
      (this.side = t.side),
      (this.vertexColors = t.vertexColors),
      (this.opacity = t.opacity),
      (this.transparent = t.transparent),
      (this.blendSrc = t.blendSrc),
      (this.blendDst = t.blendDst),
      (this.blendEquation = t.blendEquation),
      (this.blendSrcAlpha = t.blendSrcAlpha),
      (this.blendDstAlpha = t.blendDstAlpha),
      (this.blendEquationAlpha = t.blendEquationAlpha),
      this.blendColor.copy(t.blendColor),
      (this.blendAlpha = t.blendAlpha),
      (this.depthFunc = t.depthFunc),
      (this.depthTest = t.depthTest),
      (this.depthWrite = t.depthWrite),
      (this.stencilWriteMask = t.stencilWriteMask),
      (this.stencilFunc = t.stencilFunc),
      (this.stencilRef = t.stencilRef),
      (this.stencilFuncMask = t.stencilFuncMask),
      (this.stencilFail = t.stencilFail),
      (this.stencilZFail = t.stencilZFail),
      (this.stencilZPass = t.stencilZPass),
      (this.stencilWrite = t.stencilWrite));
    const e = t.clippingPlanes;
    let n = null;
    if (null !== e) {
      const t = e.length;
      n = new Array(t);
      for (let i = 0; i !== t; ++i) n[i] = e[i].clone();
    }
    return (
      (this.clippingPlanes = n),
      (this.clipIntersection = t.clipIntersection),
      (this.clipShadows = t.clipShadows),
      (this.shadowSide = t.shadowSide),
      (this.colorWrite = t.colorWrite),
      (this.precision = t.precision),
      (this.polygonOffset = t.polygonOffset),
      (this.polygonOffsetFactor = t.polygonOffsetFactor),
      (this.polygonOffsetUnits = t.polygonOffsetUnits),
      (this.dithering = t.dithering),
      (this.alphaTest = t.alphaTest),
      (this.alphaHash = t.alphaHash),
      (this.alphaToCoverage = t.alphaToCoverage),
      (this.premultipliedAlpha = t.premultipliedAlpha),
      (this.forceSinglePass = t.forceSinglePass),
      (this.visible = t.visible),
      (this.toneMapped = t.toneMapped),
      (this.userData = JSON.parse(JSON.stringify(t.userData))),
      this
    );
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
}
class $i extends Zi {
  constructor(t) {
    (super(),
      (this.isMeshBasicMaterial = !0),
      (this.type = 'MeshBasicMaterial'),
      (this.color = new Gi(16777215)),
      (this.map = null),
      (this.lightMap = null),
      (this.lightMapIntensity = 1),
      (this.aoMap = null),
      (this.aoMapIntensity = 1),
      (this.specularMap = null),
      (this.alphaMap = null),
      (this.envMap = null),
      (this.envMapRotation = new hi()),
      (this.combine = 0),
      (this.reflectivity = 1),
      (this.refractionRatio = 0.98),
      (this.wireframe = !1),
      (this.wireframeLinewidth = 1),
      (this.wireframeLinecap = 'round'),
      (this.wireframeLinejoin = 'round'),
      (this.fog = !0),
      this.setValues(t));
  }
  copy(t) {
    return (
      super.copy(t),
      this.color.copy(t.color),
      (this.map = t.map),
      (this.lightMap = t.lightMap),
      (this.lightMapIntensity = t.lightMapIntensity),
      (this.aoMap = t.aoMap),
      (this.aoMapIntensity = t.aoMapIntensity),
      (this.specularMap = t.specularMap),
      (this.alphaMap = t.alphaMap),
      (this.envMap = t.envMap),
      this.envMapRotation.copy(t.envMapRotation),
      (this.combine = t.combine),
      (this.reflectivity = t.reflectivity),
      (this.refractionRatio = t.refractionRatio),
      (this.wireframe = t.wireframe),
      (this.wireframeLinewidth = t.wireframeLinewidth),
      (this.wireframeLinecap = t.wireframeLinecap),
      (this.wireframeLinejoin = t.wireframeLinejoin),
      (this.fog = t.fog),
      this
    );
  }
}
const Qi = new en(),
  Ji = new Ke();
let Ki = 0;
class tr {
  constructor(t, e, n = !1) {
    if (Array.isArray(t)) throw new TypeError('THREE.BufferAttribute: array should be a Typed Array.');
    ((this.isBufferAttribute = !0),
      Object.defineProperty(this, 'id', { value: Ki++ }),
      (this.name = ''),
      (this.array = t),
      (this.itemSize = e),
      (this.count = void 0 !== t ? t.length / e : 0),
      (this.normalized = n),
      (this.usage = De),
      (this.updateRanges = []),
      (this.gpuType = 1015),
      (this.version = 0));
  }
  onUploadCallback() {}
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
  setUsage(t) {
    return ((this.usage = t), this);
  }
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  copy(t) {
    return (
      (this.name = t.name),
      (this.array = new t.array.constructor(t.array)),
      (this.itemSize = t.itemSize),
      (this.count = t.count),
      (this.normalized = t.normalized),
      (this.usage = t.usage),
      (this.gpuType = t.gpuType),
      this
    );
  }
  copyAt(t, e, n) {
    ((t *= this.itemSize), (n *= e.itemSize));
    for (let i = 0, r = this.itemSize; i < r; i++) this.array[t + i] = e.array[n + i];
    return this;
  }
  copyArray(t) {
    return (this.array.set(t), this);
  }
  applyMatrix3(t) {
    if (2 === this.itemSize)
      for (let e = 0, n = this.count; e < n; e++)
        (Ji.fromBufferAttribute(this, e), Ji.applyMatrix3(t), this.setXY(e, Ji.x, Ji.y));
    else if (3 === this.itemSize)
      for (let e = 0, n = this.count; e < n; e++)
        (Qi.fromBufferAttribute(this, e), Qi.applyMatrix3(t), this.setXYZ(e, Qi.x, Qi.y, Qi.z));
    return this;
  }
  applyMatrix4(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (Qi.fromBufferAttribute(this, e), Qi.applyMatrix4(t), this.setXYZ(e, Qi.x, Qi.y, Qi.z));
    return this;
  }
  applyNormalMatrix(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (Qi.fromBufferAttribute(this, e), Qi.applyNormalMatrix(t), this.setXYZ(e, Qi.x, Qi.y, Qi.z));
    return this;
  }
  transformDirection(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (Qi.fromBufferAttribute(this, e), Qi.transformDirection(t), this.setXYZ(e, Qi.x, Qi.y, Qi.z));
    return this;
  }
  set(t, e = 0) {
    return (this.array.set(t, e), this);
  }
  getComponent(t, e) {
    let n = this.array[t * this.itemSize + e];
    return (this.normalized && (n = $e(n, this.array)), n);
  }
  setComponent(t, e, n) {
    return (this.normalized && (n = Qe(n, this.array)), (this.array[t * this.itemSize + e] = n), this);
  }
  getX(t) {
    let e = this.array[t * this.itemSize];
    return (this.normalized && (e = $e(e, this.array)), e);
  }
  setX(t, e) {
    return (this.normalized && (e = Qe(e, this.array)), (this.array[t * this.itemSize] = e), this);
  }
  getY(t) {
    let e = this.array[t * this.itemSize + 1];
    return (this.normalized && (e = $e(e, this.array)), e);
  }
  setY(t, e) {
    return (this.normalized && (e = Qe(e, this.array)), (this.array[t * this.itemSize + 1] = e), this);
  }
  getZ(t) {
    let e = this.array[t * this.itemSize + 2];
    return (this.normalized && (e = $e(e, this.array)), e);
  }
  setZ(t, e) {
    return (this.normalized && (e = Qe(e, this.array)), (this.array[t * this.itemSize + 2] = e), this);
  }
  getW(t) {
    let e = this.array[t * this.itemSize + 3];
    return (this.normalized && (e = $e(e, this.array)), e);
  }
  setW(t, e) {
    return (this.normalized && (e = Qe(e, this.array)), (this.array[t * this.itemSize + 3] = e), this);
  }
  setXY(t, e, n) {
    return (
      (t *= this.itemSize),
      this.normalized && ((e = Qe(e, this.array)), (n = Qe(n, this.array))),
      (this.array[t + 0] = e),
      (this.array[t + 1] = n),
      this
    );
  }
  setXYZ(t, e, n, i) {
    return (
      (t *= this.itemSize),
      this.normalized && ((e = Qe(e, this.array)), (n = Qe(n, this.array)), (i = Qe(i, this.array))),
      (this.array[t + 0] = e),
      (this.array[t + 1] = n),
      (this.array[t + 2] = i),
      this
    );
  }
  setXYZW(t, e, n, i, r) {
    return (
      (t *= this.itemSize),
      this.normalized &&
        ((e = Qe(e, this.array)), (n = Qe(n, this.array)), (i = Qe(i, this.array)), (r = Qe(r, this.array))),
      (this.array[t + 0] = e),
      (this.array[t + 1] = n),
      (this.array[t + 2] = i),
      (this.array[t + 3] = r),
      this
    );
  }
  onUpload(t) {
    return ((this.onUploadCallback = t), this);
  }
  clone() {
    return new this.constructor(this.array, this.itemSize).copy(this);
  }
  toJSON() {
    const t = {
      itemSize: this.itemSize,
      type: this.array.constructor.name,
      array: Array.from(this.array),
      normalized: this.normalized,
    };
    return ('' !== this.name && (t.name = this.name), this.usage !== De && (t.usage = this.usage), t);
  }
}
class er extends tr {
  constructor(t, e, n) {
    super(new Uint16Array(t), e, n);
  }
}
class nr extends tr {
  constructor(t, e, n) {
    super(new Uint32Array(t), e, n);
  }
}
class ir extends tr {
  constructor(t, e, n) {
    super(new Float32Array(t), e, n);
  }
}
let rr = 0;
const sr = new ti(),
  ar = new Ai(),
  or = new en(),
  lr = new An(),
  ur = new An(),
  hr = new en();
class cr extends Ve {
  constructor() {
    (super(),
      (this.isBufferGeometry = !0),
      Object.defineProperty(this, 'id', { value: rr++ }),
      (this.uuid = Ge()),
      (this.name = ''),
      (this.type = 'BufferGeometry'),
      (this.index = null),
      (this.indirect = null),
      (this.attributes = {}),
      (this.morphAttributes = {}),
      (this.morphTargetsRelative = !1),
      (this.groups = []),
      (this.boundingBox = null),
      (this.boundingSphere = null),
      (this.drawRange = { start: 0, count: 1 / 0 }),
      (this.userData = {}));
  }
  getIndex() {
    return this.index;
  }
  setIndex(t) {
    return (
      Array.isArray(t)
        ? (this.index = new (
            (function (t) {
              for (let e = t.length - 1; e >= 0; --e) if (t[e] >= 65535) return !0;
              return !1;
            })(t)
              ? nr
              : er
          )(t, 1))
        : (this.index = t),
      this
    );
  }
  setIndirect(t) {
    return ((this.indirect = t), this);
  }
  getIndirect() {
    return this.indirect;
  }
  getAttribute(t) {
    return this.attributes[t];
  }
  setAttribute(t, e) {
    return ((this.attributes[t] = e), this);
  }
  deleteAttribute(t) {
    return (delete this.attributes[t], this);
  }
  hasAttribute(t) {
    return void 0 !== this.attributes[t];
  }
  addGroup(t, e, n = 0) {
    this.groups.push({ start: t, count: e, materialIndex: n });
  }
  clearGroups() {
    this.groups = [];
  }
  setDrawRange(t, e) {
    ((this.drawRange.start = t), (this.drawRange.count = e));
  }
  applyMatrix4(t) {
    const e = this.attributes.position;
    void 0 !== e && (e.applyMatrix4(t), (e.needsUpdate = !0));
    const n = this.attributes.normal;
    if (void 0 !== n) {
      const e = new sn().getNormalMatrix(t);
      (n.applyNormalMatrix(e), (n.needsUpdate = !0));
    }
    const i = this.attributes.tangent;
    return (
      void 0 !== i && (i.transformDirection(t), (i.needsUpdate = !0)),
      null !== this.boundingBox && this.computeBoundingBox(),
      null !== this.boundingSphere && this.computeBoundingSphere(),
      this
    );
  }
  applyQuaternion(t) {
    return (sr.makeRotationFromQuaternion(t), this.applyMatrix4(sr), this);
  }
  rotateX(t) {
    return (sr.makeRotationX(t), this.applyMatrix4(sr), this);
  }
  rotateY(t) {
    return (sr.makeRotationY(t), this.applyMatrix4(sr), this);
  }
  rotateZ(t) {
    return (sr.makeRotationZ(t), this.applyMatrix4(sr), this);
  }
  translate(t, e, n) {
    return (sr.makeTranslation(t, e, n), this.applyMatrix4(sr), this);
  }
  scale(t, e, n) {
    return (sr.makeScale(t, e, n), this.applyMatrix4(sr), this);
  }
  lookAt(t) {
    return (ar.lookAt(t), ar.updateMatrix(), this.applyMatrix4(ar.matrix), this);
  }
  center() {
    return (this.computeBoundingBox(), this.boundingBox.getCenter(or).negate(), this.translate(or.x, or.y, or.z), this);
  }
  setFromPoints(t) {
    const e = this.getAttribute('position');
    if (void 0 === e) {
      const e = [];
      for (let n = 0, i = t.length; n < i; n++) {
        const i = t[n];
        e.push(i.x, i.y, i.z || 0);
      }
      this.setAttribute('position', new ir(e, 3));
    } else {
      const n = Math.min(t.length, e.count);
      for (let i = 0; i < n; i++) {
        const n = t[i];
        e.setXYZ(i, n.x, n.y, n.z || 0);
      }
      (t.length > e.count &&
        console.warn(
          'THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.'
        ),
        (e.needsUpdate = !0));
    }
    return this;
  }
  computeBoundingBox() {
    null === this.boundingBox && (this.boundingBox = new An());
    const t = this.attributes.position,
      e = this.morphAttributes.position;
    if (t && t.isGLBufferAttribute)
      return (
        console.error(
          'THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.',
          this
        ),
        void this.boundingBox.set(new en(-1 / 0, -1 / 0, -1 / 0), new en(1 / 0, 1 / 0, 1 / 0))
      );
    if (void 0 !== t) {
      if ((this.boundingBox.setFromBufferAttribute(t), e))
        for (let t = 0, n = e.length; t < n; t++) {
          const n = e[t];
          (lr.setFromBufferAttribute(n),
            this.morphTargetsRelative
              ? (hr.addVectors(this.boundingBox.min, lr.min),
                this.boundingBox.expandByPoint(hr),
                hr.addVectors(this.boundingBox.max, lr.max),
                this.boundingBox.expandByPoint(hr))
              : (this.boundingBox.expandByPoint(lr.min), this.boundingBox.expandByPoint(lr.max)));
        }
    } else this.boundingBox.makeEmpty();
    (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) &&
      console.error(
        'THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',
        this
      );
  }
  computeBoundingSphere() {
    null === this.boundingSphere && (this.boundingSphere = new qn());
    const t = this.attributes.position,
      e = this.morphAttributes.position;
    if (t && t.isGLBufferAttribute)
      return (
        console.error(
          'THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.',
          this
        ),
        void this.boundingSphere.set(new en(), 1 / 0)
      );
    if (t) {
      const n = this.boundingSphere.center;
      if ((lr.setFromBufferAttribute(t), e))
        for (let t = 0, n = e.length; t < n; t++) {
          const n = e[t];
          (ur.setFromBufferAttribute(n),
            this.morphTargetsRelative
              ? (hr.addVectors(lr.min, ur.min),
                lr.expandByPoint(hr),
                hr.addVectors(lr.max, ur.max),
                lr.expandByPoint(hr))
              : (lr.expandByPoint(ur.min), lr.expandByPoint(ur.max)));
        }
      lr.getCenter(n);
      let i = 0;
      for (let e = 0, r = t.count; e < r; e++)
        (hr.fromBufferAttribute(t, e), (i = Math.max(i, n.distanceToSquared(hr))));
      if (e)
        for (let r = 0, s = e.length; r < s; r++) {
          const s = e[r],
            a = this.morphTargetsRelative;
          for (let e = 0, r = s.count; e < r; e++)
            (hr.fromBufferAttribute(s, e),
              a && (or.fromBufferAttribute(t, e), hr.add(or)),
              (i = Math.max(i, n.distanceToSquared(hr))));
        }
      ((this.boundingSphere.radius = Math.sqrt(i)),
        isNaN(this.boundingSphere.radius) &&
          console.error(
            'THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',
            this
          ));
    }
  }
  computeTangents() {
    const t = this.index,
      e = this.attributes;
    if (null === t || void 0 === e.position || void 0 === e.normal || void 0 === e.uv)
      return void console.error(
        'THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)'
      );
    const n = e.position,
      i = e.normal,
      r = e.uv;
    !1 === this.hasAttribute('tangent') && this.setAttribute('tangent', new tr(new Float32Array(4 * n.count), 4));
    const s = this.getAttribute('tangent'),
      a = [],
      o = [];
    for (let t = 0; t < n.count; t++) ((a[t] = new en()), (o[t] = new en()));
    const l = new en(),
      u = new en(),
      h = new en(),
      c = new Ke(),
      d = new Ke(),
      p = new Ke(),
      f = new en(),
      m = new en();
    function g(t, e, i) {
      (l.fromBufferAttribute(n, t),
        u.fromBufferAttribute(n, e),
        h.fromBufferAttribute(n, i),
        c.fromBufferAttribute(r, t),
        d.fromBufferAttribute(r, e),
        p.fromBufferAttribute(r, i),
        u.sub(l),
        h.sub(l),
        d.sub(c),
        p.sub(c));
      const s = 1 / (d.x * p.y - p.x * d.y);
      isFinite(s) &&
        (f.copy(u).multiplyScalar(p.y).addScaledVector(h, -d.y).multiplyScalar(s),
        m.copy(h).multiplyScalar(d.x).addScaledVector(u, -p.x).multiplyScalar(s),
        a[t].add(f),
        a[e].add(f),
        a[i].add(f),
        o[t].add(m),
        o[e].add(m),
        o[i].add(m));
    }
    let y = this.groups;
    0 === y.length && (y = [{ start: 0, count: t.count }]);
    for (let e = 0, n = y.length; e < n; ++e) {
      const n = y[e],
        i = n.start;
      for (let e = i, r = i + n.count; e < r; e += 3) g(t.getX(e + 0), t.getX(e + 1), t.getX(e + 2));
    }
    const v = new en(),
      x = new en(),
      b = new en(),
      w = new en();
    function _(t) {
      (b.fromBufferAttribute(i, t), w.copy(b));
      const e = a[t];
      (v.copy(e), v.sub(b.multiplyScalar(b.dot(e))).normalize(), x.crossVectors(w, e));
      const n = x.dot(o[t]) < 0 ? -1 : 1;
      s.setXYZW(t, v.x, v.y, v.z, n);
    }
    for (let e = 0, n = y.length; e < n; ++e) {
      const n = y[e],
        i = n.start;
      for (let e = i, r = i + n.count; e < r; e += 3) (_(t.getX(e + 0)), _(t.getX(e + 1)), _(t.getX(e + 2)));
    }
  }
  computeVertexNormals() {
    const t = this.index,
      e = this.getAttribute('position');
    if (void 0 !== e) {
      let n = this.getAttribute('normal');
      if (void 0 === n) ((n = new tr(new Float32Array(3 * e.count), 3)), this.setAttribute('normal', n));
      else for (let t = 0, e = n.count; t < e; t++) n.setXYZ(t, 0, 0, 0);
      const i = new en(),
        r = new en(),
        s = new en(),
        a = new en(),
        o = new en(),
        l = new en(),
        u = new en(),
        h = new en();
      if (t)
        for (let c = 0, d = t.count; c < d; c += 3) {
          const d = t.getX(c + 0),
            p = t.getX(c + 1),
            f = t.getX(c + 2);
          (i.fromBufferAttribute(e, d),
            r.fromBufferAttribute(e, p),
            s.fromBufferAttribute(e, f),
            u.subVectors(s, r),
            h.subVectors(i, r),
            u.cross(h),
            a.fromBufferAttribute(n, d),
            o.fromBufferAttribute(n, p),
            l.fromBufferAttribute(n, f),
            a.add(u),
            o.add(u),
            l.add(u),
            n.setXYZ(d, a.x, a.y, a.z),
            n.setXYZ(p, o.x, o.y, o.z),
            n.setXYZ(f, l.x, l.y, l.z));
        }
      else
        for (let t = 0, a = e.count; t < a; t += 3)
          (i.fromBufferAttribute(e, t + 0),
            r.fromBufferAttribute(e, t + 1),
            s.fromBufferAttribute(e, t + 2),
            u.subVectors(s, r),
            h.subVectors(i, r),
            u.cross(h),
            n.setXYZ(t + 0, u.x, u.y, u.z),
            n.setXYZ(t + 1, u.x, u.y, u.z),
            n.setXYZ(t + 2, u.x, u.y, u.z));
      (this.normalizeNormals(), (n.needsUpdate = !0));
    }
  }
  normalizeNormals() {
    const t = this.attributes.normal;
    for (let e = 0, n = t.count; e < n; e++)
      (hr.fromBufferAttribute(t, e), hr.normalize(), t.setXYZ(e, hr.x, hr.y, hr.z));
  }
  toNonIndexed() {
    function t(t, e) {
      const n = t.array,
        i = t.itemSize,
        r = t.normalized,
        s = new n.constructor(e.length * i);
      let a = 0,
        o = 0;
      for (let r = 0, l = e.length; r < l; r++) {
        a = t.isInterleavedBufferAttribute ? e[r] * t.data.stride + t.offset : e[r] * i;
        for (let t = 0; t < i; t++) s[o++] = n[a++];
      }
      return new tr(s, i, r);
    }
    if (null === this.index)
      return (console.warn('THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.'), this);
    const e = new cr(),
      n = this.index.array,
      i = this.attributes;
    for (const r in i) {
      const s = t(i[r], n);
      e.setAttribute(r, s);
    }
    const r = this.morphAttributes;
    for (const i in r) {
      const s = [],
        a = r[i];
      for (let e = 0, i = a.length; e < i; e++) {
        const i = t(a[e], n);
        s.push(i);
      }
      e.morphAttributes[i] = s;
    }
    e.morphTargetsRelative = this.morphTargetsRelative;
    const s = this.groups;
    for (let t = 0, n = s.length; t < n; t++) {
      const n = s[t];
      e.addGroup(n.start, n.count, n.materialIndex);
    }
    return e;
  }
  toJSON() {
    const t = { metadata: { version: 4.7, type: 'BufferGeometry', generator: 'BufferGeometry.toJSON' } };
    if (
      ((t.uuid = this.uuid),
      (t.type = this.type),
      '' !== this.name && (t.name = this.name),
      Object.keys(this.userData).length > 0 && (t.userData = this.userData),
      void 0 !== this.parameters)
    ) {
      const e = this.parameters;
      for (const n in e) void 0 !== e[n] && (t[n] = e[n]);
      return t;
    }
    t.data = { attributes: {} };
    const e = this.index;
    null !== e && (t.data.index = { type: e.array.constructor.name, array: Array.prototype.slice.call(e.array) });
    const n = this.attributes;
    for (const e in n) {
      const i = n[e];
      t.data.attributes[e] = i.toJSON(t.data);
    }
    const i = {};
    let r = !1;
    for (const e in this.morphAttributes) {
      const n = this.morphAttributes[e],
        s = [];
      for (let e = 0, i = n.length; e < i; e++) {
        const i = n[e];
        s.push(i.toJSON(t.data));
      }
      s.length > 0 && ((i[e] = s), (r = !0));
    }
    r && ((t.data.morphAttributes = i), (t.data.morphTargetsRelative = this.morphTargetsRelative));
    const s = this.groups;
    s.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(s)));
    const a = this.boundingSphere;
    return (null !== a && (t.data.boundingSphere = a.toJSON()), t);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(t) {
    ((this.index = null),
      (this.attributes = {}),
      (this.morphAttributes = {}),
      (this.groups = []),
      (this.boundingBox = null),
      (this.boundingSphere = null));
    const e = {};
    this.name = t.name;
    const n = t.index;
    null !== n && this.setIndex(n.clone());
    const i = t.attributes;
    for (const t in i) {
      const n = i[t];
      this.setAttribute(t, n.clone(e));
    }
    const r = t.morphAttributes;
    for (const t in r) {
      const n = [],
        i = r[t];
      for (let t = 0, r = i.length; t < r; t++) n.push(i[t].clone(e));
      this.morphAttributes[t] = n;
    }
    this.morphTargetsRelative = t.morphTargetsRelative;
    const s = t.groups;
    for (let t = 0, e = s.length; t < e; t++) {
      const e = s[t];
      this.addGroup(e.start, e.count, e.materialIndex);
    }
    const a = t.boundingBox;
    null !== a && (this.boundingBox = a.clone());
    const o = t.boundingSphere;
    return (
      null !== o && (this.boundingSphere = o.clone()),
      (this.drawRange.start = t.drawRange.start),
      (this.drawRange.count = t.drawRange.count),
      (this.userData = t.userData),
      this
    );
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
}
const dr = new ti(),
  pr = new Kn(),
  fr = new qn(),
  mr = new en(),
  gr = new en(),
  yr = new en(),
  vr = new en(),
  xr = new en(),
  br = new en(),
  wr = new en(),
  _r = new en();
class Mr extends Ai {
  constructor(t = new cr(), e = new $i()) {
    (super(),
      (this.isMesh = !0),
      (this.type = 'Mesh'),
      (this.geometry = t),
      (this.material = e),
      (this.morphTargetDictionary = void 0),
      (this.morphTargetInfluences = void 0),
      (this.count = 1),
      this.updateMorphTargets());
  }
  copy(t, e) {
    return (
      super.copy(t, e),
      void 0 !== t.morphTargetInfluences && (this.morphTargetInfluences = t.morphTargetInfluences.slice()),
      void 0 !== t.morphTargetDictionary && (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary)),
      (this.material = Array.isArray(t.material) ? t.material.slice() : t.material),
      (this.geometry = t.geometry),
      this
    );
  }
  updateMorphTargets() {
    const t = this.geometry.morphAttributes,
      e = Object.keys(t);
    if (e.length > 0) {
      const n = t[e[0]];
      if (void 0 !== n) {
        ((this.morphTargetInfluences = []), (this.morphTargetDictionary = {}));
        for (let t = 0, e = n.length; t < e; t++) {
          const e = n[t].name || String(t);
          (this.morphTargetInfluences.push(0), (this.morphTargetDictionary[e] = t));
        }
      }
    }
  }
  getVertexPosition(t, e) {
    const n = this.geometry,
      i = n.attributes.position,
      r = n.morphAttributes.position,
      s = n.morphTargetsRelative;
    e.fromBufferAttribute(i, t);
    const a = this.morphTargetInfluences;
    if (r && a) {
      br.set(0, 0, 0);
      for (let n = 0, i = r.length; n < i; n++) {
        const i = a[n],
          o = r[n];
        0 !== i && (xr.fromBufferAttribute(o, t), s ? br.addScaledVector(xr, i) : br.addScaledVector(xr.sub(e), i));
      }
      e.add(br);
    }
    return e;
  }
  raycast(t, e) {
    const n = this.geometry,
      i = this.material,
      r = this.matrixWorld;
    if (void 0 !== i) {
      if (
        (null === n.boundingSphere && n.computeBoundingSphere(),
        fr.copy(n.boundingSphere),
        fr.applyMatrix4(r),
        pr.copy(t.ray).recast(t.near),
        !1 === fr.containsPoint(pr.origin))
      ) {
        if (null === pr.intersectSphere(fr, mr)) return;
        if (pr.origin.distanceToSquared(mr) > (t.far - t.near) ** 2) return;
      }
      (dr.copy(r).invert(),
        pr.copy(t.ray).applyMatrix4(dr),
        (null !== n.boundingBox && !1 === pr.intersectsBox(n.boundingBox)) || this._computeIntersections(t, e, pr));
    }
  }
  _computeIntersections(t, e, n) {
    let i;
    const r = this.geometry,
      s = this.material,
      a = r.index,
      o = r.attributes.position,
      l = r.attributes.uv,
      u = r.attributes.uv1,
      h = r.attributes.normal,
      c = r.groups,
      d = r.drawRange;
    if (null !== a)
      if (Array.isArray(s))
        for (let r = 0, o = c.length; r < o; r++) {
          const o = c[r],
            p = s[o.materialIndex];
          for (
            let r = Math.max(o.start, d.start), s = Math.min(a.count, Math.min(o.start + o.count, d.start + d.count));
            r < s;
            r += 3
          ) {
            ((i = Sr(this, p, t, n, l, u, h, a.getX(r), a.getX(r + 1), a.getX(r + 2))),
              i && ((i.faceIndex = Math.floor(r / 3)), (i.face.materialIndex = o.materialIndex), e.push(i)));
          }
        }
      else {
        for (let r = Math.max(0, d.start), o = Math.min(a.count, d.start + d.count); r < o; r += 3) {
          ((i = Sr(this, s, t, n, l, u, h, a.getX(r), a.getX(r + 1), a.getX(r + 2))),
            i && ((i.faceIndex = Math.floor(r / 3)), e.push(i)));
        }
      }
    else if (void 0 !== o)
      if (Array.isArray(s))
        for (let r = 0, a = c.length; r < a; r++) {
          const a = c[r],
            p = s[a.materialIndex];
          for (
            let r = Math.max(a.start, d.start), s = Math.min(o.count, Math.min(a.start + a.count, d.start + d.count));
            r < s;
            r += 3
          ) {
            ((i = Sr(this, p, t, n, l, u, h, r, r + 1, r + 2)),
              i && ((i.faceIndex = Math.floor(r / 3)), (i.face.materialIndex = a.materialIndex), e.push(i)));
          }
        }
      else {
        for (let r = Math.max(0, d.start), a = Math.min(o.count, d.start + d.count); r < a; r += 3) {
          ((i = Sr(this, s, t, n, l, u, h, r, r + 1, r + 2)), i && ((i.faceIndex = Math.floor(r / 3)), e.push(i)));
        }
      }
  }
}
function Sr(t, e, n, i, r, s, a, o, l, u) {
  (t.getVertexPosition(o, gr), t.getVertexPosition(l, yr), t.getVertexPosition(u, vr));
  const h = (function (t, e, n, i, r, s, a, o) {
    let l;
    if (
      ((l = 1 === e.side ? i.intersectTriangle(a, s, r, !0, o) : i.intersectTriangle(r, s, a, 0 === e.side, o)),
      null === l)
    )
      return null;
    (_r.copy(o), _r.applyMatrix4(t.matrixWorld));
    const u = n.ray.origin.distanceTo(_r);
    return u < n.near || u > n.far ? null : { distance: u, point: _r.clone(), object: t };
  })(t, e, n, i, gr, yr, vr, wr);
  if (h) {
    const t = new en();
    (Vi.getBarycoord(wr, gr, yr, vr, t),
      r && (h.uv = Vi.getInterpolatedAttribute(r, o, l, u, t, new Ke())),
      s && (h.uv1 = Vi.getInterpolatedAttribute(s, o, l, u, t, new Ke())),
      a &&
        ((h.normal = Vi.getInterpolatedAttribute(a, o, l, u, t, new en())),
        h.normal.dot(i.direction) > 0 && h.normal.multiplyScalar(-1)));
    const e = { a: o, b: l, c: u, normal: new en(), materialIndex: 0 };
    (Vi.getNormal(gr, yr, vr, e.normal), (h.face = e), (h.barycoord = t));
  }
  return h;
}
class Tr extends Mn {
  constructor(t = [], e = 301, n, i, r, s, a, o, l, u) {
    (super(t, e, n, i, r, s, a, o, l, u), (this.isCubeTexture = !0), (this.flipY = !1));
  }
  get images() {
    return this.image;
  }
  set images(t) {
    this.image = t;
  }
}
class Nr {
  constructor(t, e) {
    ((this.isInterleavedBuffer = !0),
      (this.array = t),
      (this.stride = e),
      (this.count = void 0 !== t ? t.length / e : 0),
      (this.usage = De),
      (this.updateRanges = []),
      (this.version = 0),
      (this.uuid = Ge()));
  }
  onUploadCallback() {}
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
  setUsage(t) {
    return ((this.usage = t), this);
  }
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  copy(t) {
    return (
      (this.array = new t.array.constructor(t.array)),
      (this.count = t.count),
      (this.stride = t.stride),
      (this.usage = t.usage),
      this
    );
  }
  copyAt(t, e, n) {
    ((t *= this.stride), (n *= e.stride));
    for (let i = 0, r = this.stride; i < r; i++) this.array[t + i] = e.array[n + i];
    return this;
  }
  set(t, e = 0) {
    return (this.array.set(t, e), this);
  }
  clone(t) {
    (void 0 === t.arrayBuffers && (t.arrayBuffers = {}),
      void 0 === this.array.buffer._uuid && (this.array.buffer._uuid = Ge()),
      void 0 === t.arrayBuffers[this.array.buffer._uuid] &&
        (t.arrayBuffers[this.array.buffer._uuid] = this.array.slice(0).buffer));
    const e = new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),
      n = new this.constructor(e, this.stride);
    return (n.setUsage(this.usage), n);
  }
  onUpload(t) {
    return ((this.onUploadCallback = t), this);
  }
  toJSON(t) {
    return (
      void 0 === t.arrayBuffers && (t.arrayBuffers = {}),
      void 0 === this.array.buffer._uuid && (this.array.buffer._uuid = Ge()),
      void 0 === t.arrayBuffers[this.array.buffer._uuid] &&
        (t.arrayBuffers[this.array.buffer._uuid] = Array.from(new Uint32Array(this.array.buffer))),
      { uuid: this.uuid, buffer: this.array.buffer._uuid, type: this.array.constructor.name, stride: this.stride }
    );
  }
}
const Ar = new en();
class Er {
  constructor(t, e, n, i = !1) {
    ((this.isInterleavedBufferAttribute = !0),
      (this.name = ''),
      (this.data = t),
      (this.itemSize = e),
      (this.offset = n),
      (this.normalized = i));
  }
  get count() {
    return this.data.count;
  }
  get array() {
    return this.data.array;
  }
  set needsUpdate(t) {
    this.data.needsUpdate = t;
  }
  applyMatrix4(t) {
    for (let e = 0, n = this.data.count; e < n; e++)
      (Ar.fromBufferAttribute(this, e), Ar.applyMatrix4(t), this.setXYZ(e, Ar.x, Ar.y, Ar.z));
    return this;
  }
  applyNormalMatrix(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (Ar.fromBufferAttribute(this, e), Ar.applyNormalMatrix(t), this.setXYZ(e, Ar.x, Ar.y, Ar.z));
    return this;
  }
  transformDirection(t) {
    for (let e = 0, n = this.count; e < n; e++)
      (Ar.fromBufferAttribute(this, e), Ar.transformDirection(t), this.setXYZ(e, Ar.x, Ar.y, Ar.z));
    return this;
  }
  getComponent(t, e) {
    let n = this.array[t * this.data.stride + this.offset + e];
    return (this.normalized && (n = $e(n, this.array)), n);
  }
  setComponent(t, e, n) {
    return (
      this.normalized && (n = Qe(n, this.array)),
      (this.data.array[t * this.data.stride + this.offset + e] = n),
      this
    );
  }
  setX(t, e) {
    return (
      this.normalized && (e = Qe(e, this.array)),
      (this.data.array[t * this.data.stride + this.offset] = e),
      this
    );
  }
  setY(t, e) {
    return (
      this.normalized && (e = Qe(e, this.array)),
      (this.data.array[t * this.data.stride + this.offset + 1] = e),
      this
    );
  }
  setZ(t, e) {
    return (
      this.normalized && (e = Qe(e, this.array)),
      (this.data.array[t * this.data.stride + this.offset + 2] = e),
      this
    );
  }
  setW(t, e) {
    return (
      this.normalized && (e = Qe(e, this.array)),
      (this.data.array[t * this.data.stride + this.offset + 3] = e),
      this
    );
  }
  getX(t) {
    let e = this.data.array[t * this.data.stride + this.offset];
    return (this.normalized && (e = $e(e, this.array)), e);
  }
  getY(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 1];
    return (this.normalized && (e = $e(e, this.array)), e);
  }
  getZ(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 2];
    return (this.normalized && (e = $e(e, this.array)), e);
  }
  getW(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 3];
    return (this.normalized && (e = $e(e, this.array)), e);
  }
  setXY(t, e, n) {
    return (
      (t = t * this.data.stride + this.offset),
      this.normalized && ((e = Qe(e, this.array)), (n = Qe(n, this.array))),
      (this.data.array[t + 0] = e),
      (this.data.array[t + 1] = n),
      this
    );
  }
  setXYZ(t, e, n, i) {
    return (
      (t = t * this.data.stride + this.offset),
      this.normalized && ((e = Qe(e, this.array)), (n = Qe(n, this.array)), (i = Qe(i, this.array))),
      (this.data.array[t + 0] = e),
      (this.data.array[t + 1] = n),
      (this.data.array[t + 2] = i),
      this
    );
  }
  setXYZW(t, e, n, i, r) {
    return (
      (t = t * this.data.stride + this.offset),
      this.normalized &&
        ((e = Qe(e, this.array)), (n = Qe(n, this.array)), (i = Qe(i, this.array)), (r = Qe(r, this.array))),
      (this.data.array[t + 0] = e),
      (this.data.array[t + 1] = n),
      (this.data.array[t + 2] = i),
      (this.data.array[t + 3] = r),
      this
    );
  }
  clone(t) {
    if (void 0 === t) {
      console.log(
        'THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.'
      );
      const t = [];
      for (let e = 0; e < this.count; e++) {
        const n = e * this.data.stride + this.offset;
        for (let e = 0; e < this.itemSize; e++) t.push(this.data.array[n + e]);
      }
      return new tr(new this.array.constructor(t), this.itemSize, this.normalized);
    }
    return (
      void 0 === t.interleavedBuffers && (t.interleavedBuffers = {}),
      void 0 === t.interleavedBuffers[this.data.uuid] && (t.interleavedBuffers[this.data.uuid] = this.data.clone(t)),
      new Er(t.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized)
    );
  }
  toJSON(t) {
    if (void 0 === t) {
      console.log(
        'THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.'
      );
      const t = [];
      for (let e = 0; e < this.count; e++) {
        const n = e * this.data.stride + this.offset;
        for (let e = 0; e < this.itemSize; e++) t.push(this.data.array[n + e]);
      }
      return { itemSize: this.itemSize, type: this.array.constructor.name, array: t, normalized: this.normalized };
    }
    return (
      void 0 === t.interleavedBuffers && (t.interleavedBuffers = {}),
      void 0 === t.interleavedBuffers[this.data.uuid] && (t.interleavedBuffers[this.data.uuid] = this.data.toJSON(t)),
      {
        isInterleavedBufferAttribute: !0,
        itemSize: this.itemSize,
        data: this.data.uuid,
        offset: this.offset,
        normalized: this.normalized,
      }
    );
  }
}
class Cr extends tr {
  constructor(t, e, n, i = 1) {
    (super(t, e, n), (this.isInstancedBufferAttribute = !0), (this.meshPerAttribute = i));
  }
  copy(t) {
    return (super.copy(t), (this.meshPerAttribute = t.meshPerAttribute), this);
  }
  toJSON() {
    const t = super.toJSON();
    return ((t.meshPerAttribute = this.meshPerAttribute), (t.isInstancedBufferAttribute = !0), t);
  }
}
const Pr = new en(),
  Ir = new en(),
  zr = new sn();
class Rr extends Zi {
  constructor(t) {
    (super(),
      (this.isLineBasicMaterial = !0),
      (this.type = 'LineBasicMaterial'),
      (this.color = new Gi(16777215)),
      (this.map = null),
      (this.linewidth = 1),
      (this.linecap = 'round'),
      (this.linejoin = 'round'),
      (this.fog = !0),
      this.setValues(t));
  }
  copy(t) {
    return (
      super.copy(t),
      this.color.copy(t.color),
      (this.map = t.map),
      (this.linewidth = t.linewidth),
      (this.linecap = t.linecap),
      (this.linejoin = t.linejoin),
      (this.fog = t.fog),
      this
    );
  }
}
class Or extends Mn {
  constructor(t, e) {
    (super({ width: t, height: e }),
      (this.isFramebufferTexture = !0),
      (this.magFilter = Pe),
      (this.minFilter = Pe),
      (this.generateMipmaps = !1),
      (this.needsUpdate = !0));
  }
}
class kr extends Mn {
  constructor(t, e, n = 1014, i, r, s, a = 1003, o = 1003, l, u = 1026, h = 1) {
    if (1026 !== u && 1027 !== u)
      throw new Error('DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat');
    (super({ width: t, height: e, depth: h }, i, r, s, a, o, u, n, l),
      (this.isDepthTexture = !0),
      (this.flipY = !1),
      (this.generateMipmaps = !1),
      (this.compareFunction = null));
  }
  copy(t) {
    return (
      super.copy(t),
      (this.source = new xn(Object.assign({}, t.image))),
      (this.compareFunction = t.compareFunction),
      this
    );
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return (null !== this.compareFunction && (e.compareFunction = this.compareFunction), e);
  }
}
class Lr extends Rr {
  constructor(t) {
    (super(),
      (this.isLineDashedMaterial = !0),
      (this.type = 'LineDashedMaterial'),
      (this.scale = 1),
      (this.dashSize = 3),
      (this.gapSize = 1),
      this.setValues(t));
  }
  copy(t) {
    return (super.copy(t), (this.scale = t.scale), (this.dashSize = t.dashSize), (this.gapSize = t.gapSize), this);
  }
}
class Dr extends Nr {
  constructor(t, e, n = 1) {
    (super(t, e), (this.isInstancedInterleavedBuffer = !0), (this.meshPerAttribute = n));
  }
  copy(t) {
    return (super.copy(t), (this.meshPerAttribute = t.meshPerAttribute), this);
  }
  clone(t) {
    const e = super.clone(t);
    return ((e.meshPerAttribute = this.meshPerAttribute), e);
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return ((e.isInstancedInterleavedBuffer = !0), (e.meshPerAttribute = this.meshPerAttribute), e);
  }
}
class Fr {
  constructor(t, e, n, i) {
    ((Fr.prototype.isMatrix2 = !0), (this.elements = [1, 0, 0, 1]), void 0 !== t && this.set(t, e, n, i));
  }
  identity() {
    return (this.set(1, 0, 0, 1), this);
  }
  fromArray(t, e = 0) {
    for (let n = 0; n < 4; n++) this.elements[n] = t[n + e];
    return this;
  }
  set(t, e, n, i) {
    const r = this.elements;
    return ((r[0] = t), (r[2] = e), (r[1] = n), (r[3] = i), this);
  }
}
const Br = new en(),
  Ur = new en();
('undefined' != typeof __THREE_DEVTOOLS__ &&
  __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent('register', { detail: { revision: '177' } })),
  'undefined' != typeof window &&
    (window.__THREE__
      ? console.warn('WARNING: Multiple instances of Three.js being imported.')
      : (window.__THREE__ = '177')));
/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
const Vr = [
  'alphaMap',
  'alphaTest',
  'anisotropy',
  'anisotropyMap',
  'anisotropyRotation',
  'aoMap',
  'aoMapIntensity',
  'attenuationColor',
  'attenuationDistance',
  'bumpMap',
  'clearcoat',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatNormalScale',
  'clearcoatRoughness',
  'color',
  'dispersion',
  'displacementMap',
  'emissive',
  'emissiveIntensity',
  'emissiveMap',
  'envMap',
  'envMapIntensity',
  'gradientMap',
  'ior',
  'iridescence',
  'iridescenceIOR',
  'iridescenceMap',
  'iridescenceThicknessMap',
  'lightMap',
  'lightMapIntensity',
  'map',
  'matcap',
  'metalness',
  'metalnessMap',
  'normalMap',
  'normalScale',
  'opacity',
  'roughness',
  'roughnessMap',
  'sheen',
  'sheenColor',
  'sheenColorMap',
  'sheenRoughnessMap',
  'shininess',
  'specular',
  'specularColor',
  'specularColorMap',
  'specularIntensity',
  'specularIntensityMap',
  'specularMap',
  'thickness',
  'transmission',
  'transmissionMap',
];
class jr {
  constructor(t) {
    ((this.renderObjects = new WeakMap()),
      (this.hasNode = this.containsNode(t)),
      (this.hasAnimation = !0 === t.object.isSkinnedMesh),
      (this.refreshUniforms = Vr),
      (this.renderId = 0));
  }
  firstInitialization(t) {
    return !1 === this.renderObjects.has(t) && (this.getRenderObjectData(t), !0);
  }
  needsVelocity(t) {
    const e = t.getMRT();
    return null !== e && e.has('velocity');
  }
  getRenderObjectData(t) {
    let e = this.renderObjects.get(t);
    if (void 0 === e) {
      const { geometry: n, material: i, object: r } = t;
      if (
        ((e = {
          material: this.getMaterialData(i),
          geometry: {
            id: n.id,
            attributes: this.getAttributesData(n.attributes),
            indexVersion: n.index ? n.index.version : null,
            drawRange: { start: n.drawRange.start, count: n.drawRange.count },
          },
          worldMatrix: r.matrixWorld.clone(),
        }),
        r.center && (e.center = r.center.clone()),
        r.morphTargetInfluences && (e.morphTargetInfluences = r.morphTargetInfluences.slice()),
        null !== t.bundle && (e.version = t.bundle.version),
        e.material.transmission > 0)
      ) {
        const { width: n, height: i } = t.context;
        ((e.bufferWidth = n), (e.bufferHeight = i));
      }
      this.renderObjects.set(t, e);
    }
    return e;
  }
  getAttributesData(t) {
    const e = {};
    for (const n in t) {
      const i = t[n];
      e[n] = { version: i.version };
    }
    return e;
  }
  containsNode(t) {
    const e = t.material;
    for (const t in e) if (e[t] && e[t].isNode) return !0;
    return null !== t.renderer.overrideNodes.modelViewMatrix || null !== t.renderer.overrideNodes.modelNormalViewMatrix;
  }
  getMaterialData(t) {
    const e = {};
    for (const n of this.refreshUniforms) {
      const i = t[n];
      null != i &&
        ('object' == typeof i && void 0 !== i.clone
          ? !0 === i.isTexture
            ? (e[n] = { id: i.id, version: i.version })
            : (e[n] = i.clone())
          : (e[n] = i));
    }
    return e;
  }
  equals(t) {
    const { object: e, material: n, geometry: i } = t,
      r = this.getRenderObjectData(t);
    if (!0 !== r.worldMatrix.equals(e.matrixWorld)) return (r.worldMatrix.copy(e.matrixWorld), !1);
    const s = r.material;
    for (const t in s) {
      const e = s[t],
        i = n[t];
      if (void 0 !== e.equals) {
        if (!1 === e.equals(i)) return (e.copy(i), !1);
      } else if (!0 === i.isTexture) {
        if (e.id !== i.id || e.version !== i.version) return ((e.id = i.id), (e.version = i.version), !1);
      } else if (e !== i) return ((s[t] = i), !1);
    }
    if (s.transmission > 0) {
      const { width: e, height: n } = t.context;
      if (r.bufferWidth !== e || r.bufferHeight !== n) return ((r.bufferWidth = e), (r.bufferHeight = n), !1);
    }
    const a = r.geometry,
      o = i.attributes,
      l = a.attributes,
      u = Object.keys(l),
      h = Object.keys(o);
    if (a.id !== i.id) return ((a.id = i.id), !1);
    if (u.length !== h.length) return ((r.geometry.attributes = this.getAttributesData(o)), !1);
    for (const t of u) {
      const e = l[t],
        n = o[t];
      if (void 0 === n) return (delete l[t], !1);
      if (e.version !== n.version) return ((e.version = n.version), !1);
    }
    const c = i.index,
      d = a.indexVersion,
      p = c ? c.version : null;
    if (d !== p) return ((a.indexVersion = p), !1);
    if (a.drawRange.start !== i.drawRange.start || a.drawRange.count !== i.drawRange.count)
      return ((a.drawRange.start = i.drawRange.start), (a.drawRange.count = i.drawRange.count), !1);
    if (r.morphTargetInfluences) {
      let t = !1;
      for (let n = 0; n < r.morphTargetInfluences.length; n++)
        r.morphTargetInfluences[n] !== e.morphTargetInfluences[n] && (t = !0);
      if (t) return !0;
    }
    return r.center && !1 === r.center.equals(e.center)
      ? (r.center.copy(e.center), !0)
      : (null !== t.bundle && (r.version = t.bundle.version), !0);
  }
  needsRefresh(t, e) {
    if (this.hasNode || this.hasAnimation || this.firstInitialization(t) || this.needsVelocity(e.renderer)) return !0;
    const { renderId: n } = e;
    if (this.renderId !== n) return ((this.renderId = n), !0);
    const i = !0 === t.object.static,
      r = null !== t.bundle && !0 === t.bundle.static && this.getRenderObjectData(t).version === t.bundle.version;
    if (i || r) return !1;
    return !0 !== this.equals(t);
  }
}
function Wr(t, e = 0) {
  let n = 3735928559 ^ e,
    i = 1103547991 ^ e;
  if (t instanceof Array)
    for (let e, r = 0; r < t.length; r++)
      ((e = t[r]), (n = Math.imul(n ^ e, 2654435761)), (i = Math.imul(i ^ e, 1597334677)));
  else
    for (let e, r = 0; r < t.length; r++)
      ((e = t.charCodeAt(r)), (n = Math.imul(n ^ e, 2654435761)), (i = Math.imul(i ^ e, 1597334677)));
  return (
    (n = Math.imul(n ^ (n >>> 16), 2246822507)),
    (n ^= Math.imul(i ^ (i >>> 13), 3266489909)),
    (i = Math.imul(i ^ (i >>> 16), 2246822507)),
    (i ^= Math.imul(n ^ (n >>> 13), 3266489909)),
    4294967296 * (2097151 & i) + (n >>> 0)
  );
}
const Hr = (...t) => Wr(t);
function qr(t, e = !1) {
  const n = [];
  !0 === t.isNode && (n.push(t.id), (t = t.getSelf()));
  for (const { property: i, childNode: r } of Gr(t)) n.push(Wr(i.slice(0, -4)), r.getCacheKey(e));
  return Wr(n);
}
function* Gr(t, e = !1) {
  for (const n in t) {
    if (!0 === n.startsWith('_')) continue;
    const i = t[n];
    if (!0 === Array.isArray(i))
      for (let t = 0; t < i.length; t++) {
        const r = i[t];
        r &&
          (!0 === r.isNode || (e && 'function' == typeof r.toJSON)) &&
          (yield { property: n, index: t, childNode: r });
      }
    else if (i && !0 === i.isNode) yield { property: n, childNode: i };
    else if ('object' == typeof i)
      for (const t in i) {
        const r = i[t];
        r &&
          (!0 === r.isNode || (e && 'function' == typeof r.toJSON)) &&
          (yield { property: n, index: t, childNode: r });
      }
  }
}
const Xr = new WeakMap();
function Yr(t) {
  if (null == t) return null;
  const e = typeof t;
  return !0 === t.isNode
    ? 'node'
    : 'number' === e
      ? 'float'
      : 'boolean' === e
        ? 'bool'
        : 'string' === e
          ? 'string'
          : 'function' === e
            ? 'shader'
            : !0 === t.isVector2
              ? 'vec2'
              : !0 === t.isVector3
                ? 'vec3'
                : !0 === t.isVector4
                  ? 'vec4'
                  : !0 === t.isMatrix2
                    ? 'mat2'
                    : !0 === t.isMatrix3
                      ? 'mat3'
                      : !0 === t.isMatrix4
                        ? 'mat4'
                        : !0 === t.isColor
                          ? 'color'
                          : t instanceof ArrayBuffer
                            ? 'ArrayBuffer'
                            : null;
}
function Zr(t, ...e) {
  const n = t ? t.slice(-4) : void 0;
  return (
    1 === e.length &&
      ('vec2' === n
        ? (e = [e[0], e[0]])
        : 'vec3' === n
          ? (e = [e[0], e[0], e[0]])
          : 'vec4' === n && (e = [e[0], e[0], e[0], e[0]])),
    'color' === t
      ? new Gi(...e)
      : 'vec2' === n
        ? new Ke(...e)
        : 'vec3' === n
          ? new en(...e)
          : 'vec4' === n
            ? new Sn(...e)
            : 'mat2' === n
              ? new Fr(...e)
              : 'mat3' === n
                ? new sn(...e)
                : 'mat4' === n
                  ? new ti(...e)
                  : 'bool' === t
                    ? e[0] || !1
                    : 'float' === t || 'int' === t || 'uint' === t
                      ? e[0] || 0
                      : 'string' === t
                        ? e[0] || ''
                        : 'ArrayBuffer' === t
                          ? ((i = e[0]), Uint8Array.from(atob(i), (t) => t.charCodeAt(0)).buffer)
                          : null
  );
  var i;
}
const $r = 'vertex',
  Qr = 'none',
  Jr = 'frame',
  Kr = 'render',
  ts = 'object',
  es = ['x', 'y', 'z', 'w'],
  ns = { analyze: 'setup', generate: 'analyze' };
let is = 0;
class rs extends Ve {
  static get type() {
    return 'Node';
  }
  constructor(t = null) {
    (super(),
      (this.nodeType = t),
      (this.updateType = Qr),
      (this.updateBeforeType = Qr),
      (this.updateAfterType = Qr),
      (this.uuid = Je.generateUUID()),
      (this.version = 0),
      (this.global = !1),
      (this.parents = !1),
      (this.isNode = !0),
      (this._cacheKey = null),
      (this._cacheKeyVersion = 0),
      Object.defineProperty(this, 'id', { value: is++ }));
  }
  set needsUpdate(t) {
    !0 === t && this.version++;
  }
  get type() {
    return this.constructor.type;
  }
  onUpdate(t, e) {
    return ((this.updateType = e), (this.update = t.bind(this.getSelf())), this);
  }
  onFrameUpdate(t) {
    return this.onUpdate(t, Jr);
  }
  onRenderUpdate(t) {
    return this.onUpdate(t, Kr);
  }
  onObjectUpdate(t) {
    return this.onUpdate(t, ts);
  }
  onReference(t) {
    return ((this.updateReference = t.bind(this.getSelf())), this);
  }
  getSelf() {
    return this.self || this;
  }
  updateReference() {
    return this;
  }
  isGlobal() {
    return this.global;
  }
  *getChildren() {
    for (const { childNode: t } of Gr(this)) yield t;
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
  traverse(t) {
    t(this);
    for (const e of this.getChildren()) e.traverse(t);
  }
  getCacheKey(t = !1) {
    return (
      (!0 !== (t = t || this.version !== this._cacheKeyVersion) && null !== this._cacheKey) ||
        ((this._cacheKey = Hr(qr(this, t), this.customCacheKey())), (this._cacheKeyVersion = this.version)),
      this._cacheKey
    );
  }
  customCacheKey() {
    return 0;
  }
  getScope() {
    return this;
  }
  getHash() {
    return this.uuid;
  }
  getUpdateType() {
    return this.updateType;
  }
  getUpdateBeforeType() {
    return this.updateBeforeType;
  }
  getUpdateAfterType() {
    return this.updateAfterType;
  }
  getElementType(t) {
    const e = this.getNodeType(t);
    return t.getElementType(e);
  }
  getMemberType() {
    return 'void';
  }
  getNodeType(t) {
    const e = t.getNodeProperties(this);
    return e.outputNode ? e.outputNode.getNodeType(t) : this.nodeType;
  }
  getShared(t) {
    const e = this.getHash(t);
    return t.getNodeFromHash(e) || this;
  }
  setup(t) {
    const e = t.getNodeProperties(this);
    let n = 0;
    for (const t of this.getChildren()) e['node' + n++] = t;
    return e.outputNode || null;
  }
  analyze(t, e = null) {
    const n = t.increaseUsage(this);
    if (!0 === this.parents) {
      const n = t.getDataFromNode(this, 'any');
      ((n.stages = n.stages || {}),
        (n.stages[t.shaderStage] = n.stages[t.shaderStage] || []),
        n.stages[t.shaderStage].push(e));
    }
    if (1 === n) {
      const e = t.getNodeProperties(this);
      for (const n of Object.values(e)) n && !0 === n.isNode && n.build(t, this);
    }
  }
  generate(t, e) {
    const { outputNode: n } = t.getNodeProperties(this);
    if (n && !0 === n.isNode) return n.build(t, e);
  }
  updateBefore() {
    console.warn('Abstract function.');
  }
  updateAfter() {
    console.warn('Abstract function.');
  }
  update() {
    console.warn('Abstract function.');
  }
  build(t, e = null) {
    const n = this.getShared(t);
    if (this !== n) return n.build(t, e);
    const i = t.getDataFromNode(this);
    ((i.buildStages = i.buildStages || {}), (i.buildStages[t.buildStage] = !0));
    const r = ns[t.buildStage];
    if (r && !0 !== i.buildStages[r]) {
      const e = t.getBuildStage();
      (t.setBuildStage(r), this.build(t), t.setBuildStage(e));
    }
    (t.addNode(this), t.addChain(this));
    let s = null;
    const a = t.getBuildStage();
    if ('setup' === a) {
      this.updateReference(t);
      const e = t.getNodeProperties(this);
      if (!0 !== e.initialized) {
        ((e.initialized = !0), (e.outputNode = this.setup(t) || e.outputNode || null));
        for (const n of Object.values(e))
          if (n && !0 === n.isNode) {
            if (!0 === n.parents) {
              const e = t.getNodeProperties(n);
              ((e.parents = e.parents || []), e.parents.push(this));
            }
            n.build(t);
          }
      }
      s = e.outputNode;
    } else if ('analyze' === a) this.analyze(t, e);
    else if ('generate' === a) {
      if (1 === this.generate.length) {
        const n = this.getNodeType(t),
          i = t.getDataFromNode(this);
        ((s = i.snippet),
          void 0 === s
            ? void 0 === i.generated
              ? ((i.generated = !0), (s = this.generate(t) || ''), (i.snippet = s))
              : (console.warn('THREE.Node: Recursion detected.', this), (s = ''))
            : void 0 !== i.flowCodes &&
              void 0 !== t.context.nodeBlock &&
              t.addFlowCodeHierarchy(this, t.context.nodeBlock),
          (s = t.format(s, n, e)));
      } else s = this.generate(t, e) || '';
    }
    return (t.removeChain(this), t.addSequentialNode(this), s);
  }
  getSerializeChildren() {
    return Gr(this);
  }
  serialize(t) {
    const e = this.getSerializeChildren(),
      n = {};
    for (const { property: i, index: r, childNode: s } of e)
      void 0 !== r
        ? (void 0 === n[i] && (n[i] = Number.isInteger(r) ? [] : {}), (n[i][r] = s.toJSON(t.meta).uuid))
        : (n[i] = s.toJSON(t.meta).uuid);
    Object.keys(n).length > 0 && (t.inputNodes = n);
  }
  deserialize(t) {
    if (void 0 !== t.inputNodes) {
      const e = t.meta.nodes;
      for (const n in t.inputNodes)
        if (Array.isArray(t.inputNodes[n])) {
          const i = [];
          for (const r of t.inputNodes[n]) i.push(e[r]);
          this[n] = i;
        } else if ('object' == typeof t.inputNodes[n]) {
          const i = {};
          for (const r in t.inputNodes[n]) {
            const s = t.inputNodes[n][r];
            i[r] = e[s];
          }
          this[n] = i;
        } else {
          const i = t.inputNodes[n];
          this[n] = e[i];
        }
    }
  }
  toJSON(t) {
    const { uuid: e, type: n } = this,
      i = void 0 === t || 'string' == typeof t;
    i && (t = { textures: {}, images: {}, nodes: {} });
    let r = t.nodes[e];
    function s(t) {
      const e = [];
      for (const n in t) {
        const i = t[n];
        (delete i.metadata, e.push(i));
      }
      return e;
    }
    if (
      (void 0 === r &&
        ((r = { uuid: e, type: n, meta: t, metadata: { version: 4.7, type: 'Node', generator: 'Node.toJSON' } }),
        !0 !== i && (t.nodes[r.uuid] = r),
        this.serialize(r),
        delete r.meta),
      i)
    ) {
      const e = s(t.textures),
        n = s(t.images),
        i = s(t.nodes);
      (e.length > 0 && (r.textures = e), n.length > 0 && (r.images = n), i.length > 0 && (r.nodes = i));
    }
    return r;
  }
}
class ss extends rs {
  static get type() {
    return 'ArrayElementNode';
  }
  constructor(t, e) {
    (super(), (this.node = t), (this.indexNode = e), (this.isArrayElementNode = !0));
  }
  getNodeType(t) {
    return this.node.getElementType(t);
  }
  generate(t) {
    const e = this.indexNode.getNodeType(t);
    return `${this.node.build(t)}[ ${this.indexNode.build(t, !t.isVector(e) && t.isInteger(e) ? e : 'uint')} ]`;
  }
}
class as extends rs {
  static get type() {
    return 'ConvertNode';
  }
  constructor(t, e) {
    (super(), (this.node = t), (this.convertTo = e));
  }
  getNodeType(t) {
    const e = this.node.getNodeType(t);
    let n = null;
    for (const i of this.convertTo.split('|')) (null !== n && t.getTypeLength(e) !== t.getTypeLength(i)) || (n = i);
    return n;
  }
  serialize(t) {
    (super.serialize(t), (t.convertTo = this.convertTo));
  }
  deserialize(t) {
    (super.deserialize(t), (this.convertTo = t.convertTo));
  }
  generate(t, e) {
    const n = this.node,
      i = this.getNodeType(t),
      r = n.build(t, i);
    return t.format(r, i, e);
  }
}
class os extends rs {
  static get type() {
    return 'TempNode';
  }
  constructor(t = null) {
    (super(t), (this.isTempNode = !0));
  }
  hasDependencies(t) {
    return t.getDataFromNode(this).usageCount > 1;
  }
  build(t, e) {
    if ('generate' === t.getBuildStage()) {
      const n = t.getVectorType(this.getNodeType(t, e)),
        i = t.getDataFromNode(this);
      if (void 0 !== i.propertyName) return t.format(i.propertyName, n, e);
      if ('void' !== n && 'void' !== e && this.hasDependencies(t)) {
        const r = super.build(t, n),
          s = t.getVarFromNode(this, null, n),
          a = t.getPropertyName(s);
        return (
          t.addLineFlowCode(`${a} = ${r}`, this),
          (i.snippet = r),
          (i.propertyName = a),
          t.format(i.propertyName, n, e)
        );
      }
    }
    return super.build(t, e);
  }
}
class ls extends os {
  static get type() {
    return 'JoinNode';
  }
  constructor(t = [], e = null) {
    (super(e), (this.nodes = t));
  }
  getNodeType(t) {
    return null !== this.nodeType
      ? t.getVectorType(this.nodeType)
      : t.getTypeFromLength(this.nodes.reduce((e, n) => e + t.getTypeLength(n.getNodeType(t)), 0));
  }
  generate(t, e) {
    const n = this.getNodeType(t),
      i = t.getTypeLength(n),
      r = this.nodes,
      s = t.getComponentType(n),
      a = [];
    let o = 0;
    for (const e of r) {
      if (o >= i) {
        console.error(`THREE.TSL: Length of parameters exceeds maximum length of function '${n}()' type.`);
        break;
      }
      let r,
        l = e.getNodeType(t),
        u = t.getTypeLength(l);
      (o + u > i &&
        (console.error(`THREE.TSL: Length of '${n}()' data exceeds maximum length of output type.`),
        (u = i - o),
        (l = t.getTypeFromLength(u))),
        (o += u),
        (r = e.build(t, l)));
      const h = t.getComponentType(l);
      (h !== s && (r = t.format(r, h, s)), a.push(r));
    }
    const l = `${t.getType(n)}( ${a.join(', ')} )`;
    return t.format(l, n, e);
  }
}
const us = es.join('');
class hs extends rs {
  static get type() {
    return 'SplitNode';
  }
  constructor(t, e = 'x') {
    (super(), (this.node = t), (this.components = e), (this.isSplitNode = !0));
  }
  getVectorLength() {
    let t = this.components.length;
    for (const e of this.components) t = Math.max(es.indexOf(e) + 1, t);
    return t;
  }
  getComponentType(t) {
    return t.getComponentType(this.node.getNodeType(t));
  }
  getNodeType(t) {
    return t.getTypeFromLength(this.components.length, this.getComponentType(t));
  }
  generate(t, e) {
    const n = this.node,
      i = t.getTypeLength(n.getNodeType(t));
    let r = null;
    if (i > 1) {
      let s = null;
      this.getVectorLength() >= i && (s = t.getTypeFromLength(this.getVectorLength(), this.getComponentType(t)));
      const a = n.build(t, s);
      r =
        this.components.length === i && this.components === us.slice(0, this.components.length)
          ? t.format(a, s, e)
          : t.format(`${a}.${this.components}`, this.getNodeType(t), e);
    } else r = n.build(t, e);
    return r;
  }
  serialize(t) {
    (super.serialize(t), (t.components = this.components));
  }
  deserialize(t) {
    (super.deserialize(t), (this.components = t.components));
  }
}
class cs extends os {
  static get type() {
    return 'SetNode';
  }
  constructor(t, e, n) {
    (super(), (this.sourceNode = t), (this.components = e), (this.targetNode = n));
  }
  getNodeType(t) {
    return this.sourceNode.getNodeType(t);
  }
  generate(t) {
    const { sourceNode: e, components: n, targetNode: i } = this,
      r = this.getNodeType(t),
      s = t.getComponentType(i.getNodeType(t)),
      a = t.getTypeFromLength(n.length, s),
      o = i.build(t, a),
      l = e.build(t, r),
      u = t.getTypeLength(r),
      h = [];
    for (let t = 0; t < u; t++) {
      const e = es[t];
      e === n[0] ? (h.push(o), (t += n.length - 1)) : h.push(l + '.' + e);
    }
    return `${t.getType(r)}( ${h.join(', ')} )`;
  }
}
class ds extends os {
  static get type() {
    return 'FlipNode';
  }
  constructor(t, e) {
    (super(), (this.sourceNode = t), (this.components = e));
  }
  getNodeType(t) {
    return this.sourceNode.getNodeType(t);
  }
  generate(t) {
    const { components: e, sourceNode: n } = this,
      i = this.getNodeType(t),
      r = n.build(t),
      s = t.getVarFromNode(this),
      a = t.getPropertyName(s);
    t.addLineFlowCode(a + ' = ' + r, this);
    const o = t.getTypeLength(i),
      l = [];
    let u = 0;
    for (let t = 0; t < o; t++) {
      const n = es[t];
      n === e[u] ? (l.push('1.0 - ' + a + '.' + n), u++) : l.push(a + '.' + n);
    }
    return `${t.getType(i)}( ${l.join(', ')} )`;
  }
}
class ps extends rs {
  static get type() {
    return 'InputNode';
  }
  constructor(t, e = null) {
    (super(e), (this.isInputNode = !0), (this.value = t), (this.precision = null));
  }
  getNodeType() {
    return null === this.nodeType ? Yr(this.value) : this.nodeType;
  }
  getInputType(t) {
    return this.getNodeType(t);
  }
  setPrecision(t) {
    return ((this.precision = t), this);
  }
  serialize(t) {
    (super.serialize(t),
      (t.value = this.value),
      this.value && this.value.toArray && (t.value = this.value.toArray()),
      (t.valueType = Yr(this.value)),
      (t.nodeType = this.nodeType),
      'ArrayBuffer' === t.valueType &&
        (t.value = (function (t) {
          let e = '';
          const n = new Uint8Array(t);
          for (let t = 0; t < n.length; t++) e += String.fromCharCode(n[t]);
          return btoa(e);
        })(t.value)),
      (t.precision = this.precision));
  }
  deserialize(t) {
    (super.deserialize(t),
      (this.nodeType = t.nodeType),
      (this.value = Array.isArray(t.value) ? Zr(t.valueType, ...t.value) : t.value),
      (this.precision = t.precision || null),
      this.value && this.value.fromArray && (this.value = this.value.fromArray(t.value)));
  }
  generate() {
    console.warn('Abstract function.');
  }
}
const fs = /float|u?int/;
class ms extends ps {
  static get type() {
    return 'ConstNode';
  }
  constructor(t, e = null) {
    (super(t, e), (this.isConstNode = !0));
  }
  generateConst(t) {
    return t.generateConst(this.getNodeType(t), this.value);
  }
  generate(t, e) {
    const n = this.getNodeType(t);
    return fs.test(n) && fs.test(e) ? t.generateConst(e, this.value) : t.format(this.generateConst(t), n, e);
  }
}
class gs extends rs {
  static get type() {
    return 'MemberNode';
  }
  constructor(t, e) {
    (super(), (this.node = t), (this.property = e), (this.isMemberNode = !0));
  }
  getNodeType(t) {
    return this.node.getMemberType(t, this.property);
  }
  generate(t) {
    return this.node.build(t) + '.' + this.property;
  }
}
const ys = new Map();
function vs(t, e) {
  if (ys.has(t)) console.warn(`THREE.TSL: Redefinition of method chaining '${t}'.`);
  else {
    if ('function' != typeof e) throw new Error(`THREE.TSL: Node element ${t} is not a function`);
    ys.set(t, e);
  }
}
const xs = (t) => t.replace(/r|s/g, 'x').replace(/g|t/g, 'y').replace(/b|p/g, 'z').replace(/a|q/g, 'w'),
  bs = (t) => xs(t).split('').sort().join(''),
  ws = {
    setup(t, e) {
      const n = e.shift();
      return t(Hs(n), ...e);
    },
    get(t, e, n) {
      if ('string' == typeof e && void 0 === t[e]) {
        if (!0 !== t.isStackNode && 'assign' === e) return (...t) => (null.assign(n, ...t), n);
        if (ys.has(e)) {
          const i = ys.get(e);
          return t.isStackNode ? (...t) => n.add(i(...t)) : (...t) => i(n, ...t);
        }
        if ('self' === e) return t;
        if (e.endsWith('Assign') && ys.has(e.slice(0, e.length - 6))) {
          const i = ys.get(e.slice(0, e.length - 6));
          return t.isStackNode ? (...t) => n.assign(t[0], i(...t)) : (...t) => n.assign(i(n, ...t));
        }
        if (!0 === /^[xyzwrgbastpq]{1,4}$/.test(e)) return ((e = xs(e)), Ws(new hs(n, e)));
        if (!0 === /^set[XYZWRGBASTPQ]{1,4}$/.test(e))
          return ((e = bs(e.slice(3).toLowerCase())), (n) => Ws(new cs(t, e, Ws(n))));
        if (!0 === /^flip[XYZWRGBASTPQ]{1,4}$/.test(e))
          return ((e = bs(e.slice(4).toLowerCase())), () => Ws(new ds(Ws(t), e)));
        if ('width' === e || 'height' === e || 'depth' === e)
          return (
            'width' === e ? (e = 'x') : 'height' === e ? (e = 'y') : 'depth' === e && (e = 'z'),
            Ws(new hs(t, e))
          );
        if (!0 === /^\d+$/.test(e)) return Ws(new ss(n, new ms(Number(e), 'uint')));
        if (!0 === /^get$/.test(e)) return (t) => Ws(new gs(n, t));
      }
      return Reflect.get(t, e, n);
    },
    set: (t, e, n, i) =>
      'string' != typeof e ||
      void 0 !== t[e] ||
      (!0 !== /^[xyzwrgbastpq]{1,4}$/.test(e) &&
        'width' !== e &&
        'height' !== e &&
        'depth' !== e &&
        !0 !== /^\d+$/.test(e))
        ? Reflect.set(t, e, n, i)
        : (i[e].assign(n), !0),
  },
  _s = new WeakMap(),
  Ms = new WeakMap(),
  Ss = function (t, e = null) {
    for (const n in t) t[n] = Ws(t[n], e);
    return t;
  },
  Ts = function (t, e = null) {
    const n = t.length;
    for (let i = 0; i < n; i++) t[i] = Ws(t[i], e);
    return t;
  },
  Ns = function (t, e = null, n = null, i = null) {
    const r = (t) => Ws(null !== i ? Object.assign(t, i) : t);
    let s,
      a,
      o,
      l = e;
    function u(e) {
      let n;
      return (
        (n = l ? (/[a-z]/i.test(l) ? l + '()' : l) : t.type),
        void 0 !== a && e.length < a
          ? (console.error(`THREE.TSL: "${n}" parameter length is less than minimum required.`),
            e.concat(new Array(a - e.length).fill(0)))
          : void 0 !== o && e.length > o
            ? (console.error(`THREE.TSL: "${n}" parameter length exceeds limit.`), e.slice(0, o))
            : e
      );
    }
    return (
      null === e
        ? (s = (...e) => r(new t(...qs(u(e)))))
        : null !== n
          ? ((n = Ws(n)), (s = (...i) => r(new t(e, ...qs(u(i)), n))))
          : (s = (...n) => r(new t(e, ...qs(u(n))))),
      (s.setParameterLength = (...t) => (1 === t.length ? (a = o = t[0]) : 2 === t.length && ([a, o] = t), s)),
      (s.setName = (t) => ((l = t), s)),
      s
    );
  },
  As = function (t, ...e) {
    return Ws(new t(...qs(e)));
  };
class Es extends rs {
  constructor(t, e) {
    (super(), (this.shaderNode = t), (this.inputNodes = e), (this.isShaderCallNodeInternal = !0));
  }
  getNodeType(t) {
    return this.shaderNode.nodeType || this.getOutputNode(t).getNodeType(t);
  }
  getMemberType(t, e) {
    return this.getOutputNode(t).getMemberType(t, e);
  }
  call(t) {
    const { shaderNode: e, inputNodes: n } = this,
      i = t.getNodeProperties(e),
      r = e.namespace && e.namespace === t.namespace ? t.getNamespace('once') : 'once';
    if (i[r]) return i[r];
    let s = null;
    if (e.layout) {
      let i = Ms.get(t.constructor);
      void 0 === i && ((i = new WeakMap()), Ms.set(t.constructor, i));
      let r = i.get(e);
      (void 0 === r && ((r = Ws(t.buildFunctionNode(e))), i.set(e, r)), t.addInclude(r), (s = Ws(r.call(n))));
    } else {
      const i = e.jsFunc,
        r = null !== n || i.length > 1 ? i(n || [], t) : i(t);
      s = Ws(r);
    }
    return (e.once && (i[r] = s), s);
  }
  setupOutput(t) {
    return (t.addStack(), (t.stack.outputNode = this.call(t)), t.removeStack());
  }
  getOutputNode(t) {
    const e = t.getNodeProperties(this),
      n = t.getOutputNamespace();
    return ((e[n] = e[n] || this.setupOutput(t)), e[n]);
  }
  build(t, e = null) {
    let n = null;
    const i = t.getBuildStage(),
      r = t.getNodeProperties(this),
      s = t.getOutputNamespace(),
      a = this.getOutputNode(t);
    if ('setup' === i) {
      const e = t.getNamespace('initialized');
      (!0 !== r[e] && ((r[e] = !0), (r[s] = this.getOutputNode(t)), r[s].build(t)), (n = r[s]));
    } else 'analyze' === i ? a.build(t, e) : 'generate' === i && (n = a.build(t, e) || '');
    return n;
  }
}
class Cs extends rs {
  constructor(t, e) {
    (super(e), (this.jsFunc = t), (this.layout = null), (this.global = !0), (this.once = !1), (this.namespace = null));
  }
  setLayout(t) {
    return ((this.layout = t), this);
  }
  call(t = null) {
    return (Hs(t), Ws(new Es(this, t)));
  }
  setup() {
    return this.call();
  }
}
const Ps = [!1, !0],
  Is = [0, 1, 2, 3],
  zs = [-1, -2],
  Rs = [0.5, 1.5, 1 / 3, 1e-6, 1e6, Math.PI, 2 * Math.PI, 1 / Math.PI, 2 / Math.PI, 1 / (2 * Math.PI), Math.PI / 2],
  Os = new Map();
for (const t of Ps) Os.set(t, new ms(t));
const ks = new Map();
for (const t of Is) ks.set(t, new ms(t, 'uint'));
const Ls = new Map([...ks].map((t) => new ms(t.value, 'int')));
for (const t of zs) Ls.set(t, new ms(t, 'int'));
const Ds = new Map([...Ls].map((t) => new ms(t.value)));
for (const t of Rs) Ds.set(t, new ms(t));
for (const t of Rs) Ds.set(-t, new ms(-t));
const Fs = { bool: Os, uint: ks, ints: Ls, float: Ds },
  Bs = new Map([...Os, ...Ds]),
  Us = (t, e) => (Bs.has(t) ? Bs.get(t) : !0 === t.isNode ? t : new ms(t, e)),
  Vs = function (t, e = null) {
    return (...n) => {
      if (
        ((0 === n.length || (!['bool', 'float', 'int', 'uint'].includes(t) && n.every((t) => 'object' != typeof t))) &&
          (n = [Zr(t, ...n)]),
        1 === n.length && null !== e && e.has(n[0]))
      )
        return Ws(e.get(n[0]));
      if (1 === n.length) {
        const e = Us(n[0], t);
        return ((t) => {
          try {
            return t.getNodeType();
          } catch (t) {
            return;
          }
        })(e) === t
          ? Ws(e)
          : Ws(new as(e, t));
      }
      const i = n.map((t) => Us(t));
      return Ws(new ls(i, t));
    };
  };
function js(t, e) {
  return new Proxy(new Cs(t, e), ws);
}
const Ws = (t, e = null) =>
    (function (t, e = null) {
      const n = Yr(t);
      if ('node' === n) {
        let e = _s.get(t);
        return (void 0 === e && ((e = new Proxy(t, ws)), _s.set(t, e), _s.set(e, e)), e);
      }
      return (null === e && ('float' === n || 'boolean' === n)) || (n && 'shader' !== n && 'string' !== n)
        ? Ws(Us(t, e))
        : 'shader' === n
          ? Zs(t)
          : t;
    })(t, e),
  Hs = (t, e = null) => new Ss(t, e),
  qs = (t, e = null) => new Ts(t, e),
  Gs = (...t) => new Ns(...t),
  Xs = (...t) => new As(...t);
let Ys = 0;
const Zs = (t, e = null) => {
    let n = null;
    null !== e &&
      ('object' == typeof e
        ? (n = e.return)
        : ('string' == typeof e ? (n = e) : console.error('THREE.TSL: Invalid layout type.'), (e = null)));
    const i = new js(t, n),
      r = (...t) => {
        let e;
        Hs(t);
        e = t[0] && (t[0].isNode || Object.getPrototypeOf(t[0]) !== Object.prototype) ? [...t] : t[0];
        const r = i.call(e);
        return ('void' === n && r.toStack(), r);
      };
    if (
      ((r.shaderNode = i),
      (r.id = i.id),
      (r.getNodeType = (...t) => i.getNodeType(...t)),
      (r.getCacheKey = (...t) => i.getCacheKey(...t)),
      (r.setLayout = (t) => (i.setLayout(t), r)),
      (r.once = (t = null) => ((i.once = !0), (i.namespace = t), r)),
      null !== e)
    ) {
      if ('object' != typeof e.inputs) {
        const t = { name: 'fn' + Ys++, type: n, inputs: [] };
        for (const n in e) 'return' !== n && t.inputs.push({ name: n, type: e[n] });
        e = t;
      }
      r.setLayout(e);
    }
    return r;
  },
  $s = (...t) => null.If(...t);
function Qs(t) {
  return t;
}
vs('toStack', Qs);
const Js = new Vs('color'),
  Ks = new Vs('float', Fs.float),
  ta = new Vs('int', Fs.ints),
  ea = new Vs('uint', Fs.uint),
  na = new Vs('bool', Fs.bool),
  ia = new Vs('vec2'),
  ra = new Vs('ivec2'),
  sa = new Vs('uvec2'),
  aa = new Vs('bvec2'),
  oa = new Vs('vec3'),
  la = new Vs('ivec3'),
  ua = new Vs('uvec3'),
  ha = new Vs('bvec3'),
  ca = new Vs('vec4'),
  da = new Vs('ivec4'),
  pa = new Vs('uvec4'),
  fa = new Vs('bvec4'),
  ma = new Vs('mat2'),
  ga = new Vs('mat3'),
  ya = new Vs('mat4');
(vs('toColor', Js),
  vs('toFloat', Ks),
  vs('toInt', ta),
  vs('toUint', ea),
  vs('toBool', na),
  vs('toVec2', ia),
  vs('toIVec2', ra),
  vs('toUVec2', sa),
  vs('toBVec2', aa),
  vs('toVec3', oa),
  vs('toIVec3', la),
  vs('toUVec3', ua),
  vs('toBVec3', ha),
  vs('toVec4', ca),
  vs('toIVec4', da),
  vs('toUVec4', pa),
  vs('toBVec4', fa),
  vs('toMat2', ma),
  vs('toMat3', ga),
  vs('toMat4', ya));
(vs('element', Gs(ss).setParameterLength(2)),
  vs('convert', (t, e) => Ws(new as(Ws(t), e))),
  vs('append', (t) => (console.warn('THREE.TSL: .append() has been renamed to .toStack().'), t)));
class va extends rs {
  static get type() {
    return 'PropertyNode';
  }
  constructor(t, e = null, n = !1) {
    (super(t), (this.name = e), (this.varying = n), (this.isPropertyNode = !0), (this.global = !0));
  }
  getHash(t) {
    return this.name || super.getHash(t);
  }
  generate(t) {
    let e;
    return (
      !0 === this.varying
        ? ((e = t.getVaryingFromNode(this, this.name)), (e.needsInterpolation = !0))
        : (e = t.getVarFromNode(this, this.name)),
      t.getPropertyName(e)
    );
  }
}
const xa = (t, e) => Ws(new va(t, e)),
  ba = (t, e) => Ws(new va(t, e, !0)),
  wa = Xs(va, 'vec4', 'DiffuseColor'),
  _a = Xs(va, 'vec3', 'EmissiveColor'),
  Ma = Xs(va, 'vec4', 'Output'),
  Sa = Xs(va, 'float', 'dashSize'),
  Ta = Xs(va, 'float', 'gapSize');
class Na extends rs {
  static get type() {
    return 'UniformGroupNode';
  }
  constructor(t, e = !1, n = 1) {
    (super('string'), (this.name = t), (this.shared = e), (this.order = n), (this.isUniformGroup = !0));
  }
  serialize(t) {
    (super.serialize(t), (t.name = this.name), (t.version = this.version), (t.shared = this.shared));
  }
  deserialize(t) {
    (super.deserialize(t), (this.name = t.name), (this.version = t.version), (this.shared = t.shared));
  }
}
const Aa = (t) => new Na(t),
  Ea = (t, e = 0) => new Na(t, !0, e),
  Ca = Ea('render'),
  Pa = Aa('object');
class Ia extends ps {
  static get type() {
    return 'UniformNode';
  }
  constructor(t, e = null) {
    (super(t, e), (this.isUniformNode = !0), (this.name = ''), (this.groupNode = Pa));
  }
  label(t) {
    return ((this.name = t), this);
  }
  setGroup(t) {
    return ((this.groupNode = t), this);
  }
  getGroup() {
    return this.groupNode;
  }
  getUniformHash(t) {
    return this.getHash(t);
  }
  onUpdate(t, e) {
    const n = this.getSelf();
    return (
      (t = t.bind(n)),
      super.onUpdate((e) => {
        const i = t(e, n);
        void 0 !== i && (this.value = i);
      }, e)
    );
  }
  generate(t, e) {
    const n = this.getNodeType(t),
      i = this.getUniformHash(t);
    let r = t.getNodeFromHash(i);
    void 0 === r && (t.setHashNode(this, i), (r = this));
    const s = r.getInputType(t),
      a = t.getUniformFromNode(r, s, t.shaderStage, this.name || t.context.label),
      o = t.getPropertyName(a);
    return (void 0 !== t.context.label && delete t.context.label, t.format(o, n, e));
  }
}
const za = (t, e) => {
  const n = ((t) => (null != t ? t.nodeType || t.convertTo || ('string' == typeof t ? t : null) : null))(e || t),
    i = t && !0 === t.isNode ? (t.node && t.node.value) || t.value : t;
  return Ws(new Ia(i, n));
};
class Ra extends os {
  static get type() {
    return 'ArrayNode';
  }
  constructor(t, e, n = null) {
    (super(t), (this.count = e), (this.values = n), (this.isArrayNode = !0));
  }
  getNodeType(t) {
    return (null === this.nodeType && (this.nodeType = this.values[0].getNodeType(t)), this.nodeType);
  }
  getElementType(t) {
    return this.getNodeType(t);
  }
  generate(t) {
    const e = this.getNodeType(t);
    return t.generateArray(e, this.count, this.values);
  }
}
vs('toArray', (t, e) =>
  ((...t) => {
    let e;
    if (1 === t.length) {
      const n = t[0];
      e = new Ra(null, n.length, n);
    } else {
      const n = t[0],
        i = t[1];
      e = new Ra(n, i);
    }
    return Ws(e);
  })(Array(e).fill(t))
);
class Oa extends os {
  static get type() {
    return 'AssignNode';
  }
  constructor(t, e) {
    (super(), (this.targetNode = t), (this.sourceNode = e), (this.isAssignNode = !0));
  }
  hasDependencies() {
    return !1;
  }
  getNodeType(t, e) {
    return 'void' !== e ? this.targetNode.getNodeType(t) : 'void';
  }
  needsSplitAssign(t) {
    const { targetNode: e } = this;
    if (!1 === t.isAvailable('swizzleAssign') && e.isSplitNode && e.components.length > 1) {
      const n = t.getTypeLength(e.node.getNodeType(t));
      return es.join('').slice(0, n) !== e.components;
    }
    return !1;
  }
  setup(t) {
    const { targetNode: e, sourceNode: n } = this,
      i = t.getNodeProperties(this);
    ((i.sourceNode = n), (i.targetNode = e.context({ assign: !0 })));
  }
  generate(t, e) {
    const { targetNode: n, sourceNode: i } = t.getNodeProperties(this),
      r = this.needsSplitAssign(t),
      s = n.getNodeType(t),
      a = n.build(t),
      o = i.build(t, s),
      l = i.getNodeType(t),
      u = t.getDataFromNode(this);
    let h;
    if (!0 === u.initialized) 'void' !== e && (h = a);
    else if (r) {
      const i = t.getVarFromNode(this, null, s),
        r = t.getPropertyName(i);
      t.addLineFlowCode(`${r} = ${o}`, this);
      const l = n.node,
        u = l.node.context({ assign: !0 }).build(t);
      for (let e = 0; e < l.components.length; e++) {
        const n = l.components[e];
        t.addLineFlowCode(`${u}.${n} = ${r}[ ${e} ]`, this);
      }
      'void' !== e && (h = a);
    } else
      ((h = `${a} = ${o}`), ('void' !== e && 'void' !== l) || (t.addLineFlowCode(h, this), 'void' !== e && (h = a)));
    return ((u.initialized = !0), t.format(h, s, e));
  }
}
vs('assign', Gs(Oa).setParameterLength(2));
class ka extends os {
  static get type() {
    return 'FunctionCallNode';
  }
  constructor(t = null, e = {}) {
    (super(), (this.functionNode = t), (this.parameters = e));
  }
  setParameters(t) {
    return ((this.parameters = t), this);
  }
  getParameters() {
    return this.parameters;
  }
  getNodeType(t) {
    return this.functionNode.getNodeType(t);
  }
  generate(t) {
    const e = [],
      n = this.functionNode,
      i = n.getInputs(t),
      r = this.parameters,
      s = (e, n) => {
        const i = n.type;
        let r;
        return ((r = 'pointer' === i ? '&' + e.build(t) : e.build(t, i)), r);
      };
    if (Array.isArray(r)) {
      if (r.length > i.length)
        (console.error("THREE.TSL: The number of provided parameters exceeds the expected number of inputs in 'Fn()'."),
          (r.length = i.length));
      else if (r.length < i.length)
        for (
          console.error(
            "THREE.TSL: The number of provided parameters is less than the expected number of inputs in 'Fn()'."
          );
          r.length < i.length;
        )
          r.push(Ks(0));
      for (let t = 0; t < r.length; t++) e.push(s(r[t], i[t]));
    } else
      for (const t of i) {
        const n = r[t.name];
        void 0 !== n
          ? e.push(s(n, t))
          : (console.error(`THREE.TSL: Input '${t.name}' not found in 'Fn()'.`), e.push(s(Ks(0), t)));
      }
    return `${n.build(t, 'property')}( ${e.join(', ')} )`;
  }
}
vs('call', (t, ...e) => ((e = e.length > 1 || (e[0] && !0 === e[0].isNode) ? qs(e) : Hs(e[0])), Ws(new ka(Ws(t), e))));
const La = {
  '==': 'equal',
  '!=': 'notEqual',
  '<': 'lessThan',
  '>': 'greaterThan',
  '<=': 'lessThanEqual',
  '>=': 'greaterThanEqual',
  '%': 'mod',
};
class Da extends os {
  static get type() {
    return 'OperatorNode';
  }
  constructor(t, e, n, ...i) {
    if ((super(), i.length > 0)) {
      let r = new Da(t, e, n);
      for (let e = 0; e < i.length - 1; e++) r = new Da(t, r, i[e]);
      ((e = r), (n = i[i.length - 1]));
    }
    ((this.op = t), (this.aNode = e), (this.bNode = n), (this.isOperatorNode = !0));
  }
  getOperatorMethod(t, e) {
    return t.getMethod(La[this.op], e);
  }
  getNodeType(t) {
    const e = this.op,
      n = this.aNode,
      i = this.bNode,
      r = n.getNodeType(t),
      s = i ? i.getNodeType(t) : null;
    if ('void' === r || 'void' === s) return 'void';
    if ('%' === e) return r;
    if ('~' === e || '&' === e || '|' === e || '^' === e || '>>' === e || '<<' === e) return t.getIntegerType(r);
    if ('!' === e || '&&' === e || '||' === e || '^^' === e) return 'bool';
    if ('==' === e || '!=' === e || '<' === e || '>' === e || '<=' === e || '>=' === e) {
      const e = Math.max(t.getTypeLength(r), t.getTypeLength(s));
      return e > 1 ? `bvec${e}` : 'bool';
    }
    if (t.isMatrix(r)) {
      if ('float' === s) return r;
      if (t.isVector(s)) return t.getVectorFromMatrix(r);
      if (t.isMatrix(s)) return r;
    } else if (t.isMatrix(s)) {
      if ('float' === r) return s;
      if (t.isVector(r)) return t.getVectorFromMatrix(s);
    }
    return t.getTypeLength(s) > t.getTypeLength(r) ? s : r;
  }
  generate(t, e) {
    const n = this.op,
      { aNode: i, bNode: r } = this,
      s = this.getNodeType(t);
    let a = null,
      o = null;
    'void' !== s
      ? ((a = i.getNodeType(t)),
        (o = r ? r.getNodeType(t) : null),
        '<' === n || '>' === n || '<=' === n || '>=' === n || '==' === n || '!=' === n
          ? t.isVector(a)
            ? (o = a)
            : t.isVector(o)
              ? (a = o)
              : a !== o && (a = o = 'float')
          : '>>' === n || '<<' === n
            ? ((a = s), (o = t.changeComponentType(o, 'uint')))
            : '%' === n
              ? ((a = s), (o = t.isInteger(a) && t.isInteger(o) ? o : a))
              : t.isMatrix(a)
                ? 'float' === o
                  ? (o = 'float')
                  : t.isVector(o)
                    ? (o = t.getVectorFromMatrix(a))
                    : t.isMatrix(o) || (a = o = s)
                : (a = t.isMatrix(o)
                    ? 'float' === a
                      ? 'float'
                      : t.isVector(a)
                        ? t.getVectorFromMatrix(o)
                        : (o = s)
                    : (o = s)))
      : (a = o = s);
    const l = i.build(t, a),
      u = r ? r.build(t, o) : null,
      h = t.getFunctionOperator(n);
    if ('void' !== e) {
      const i = t.renderer.coordinateSystem === Be;
      if ('==' === n || '!=' === n || '<' === n || '>' === n || '<=' === n || '>=' === n)
        return i && t.isVector(a)
          ? t.format(`${this.getOperatorMethod(t, e)}( ${l}, ${u} )`, s, e)
          : t.format(`( ${l} ${n} ${u} )`, s, e);
      if ('%' === n)
        return t.isInteger(o)
          ? t.format(`( ${l} % ${u} )`, s, e)
          : t.format(`${this.getOperatorMethod(t, s)}( ${l}, ${u} )`, s, e);
      if ('!' === n || '~' === n) return t.format(`(${n}${l})`, a, e);
      if (h) return t.format(`${h}( ${l}, ${u} )`, s, e);
      if (t.isMatrix(a) && 'float' === o) return t.format(`( ${u} ${n} ${l} )`, s, e);
      if ('float' === a && t.isMatrix(o)) return t.format(`${l} ${n} ${u}`, s, e);
      {
        let r = `( ${l} ${n} ${u} )`;
        return (!i && 'bool' === s && t.isVector(a) && t.isVector(o) && (r = `all${r}`), t.format(r, s, e));
      }
    }
    if ('void' !== a)
      return h
        ? t.format(`${h}( ${l}, ${u} )`, s, e)
        : t.isMatrix(a) && 'float' === o
          ? t.format(`${u} ${n} ${l}`, s, e)
          : t.format(`${l} ${n} ${u}`, s, e);
  }
  serialize(t) {
    (super.serialize(t), (t.op = this.op));
  }
  deserialize(t) {
    (super.deserialize(t), (this.op = t.op));
  }
}
const Fa = Gs(Da, '+')
    .setParameterLength(2, 1 / 0)
    .setName('add'),
  Ba = Gs(Da, '-')
    .setParameterLength(2, 1 / 0)
    .setName('sub'),
  Ua = Gs(Da, '*')
    .setParameterLength(2, 1 / 0)
    .setName('mul'),
  Va = Gs(Da, '/')
    .setParameterLength(2, 1 / 0)
    .setName('div'),
  ja = Gs(Da, '%').setParameterLength(2).setName('mod'),
  Wa = Gs(Da, '==').setParameterLength(2).setName('equal'),
  Ha = Gs(Da, '!=').setParameterLength(2).setName('notEqual'),
  qa = Gs(Da, '<').setParameterLength(2).setName('lessThan'),
  Ga = Gs(Da, '>').setParameterLength(2).setName('greaterThan'),
  Xa = Gs(Da, '<=').setParameterLength(2).setName('lessThanEqual'),
  Ya = Gs(Da, '>=').setParameterLength(2).setName('greaterThanEqual'),
  Za = Gs(Da, '&&')
    .setParameterLength(2, 1 / 0)
    .setName('and'),
  $a = Gs(Da, '||')
    .setParameterLength(2, 1 / 0)
    .setName('or'),
  Qa = Gs(Da, '!').setParameterLength(1).setName('not'),
  Ja = Gs(Da, '^^').setParameterLength(2).setName('xor'),
  Ka = Gs(Da, '&').setParameterLength(2).setName('bitAnd'),
  to = Gs(Da, '~').setParameterLength(2).setName('bitNot'),
  eo = Gs(Da, '|').setParameterLength(2).setName('bitOr'),
  no = Gs(Da, '^').setParameterLength(2).setName('bitXor'),
  io = Gs(Da, '<<').setParameterLength(2).setName('shiftLeft'),
  ro = Gs(Da, '>>').setParameterLength(2).setName('shiftRight'),
  so = Zs(([t]) => (t.addAssign(1), t)),
  ao = Zs(([t]) => (t.subAssign(1), t)),
  oo = Zs(([t]) => {
    const e = ta(t).toConst();
    return (t.addAssign(1), e);
  }),
  lo = Zs(([t]) => {
    const e = ta(t).toConst();
    return (t.subAssign(1), e);
  });
(vs('add', Fa),
  vs('sub', Ba),
  vs('mul', Ua),
  vs('div', Va),
  vs('mod', ja),
  vs('equal', Wa),
  vs('notEqual', Ha),
  vs('lessThan', qa),
  vs('greaterThan', Ga),
  vs('lessThanEqual', Xa),
  vs('greaterThanEqual', Ya),
  vs('and', Za),
  vs('or', $a),
  vs('not', Qa),
  vs('xor', Ja),
  vs('bitAnd', Ka),
  vs('bitNot', to),
  vs('bitOr', eo),
  vs('bitXor', no),
  vs('shiftLeft', io),
  vs('shiftRight', ro),
  vs('incrementBefore', so),
  vs('decrementBefore', ao),
  vs('increment', oo),
  vs('decrement', lo));
(vs(
  'remainder',
  (t, e) => (console.warn('THREE.TSL: "remainder()" is deprecated. Use "mod( int( ... ) )" instead.'), ja(t, e))
),
  vs(
    'modInt',
    (t, e) => (console.warn('THREE.TSL: "modInt()" is deprecated. Use "mod( int( ... ) )" instead.'), ja(ta(t), ta(e)))
  ));
class uo extends os {
  static get type() {
    return 'MathNode';
  }
  constructor(t, e, n = null, i = null) {
    if ((super(), (t === uo.MAX || t === uo.MIN) && arguments.length > 3)) {
      let r = new uo(t, e, n);
      for (let e = 2; e < arguments.length - 1; e++) r = new uo(t, r, arguments[e]);
      ((e = r), (n = arguments[arguments.length - 1]), (i = null));
    }
    ((this.method = t), (this.aNode = e), (this.bNode = n), (this.cNode = i), (this.isMathNode = !0));
  }
  getInputType(t) {
    const e = this.aNode.getNodeType(t),
      n = this.bNode ? this.bNode.getNodeType(t) : null,
      i = this.cNode ? this.cNode.getNodeType(t) : null,
      r = t.isMatrix(e) ? 0 : t.getTypeLength(e),
      s = t.isMatrix(n) ? 0 : t.getTypeLength(n),
      a = t.isMatrix(i) ? 0 : t.getTypeLength(i);
    return r > s && r > a ? e : s > a ? n : a > r ? i : e;
  }
  getNodeType(t) {
    const e = this.method;
    return e === uo.LENGTH || e === uo.DISTANCE || e === uo.DOT
      ? 'float'
      : e === uo.CROSS
        ? 'vec3'
        : e === uo.ALL || e === uo.ANY
          ? 'bool'
          : e === uo.EQUALS
            ? t.changeComponentType(this.aNode.getNodeType(t), 'bool')
            : this.getInputType(t);
  }
  setup(t) {
    const { aNode: e, bNode: n, method: i } = this;
    let r = null;
    if (i === uo.ONE_MINUS) r = Ba(1, e);
    else if (i === uo.RECIPROCAL) r = Va(1, e);
    else if (i === uo.DIFFERENCE) r = zo(Ba(e, n));
    else if (i === uo.TRANSFORM_DIRECTION) {
      let i = e,
        s = n;
      t.isMatrix(i.getNodeType(t)) ? (s = ca(oa(s), 0)) : (i = ca(oa(i), 0));
      const a = Ua(i, s).xyz;
      r = So(a);
    }
    return null !== r ? r : super.setup(t);
  }
  generate(t, e) {
    if (t.getNodeProperties(this).outputNode) return super.generate(t, e);
    let n = this.method;
    const i = this.getNodeType(t),
      r = this.getInputType(t),
      s = this.aNode,
      a = this.bNode,
      o = this.cNode,
      l = t.renderer.coordinateSystem;
    if (n === uo.NEGATE) return t.format('( - ' + s.build(t, r) + ' )', i, e);
    {
      const u = [];
      return (
        n === uo.CROSS
          ? u.push(s.build(t, i), a.build(t, i))
          : l === Be && n === uo.STEP
            ? u.push(s.build(t, 1 === t.getTypeLength(s.getNodeType(t)) ? 'float' : r), a.build(t, r))
            : l !== Be || (n !== uo.MIN && n !== uo.MAX)
              ? n === uo.REFRACT
                ? u.push(s.build(t, r), a.build(t, r), o.build(t, 'float'))
                : n === uo.MIX
                  ? u.push(
                      s.build(t, r),
                      a.build(t, r),
                      o.build(t, 1 === t.getTypeLength(o.getNodeType(t)) ? 'float' : r)
                    )
                  : (l === Ue && n === uo.ATAN && null !== a && (n = 'atan2'),
                    'fragment' === t.shaderStage ||
                      (n !== uo.DFDX && n !== uo.DFDY) ||
                      (console.warn(`THREE.TSL: '${n}' is not supported in the ${t.shaderStage} stage.`),
                      (n = '/*' + n + '*/')),
                    u.push(s.build(t, r)),
                    null !== a && u.push(a.build(t, r)),
                    null !== o && u.push(o.build(t, r)))
              : u.push(s.build(t, r), a.build(t, 1 === t.getTypeLength(a.getNodeType(t)) ? 'float' : r)),
        t.format(`${t.getMethod(n, i)}( ${u.join(', ')} )`, i, e)
      );
    }
  }
  serialize(t) {
    (super.serialize(t), (t.method = this.method));
  }
  deserialize(t) {
    (super.deserialize(t), (this.method = t.method));
  }
}
((uo.ALL = 'all'),
  (uo.ANY = 'any'),
  (uo.RADIANS = 'radians'),
  (uo.DEGREES = 'degrees'),
  (uo.EXP = 'exp'),
  (uo.EXP2 = 'exp2'),
  (uo.LOG = 'log'),
  (uo.LOG2 = 'log2'),
  (uo.SQRT = 'sqrt'),
  (uo.INVERSE_SQRT = 'inversesqrt'),
  (uo.FLOOR = 'floor'),
  (uo.CEIL = 'ceil'),
  (uo.NORMALIZE = 'normalize'),
  (uo.FRACT = 'fract'),
  (uo.SIN = 'sin'),
  (uo.COS = 'cos'),
  (uo.TAN = 'tan'),
  (uo.ASIN = 'asin'),
  (uo.ACOS = 'acos'),
  (uo.ATAN = 'atan'),
  (uo.ABS = 'abs'),
  (uo.SIGN = 'sign'),
  (uo.LENGTH = 'length'),
  (uo.NEGATE = 'negate'),
  (uo.ONE_MINUS = 'oneMinus'),
  (uo.DFDX = 'dFdx'),
  (uo.DFDY = 'dFdy'),
  (uo.ROUND = 'round'),
  (uo.RECIPROCAL = 'reciprocal'),
  (uo.TRUNC = 'trunc'),
  (uo.FWIDTH = 'fwidth'),
  (uo.TRANSPOSE = 'transpose'),
  (uo.BITCAST = 'bitcast'),
  (uo.EQUALS = 'equals'),
  (uo.MIN = 'min'),
  (uo.MAX = 'max'),
  (uo.STEP = 'step'),
  (uo.REFLECT = 'reflect'),
  (uo.DISTANCE = 'distance'),
  (uo.DIFFERENCE = 'difference'),
  (uo.DOT = 'dot'),
  (uo.CROSS = 'cross'),
  (uo.POW = 'pow'),
  (uo.TRANSFORM_DIRECTION = 'transformDirection'),
  (uo.MIX = 'mix'),
  (uo.CLAMP = 'clamp'),
  (uo.REFRACT = 'refract'),
  (uo.SMOOTHSTEP = 'smoothstep'),
  (uo.FACEFORWARD = 'faceforward'));
const ho = Ks(Math.PI),
  co = Gs(uo, uo.ALL).setParameterLength(1),
  po = Gs(uo, uo.ANY).setParameterLength(1),
  fo = Gs(uo, uo.RADIANS).setParameterLength(1),
  mo = Gs(uo, uo.DEGREES).setParameterLength(1),
  go = Gs(uo, uo.EXP).setParameterLength(1),
  yo = Gs(uo, uo.EXP2).setParameterLength(1),
  vo = Gs(uo, uo.LOG).setParameterLength(1),
  xo = Gs(uo, uo.LOG2).setParameterLength(1),
  bo = Gs(uo, uo.SQRT).setParameterLength(1),
  wo = Gs(uo, uo.INVERSE_SQRT).setParameterLength(1),
  _o = Gs(uo, uo.FLOOR).setParameterLength(1),
  Mo = Gs(uo, uo.CEIL).setParameterLength(1),
  So = Gs(uo, uo.NORMALIZE).setParameterLength(1),
  To = Gs(uo, uo.FRACT).setParameterLength(1),
  No = Gs(uo, uo.SIN).setParameterLength(1),
  Ao = Gs(uo, uo.COS).setParameterLength(1),
  Eo = Gs(uo, uo.TAN).setParameterLength(1),
  Co = Gs(uo, uo.ASIN).setParameterLength(1),
  Po = Gs(uo, uo.ACOS).setParameterLength(1),
  Io = Gs(uo, uo.ATAN).setParameterLength(1, 2),
  zo = Gs(uo, uo.ABS).setParameterLength(1),
  Ro = Gs(uo, uo.SIGN).setParameterLength(1),
  Oo = Gs(uo, uo.LENGTH).setParameterLength(1),
  ko = Gs(uo, uo.NEGATE).setParameterLength(1),
  Lo = Gs(uo, uo.ONE_MINUS).setParameterLength(1),
  Do = Gs(uo, uo.DFDX).setParameterLength(1),
  Fo = Gs(uo, uo.DFDY).setParameterLength(1),
  Bo = Gs(uo, uo.ROUND).setParameterLength(1),
  Uo = Gs(uo, uo.RECIPROCAL).setParameterLength(1),
  Vo = Gs(uo, uo.TRUNC).setParameterLength(1),
  jo = Gs(uo, uo.FWIDTH).setParameterLength(1),
  Wo = Gs(uo, uo.TRANSPOSE).setParameterLength(1),
  Ho = Gs(uo, uo.MIN).setParameterLength(2, 1 / 0),
  qo = Gs(uo, uo.MAX).setParameterLength(2, 1 / 0),
  Go = Gs(uo, uo.STEP).setParameterLength(2),
  Xo = Gs(uo, uo.REFLECT).setParameterLength(2),
  Yo = Gs(uo, uo.DISTANCE).setParameterLength(2),
  Zo = Gs(uo, uo.DIFFERENCE).setParameterLength(2),
  $o = Gs(uo, uo.DOT).setParameterLength(2),
  Qo = Gs(uo, uo.CROSS).setParameterLength(2),
  Jo = Gs(uo, uo.POW).setParameterLength(2),
  Ko = Gs(uo, uo.POW, 2).setParameterLength(1),
  tl = Gs(uo, uo.POW, 3).setParameterLength(1),
  el = Gs(uo, uo.POW, 4).setParameterLength(1),
  nl = Gs(uo, uo.TRANSFORM_DIRECTION).setParameterLength(2),
  il = (t) => $o(t, t),
  rl = Gs(uo, uo.MIX).setParameterLength(3),
  sl = (t, e = 0, n = 1) => Ws(new uo(uo.CLAMP, Ws(t), Ws(e), Ws(n))),
  al = Gs(uo, uo.REFRACT).setParameterLength(3),
  ol = Gs(uo, uo.SMOOTHSTEP).setParameterLength(3),
  ll = Gs(uo, uo.FACEFORWARD).setParameterLength(3),
  ul = Zs(([t]) => {
    const e = $o(t.xy, ia(12.9898, 78.233)),
      n = ja(e, ho);
    return To(No(n).mul(43758.5453));
  });
(vs('all', co),
  vs('any', po),
  vs(
    'equals',
    (t, e) => (
      console.warn(
        'THREE.TSL: "equals" is deprecated. Use "equal" inside a vector instead, like: "bvec*( equal( ... ) )"'
      ),
      Wa(t, e)
    )
  ),
  vs('radians', fo),
  vs('degrees', mo),
  vs('exp', go),
  vs('exp2', yo),
  vs('log', vo),
  vs('log2', xo),
  vs('sqrt', bo),
  vs('inverseSqrt', wo),
  vs('floor', _o),
  vs('ceil', Mo),
  vs('normalize', So),
  vs('fract', To),
  vs('sin', No),
  vs('cos', Ao),
  vs('tan', Eo),
  vs('asin', Co),
  vs('acos', Po),
  vs('atan', Io),
  vs('abs', zo),
  vs('sign', Ro),
  vs('length', Oo),
  vs('lengthSq', il),
  vs('negate', ko),
  vs('oneMinus', Lo),
  vs('dFdx', Do),
  vs('dFdy', Fo),
  vs('round', Bo),
  vs('reciprocal', Uo),
  vs('trunc', Vo),
  vs('fwidth', jo),
  vs('atan2', (t, e) => (console.warn('THREE.TSL: "atan2" is overloaded. Use "atan" instead.'), Io(t, e))),
  vs('min', Ho),
  vs('max', qo),
  vs('step', Go),
  vs('reflect', Xo),
  vs('distance', Yo),
  vs('dot', $o),
  vs('cross', Qo),
  vs('pow', Jo),
  vs('pow2', Ko),
  vs('pow3', tl),
  vs('pow4', el),
  vs('transformDirection', nl),
  vs('mix', (t, e, n) => rl(e, n, t)),
  vs('clamp', sl),
  vs('refract', al),
  vs('smoothstep', (t, e, n) => ol(e, n, t)),
  vs('faceForward', ll),
  vs('difference', Zo),
  vs('saturate', (t) => sl(t)),
  vs('cbrt', (t) => Ua(Ro(t), Jo(zo(t), 1 / 3))),
  vs('transpose', Wo),
  vs('rand', ul));
class hl extends rs {
  static get type() {
    return 'ConditionalNode';
  }
  constructor(t, e, n = null) {
    (super(), (this.condNode = t), (this.ifNode = e), (this.elseNode = n));
  }
  getNodeType(t) {
    const { ifNode: e, elseNode: n } = t.getNodeProperties(this);
    if (void 0 === e) return (this.setup(t), this.getNodeType(t));
    const i = e.getNodeType(t);
    if (null !== n) {
      const e = n.getNodeType(t);
      if (t.getTypeLength(e) > t.getTypeLength(i)) return e;
    }
    return i;
  }
  setup(t) {
    const e = this.condNode.cache(),
      n = this.ifNode.cache(),
      i = this.elseNode ? this.elseNode.cache() : null,
      r = t.context.nodeBlock;
    ((t.getDataFromNode(n).parentNodeBlock = r), null !== i && (t.getDataFromNode(i).parentNodeBlock = r));
    const s = t.getNodeProperties(this);
    ((s.condNode = e), (s.ifNode = n.context({ nodeBlock: n })), (s.elseNode = i ? i.context({ nodeBlock: i }) : null));
  }
  generate(t, e) {
    const n = this.getNodeType(t),
      i = t.getDataFromNode(this);
    if (void 0 !== i.nodeProperty) return i.nodeProperty;
    const { condNode: r, ifNode: s, elseNode: a } = t.getNodeProperties(this),
      o = t.currentFunctionNode,
      l = 'void' !== e,
      u = l ? xa(n).build(t) : '';
    i.nodeProperty = u;
    const h = r.build(t, 'bool');
    t.addFlowCode(`\n${t.tab}if ( ${h} ) {\n\n`).addFlowTab();
    let c = s.build(t, n);
    if (
      (c &&
        (l
          ? (c = u + ' = ' + c + ';')
          : ((c = 'return ' + c + ';'),
            null === o &&
              (console.warn(
                "THREE.TSL: Return statement used in an inline 'Fn()'. Define a layout struct to allow return values."
              ),
              (c = '// ' + c)))),
      t.removeFlowTab().addFlowCode(t.tab + '\t' + c + '\n\n' + t.tab + '}'),
      null !== a)
    ) {
      t.addFlowCode(' else {\n\n').addFlowTab();
      let e = a.build(t, n);
      (e &&
        (l
          ? (e = u + ' = ' + e + ';')
          : ((e = 'return ' + e + ';'),
            null === o &&
              (console.warn(
                "THREE.TSL: Return statement used in an inline 'Fn()'. Define a layout struct to allow return values."
              ),
              (e = '// ' + e)))),
        t.removeFlowTab().addFlowCode(t.tab + '\t' + e + '\n\n' + t.tab + '}\n\n'));
    } else t.addFlowCode('\n\n');
    return t.format(u, n, e);
  }
}
const cl = Gs(hl).setParameterLength(2, 3);
vs('select', cl);
vs('cond', (...t) => (console.warn('THREE.TSL: cond() has been renamed to select().'), cl(...t)));
class dl extends rs {
  static get type() {
    return 'ContextNode';
  }
  constructor(t, e = {}) {
    (super(), (this.isContextNode = !0), (this.node = t), (this.value = e));
  }
  getScope() {
    return this.node.getScope();
  }
  getNodeType(t) {
    return this.node.getNodeType(t);
  }
  analyze(t) {
    const e = t.getContext();
    (t.setContext({ ...t.context, ...this.value }), this.node.build(t), t.setContext(e));
  }
  setup(t) {
    const e = t.getContext();
    (t.setContext({ ...t.context, ...this.value }), this.node.build(t), t.setContext(e));
  }
  generate(t, e) {
    const n = t.getContext();
    t.setContext({ ...t.context, ...this.value });
    const i = this.node.build(t, e);
    return (t.setContext(n), i);
  }
}
const pl = Gs(dl).setParameterLength(1, 2);
(vs('context', pl), vs('label', (t, e) => pl(t, { label: e })));
class fl extends rs {
  static get type() {
    return 'VarNode';
  }
  constructor(t, e = null, n = !1) {
    (super(),
      (this.node = t),
      (this.name = e),
      (this.global = !0),
      (this.isVarNode = !0),
      (this.readOnly = n),
      (this.parents = !0));
  }
  getMemberType(t, e) {
    return this.node.getMemberType(t, e);
  }
  getElementType(t) {
    return this.node.getElementType(t);
  }
  getNodeType(t) {
    return this.node.getNodeType(t);
  }
  generate(t) {
    const { node: e, name: n, readOnly: i } = this,
      { renderer: r } = t,
      s = !0 === r.backend.isWebGPUBackend;
    let a = !1,
      o = !1;
    i && ((a = t.isDeterministic(e)), (o = s ? i : a));
    const l = t.getVectorType(this.getNodeType(t)),
      u = e.build(t, l),
      h = t.getVarFromNode(this, n, l, void 0, o),
      c = t.getPropertyName(h);
    let d = c;
    if (o)
      if (s) d = a ? `const ${c}` : `let ${c}`;
      else {
        const n = t.getArrayCount(e);
        d = `const ${t.getVar(h.type, c, n)}`;
      }
    return (t.addLineFlowCode(`${d} = ${u}`, this), c);
  }
}
const ml = Gs(fl);
(vs('toVar', (t, e = null) => ml(t, e).toStack()), vs('toConst', (t, e = null) => ml(t, e, !0).toStack()));
vs(
  'temp',
  (t) => (console.warn('TSL: "temp( node )" is deprecated. Use "Var( node )" or "node.toVar()" instead.'), ml(t))
);
class gl extends rs {
  static get type() {
    return 'VaryingNode';
  }
  constructor(t, e = null) {
    (super(),
      (this.node = t),
      (this.name = e),
      (this.isVaryingNode = !0),
      (this.interpolationType = null),
      (this.interpolationSampling = null),
      (this.global = !0));
  }
  setInterpolation(t, e = null) {
    return ((this.interpolationType = t), (this.interpolationSampling = e), this);
  }
  getHash(t) {
    return this.name || super.getHash(t);
  }
  getNodeType(t) {
    return this.node.getNodeType(t);
  }
  setupVarying(t) {
    const e = t.getNodeProperties(this);
    let n = e.varying;
    if (void 0 === n) {
      const i = this.name,
        r = this.getNodeType(t),
        s = this.interpolationType,
        a = this.interpolationSampling;
      ((e.varying = n = t.getVaryingFromNode(this, i, r, s, a)), (e.node = this.node));
    }
    return (n.needsInterpolation || (n.needsInterpolation = 'fragment' === t.shaderStage), n);
  }
  setup(t) {
    (this.setupVarying(t), t.flowNodeFromShaderStage($r, this.node));
  }
  analyze(t) {
    (this.setupVarying(t), t.flowNodeFromShaderStage($r, this.node));
  }
  generate(t) {
    const e = t.getNodeProperties(this),
      n = this.setupVarying(t);
    if (void 0 === e.propertyName) {
      const i = this.getNodeType(t),
        r = t.getPropertyName(n, $r);
      (t.flowNodeFromShaderStage($r, this.node, i, r), (e.propertyName = r));
    }
    return t.getPropertyName(n);
  }
}
const yl = Gs(gl).setParameterLength(1, 2);
(vs('toVarying', yl),
  vs('toVertexStage', (t) => yl(t)),
  vs('varying', (...t) => (console.warn('THREE.TSL: .varying() has been renamed to .toVarying().'), yl(...t))),
  vs(
    'vertexStage',
    (...t) => (console.warn('THREE.TSL: .vertexStage() has been renamed to .toVertexStage().'), yl(...t))
  ));
const vl = Zs(([t]) => {
    const e = t.mul(0.9478672986).add(0.0521327014).pow(2.4),
      n = t.mul(0.0773993808),
      i = t.lessThanEqual(0.04045);
    return rl(e, n, i);
  }).setLayout({ name: 'sRGBTransferEOTF', type: 'vec3', inputs: [{ name: 'color', type: 'vec3' }] }),
  xl = Zs(([t]) => {
    const e = t.pow(0.41666).mul(1.055).sub(0.055),
      n = t.mul(12.92),
      i = t.lessThanEqual(0.0031308);
    return rl(e, n, i);
  }).setLayout({ name: 'sRGBTransferOETF', type: 'vec3', inputs: [{ name: 'color', type: 'vec3' }] }),
  bl = 'WorkingColorSpace';
class wl extends os {
  static get type() {
    return 'ColorSpaceNode';
  }
  constructor(t, e, n) {
    (super('vec4'), (this.colorNode = t), (this.source = e), (this.target = n));
  }
  resolveColorSpace(t, e) {
    return e === bl
      ? pn.workingColorSpace
      : 'OutputColorSpace' === e
        ? t.context.outputColorSpace || t.renderer.outputColorSpace
        : e;
  }
  setup(t) {
    const { colorNode: e } = this,
      n = this.resolveColorSpace(t, this.source),
      i = this.resolveColorSpace(t, this.target);
    let r = e;
    return !1 !== pn.enabled && n !== i && n && i
      ? (pn.getTransfer(n) === ke && (r = ca(vl(r.rgb), r.a)),
        pn.getPrimaries(n) !== pn.getPrimaries(i) && (r = ca(ga(pn._getMatrix(new sn(), n, i)).mul(r.rgb), r.a)),
        pn.getTransfer(i) === ke && (r = ca(xl(r.rgb), r.a)),
        r)
      : r;
  }
}
const _l = (t, e) => Ws(new wl(Ws(t), e, bl));
(vs('workingToColorSpace', (t, e) => Ws(new wl(Ws(t), bl, e))), vs('colorSpaceToWorking', _l));
let Ml = class extends ss {
  static get type() {
    return 'ReferenceElementNode';
  }
  constructor(t, e) {
    (super(t, e), (this.referenceNode = t), (this.isReferenceElementNode = !0));
  }
  getNodeType() {
    return this.referenceNode.uniformType;
  }
  generate(t) {
    const e = super.generate(t),
      n = this.referenceNode.getNodeType(),
      i = this.getNodeType();
    return t.format(e, n, i);
  }
};
class Sl extends rs {
  static get type() {
    return 'ReferenceBaseNode';
  }
  constructor(t, e, n = null, i = null) {
    (super(),
      (this.property = t),
      (this.uniformType = e),
      (this.object = n),
      (this.count = i),
      (this.properties = t.split('.')),
      (this.reference = n),
      (this.node = null),
      (this.group = null),
      (this.updateType = ts));
  }
  setGroup(t) {
    return ((this.group = t), this);
  }
  element(t) {
    return Ws(new Ml(this, Ws(t)));
  }
  setNodeType(t) {
    const e = za(null, t).getSelf();
    (null !== this.group && e.setGroup(this.group), (this.node = e));
  }
  getNodeType(t) {
    return (null === this.node && (this.updateReference(t), this.updateValue()), this.node.getNodeType(t));
  }
  getValueFromReference(t = this.reference) {
    const { properties: e } = this;
    let n = t[e[0]];
    for (let t = 1; t < e.length; t++) n = n[e[t]];
    return n;
  }
  updateReference(t) {
    return ((this.reference = null !== this.object ? this.object : t.object), this.reference);
  }
  setup() {
    return (this.updateValue(), this.node);
  }
  update() {
    this.updateValue();
  }
  updateValue() {
    null === this.node && this.setNodeType(this.uniformType);
    const t = this.getValueFromReference();
    Array.isArray(t) ? (this.node.array = t) : (this.node.value = t);
  }
}
class Tl extends Sl {
  static get type() {
    return 'RendererReferenceNode';
  }
  constructor(t, e, n = null) {
    (super(t, e, n), (this.renderer = n), this.setGroup(Ca));
  }
  updateReference(t) {
    return ((this.reference = null !== this.renderer ? this.renderer : t.renderer), this.reference);
  }
}
const Nl = (t, e, n = null) => Ws(new Tl(t, e, n));
class Al extends os {
  static get type() {
    return 'ToneMappingNode';
  }
  constructor(t, e = El, n = null) {
    (super('vec3'), (this.toneMapping = t), (this.exposureNode = e), (this.colorNode = n));
  }
  customCacheKey() {
    return Hr(this.toneMapping);
  }
  setup(t) {
    const e = this.colorNode || t.context.color,
      n = this.toneMapping;
    if (0 === n) return e;
    let i = null;
    const r = t.renderer.library.getToneMappingFunction(n);
    return (
      null !== r
        ? (i = ca(r(e.rgb, this.exposureNode), e.a))
        : (console.error('ToneMappingNode: Unsupported Tone Mapping configuration.', n), (i = e)),
      i
    );
  }
}
const El = Nl('toneMappingExposure', 'float');
vs('toneMapping', (t, e, n) => ((t, e, n) => Ws(new Al(t, Ws(e), Ws(n))))(e, n, t));
class Cl extends ps {
  static get type() {
    return 'BufferAttributeNode';
  }
  constructor(t, e = null, n = 0, i = 0) {
    (super(t, e),
      (this.isBufferNode = !0),
      (this.bufferType = e),
      (this.bufferStride = n),
      (this.bufferOffset = i),
      (this.usage = De),
      (this.instanced = !1),
      (this.attribute = null),
      (this.global = !0),
      t &&
        !0 === t.isBufferAttribute &&
        ((this.attribute = t), (this.usage = t.usage), (this.instanced = t.isInstancedBufferAttribute)));
  }
  getHash(t) {
    if (0 === this.bufferStride && 0 === this.bufferOffset) {
      let e = t.globalCache.getData(this.value);
      return (void 0 === e && ((e = { node: this }), t.globalCache.setData(this.value, e)), e.node.uuid);
    }
    return this.uuid;
  }
  getNodeType(t) {
    return (null === this.bufferType && (this.bufferType = t.getTypeFromAttribute(this.attribute)), this.bufferType);
  }
  setup(t) {
    if (null !== this.attribute) return;
    const e = this.getNodeType(t),
      n = this.value,
      i = t.getTypeLength(e),
      r = this.bufferStride || i,
      s = this.bufferOffset,
      a = !0 === n.isInterleavedBuffer ? n : new Nr(n, r),
      o = new Er(a, i, s);
    (a.setUsage(this.usage), (this.attribute = o), (this.attribute.isInstancedBufferAttribute = this.instanced));
  }
  generate(t) {
    const e = this.getNodeType(t),
      n = t.getBufferAttributeFromNode(this, e),
      i = t.getPropertyName(n);
    let r = null;
    if ('vertex' === t.shaderStage || 'compute' === t.shaderStage) ((this.name = i), (r = i));
    else {
      r = yl(this).build(t, e);
    }
    return r;
  }
  getInputType() {
    return 'bufferAttribute';
  }
  setUsage(t) {
    return (
      (this.usage = t),
      this.attribute && !0 === this.attribute.isBufferAttribute && (this.attribute.usage = t),
      this
    );
  }
  setInstanced(t) {
    return ((this.instanced = t), this);
  }
}
const Pl = (t, e = null, n = 0, i = 0) => Ws(new Cl(t, e, n, i)),
  Il = (t, e = null, n = 0, i = 0) => Pl(t, e, n, i).setInstanced(!0),
  zl = (t, e = null, n = 0, i = 0) =>
    ((t, e = null, n = 0, i = 0) => Pl(t, e, n, i).setUsage(Fe))(t, e, n, i).setInstanced(!0);
vs('toAttribute', (t) => Pl(t.value));
class Rl extends rs {
  static get type() {
    return 'ComputeNode';
  }
  constructor(t, e, n = [64]) {
    (super('void'),
      (this.isComputeNode = !0),
      (this.computeNode = t),
      (this.count = e),
      (this.workgroupSize = n),
      (this.dispatchCount = 0),
      (this.version = 1),
      (this.name = ''),
      (this.updateBeforeType = ts),
      (this.onInitFunction = null),
      this.updateDispatchCount());
  }
  dispose() {
    this.dispatchEvent({ type: 'dispose' });
  }
  label(t) {
    return ((this.name = t), this);
  }
  updateDispatchCount() {
    const { count: t, workgroupSize: e } = this;
    let n = e[0];
    for (let t = 1; t < e.length; t++) n *= e[t];
    this.dispatchCount = Math.ceil(t / n);
  }
  onInit(t) {
    return ((this.onInitFunction = t), this);
  }
  updateBefore({ renderer: t }) {
    t.compute(this);
  }
  setup(t) {
    const e = this.computeNode.build(t);
    if (e) {
      ((t.getNodeProperties(this).outputComputeNode = e.outputNode), (e.outputNode = null));
    }
    return e;
  }
  generate(t, e) {
    const { shaderStage: n } = t;
    if ('compute' === n) {
      const e = this.computeNode.build(t, 'void');
      '' !== e && t.addLineFlowCode(e, this);
    } else {
      const n = t.getNodeProperties(this).outputComputeNode;
      if (n) return n.build(t, e);
    }
  }
}
vs('compute', (t, e, n) => Ws(new Rl(Ws(t), e, n)));
class Ol extends rs {
  static get type() {
    return 'CacheNode';
  }
  constructor(t, e = !0) {
    (super(), (this.node = t), (this.parent = e), (this.isCacheNode = !0));
  }
  getNodeType(t) {
    const e = t.getCache(),
      n = t.getCacheFromNode(this, this.parent);
    t.setCache(n);
    const i = this.node.getNodeType(t);
    return (t.setCache(e), i);
  }
  build(t, ...e) {
    const n = t.getCache(),
      i = t.getCacheFromNode(this, this.parent);
    t.setCache(i);
    const r = this.node.build(t, ...e);
    return (t.setCache(n), r);
  }
}
vs('cache', (t, e) => Ws(new Ol(Ws(t), e)));
class kl extends rs {
  static get type() {
    return 'BypassNode';
  }
  constructor(t, e) {
    (super(), (this.isBypassNode = !0), (this.outputNode = t), (this.callNode = e));
  }
  getNodeType(t) {
    return this.outputNode.getNodeType(t);
  }
  generate(t) {
    const e = this.callNode.build(t, 'void');
    return ('' !== e && t.addLineFlowCode(e, this), this.outputNode.build(t));
  }
}
vs('bypass', Gs(kl).setParameterLength(2));
class Ll extends rs {
  static get type() {
    return 'RemapNode';
  }
  constructor(t, e, n, i = Ks(0), r = Ks(1)) {
    (super(),
      (this.node = t),
      (this.inLowNode = e),
      (this.inHighNode = n),
      (this.outLowNode = i),
      (this.outHighNode = r),
      (this.doClamp = !0));
  }
  setup() {
    const { node: t, inLowNode: e, inHighNode: n, outLowNode: i, outHighNode: r, doClamp: s } = this;
    let a = t.sub(e).div(n.sub(e));
    return (!0 === s && (a = a.clamp()), a.mul(r.sub(i)).add(i));
  }
}
const Dl = Gs(Ll, null, null, { doClamp: !1 }).setParameterLength(3, 5),
  Fl = Gs(Ll).setParameterLength(3, 5);
(vs('remap', Dl), vs('remapClamp', Fl));
class Bl extends rs {
  static get type() {
    return 'ExpressionNode';
  }
  constructor(t = '', e = 'void') {
    (super(e), (this.snippet = t));
  }
  generate(t, e) {
    const n = this.getNodeType(t),
      i = this.snippet;
    if ('void' !== n) return t.format(i, n, e);
    t.addLineFlowCode(i, this);
  }
}
const Ul = Gs(Bl).setParameterLength(1, 2);
vs('discard', (t) => (t ? cl(t, Ul('discard')) : Ul('discard')).toStack());
class Vl extends os {
  static get type() {
    return 'RenderOutputNode';
  }
  constructor(t, e, n) {
    (super('vec4'),
      (this.colorNode = t),
      (this.toneMapping = e),
      (this.outputColorSpace = n),
      (this.isRenderOutputNode = !0));
  }
  setup({ context: t }) {
    let e = this.colorNode || t.color;
    const n = (null !== this.toneMapping ? this.toneMapping : t.toneMapping) || 0,
      i = (null !== this.outputColorSpace ? this.outputColorSpace : t.outputColorSpace) || '';
    return (
      0 !== n && (e = e.toneMapping(n)),
      '' !== i && i !== pn.workingColorSpace && (e = e.workingToColorSpace(i)),
      e
    );
  }
}
vs('renderOutput', (t, e = null, n = null) => Ws(new Vl(Ws(t), e, n)));
class jl extends os {
  static get type() {
    return 'DebugNode';
  }
  constructor(t, e = null) {
    (super(), (this.node = t), (this.callback = e));
  }
  getNodeType(t) {
    return this.node.getNodeType(t);
  }
  setup(t) {
    return this.node.build(t);
  }
  analyze(t) {
    return this.node.build(t);
  }
  generate(t) {
    const e = this.callback,
      n = this.node.build(t),
      i = '--- TSL debug - ' + t.shaderStage + ' shader ---',
      r = '-'.repeat(i.length);
    let s = '';
    return (
      (s += '// #' + i + '#\n'),
      (s += t.flow.code.replace(/^\t/gm, '') + '\n'),
      (s += '/* ... */ ' + n + ' /* ... */\n'),
      (s += '// #' + r + '#\n'),
      null !== e ? e(t, s) : console.log(s),
      n
    );
  }
}
vs('debug', (t, e = null) => Ws(new jl(Ws(t), e)));
class Wl extends rs {
  static get type() {
    return 'AttributeNode';
  }
  constructor(t, e = null) {
    (super(e), (this.global = !0), (this._attributeName = t));
  }
  getHash(t) {
    return this.getAttributeName(t);
  }
  getNodeType(t) {
    let e = this.nodeType;
    if (null === e) {
      const n = this.getAttributeName(t);
      if (t.hasGeometryAttribute(n)) {
        const i = t.geometry.getAttribute(n);
        e = t.getTypeFromAttribute(i);
      } else e = 'float';
    }
    return e;
  }
  setAttributeName(t) {
    return ((this._attributeName = t), this);
  }
  getAttributeName() {
    return this._attributeName;
  }
  generate(t) {
    const e = this.getAttributeName(t),
      n = this.getNodeType(t);
    if (!0 === t.hasGeometryAttribute(e)) {
      const i = t.geometry.getAttribute(e),
        r = t.getTypeFromAttribute(i),
        s = t.getAttribute(e, r);
      if ('vertex' === t.shaderStage) return t.format(s.name, r, n);
      return yl(this).build(t, n);
    }
    return (console.warn(`AttributeNode: Vertex attribute "${e}" not found on geometry.`), t.generateConst(n));
  }
  serialize(t) {
    (super.serialize(t), (t.global = this.global), (t._attributeName = this._attributeName));
  }
  deserialize(t) {
    (super.deserialize(t), (this.global = t.global), (this._attributeName = t._attributeName));
  }
}
const Hl = (t, e = null) => Ws(new Wl(t, e)),
  ql = (t = 0) => Hl('uv' + (t > 0 ? t : ''), 'vec2');
class Gl extends rs {
  static get type() {
    return 'TextureSizeNode';
  }
  constructor(t, e = null) {
    (super('uvec2'), (this.isTextureSizeNode = !0), (this.textureNode = t), (this.levelNode = e));
  }
  generate(t, e) {
    const n = this.textureNode.build(t, 'property'),
      i = null === this.levelNode ? '0' : this.levelNode.build(t, 'int');
    return t.format(`${t.getMethod('textureDimensions')}( ${n}, ${i} )`, this.getNodeType(t), e);
  }
}
const Xl = Gs(Gl).setParameterLength(1, 2);
class Yl extends Ia {
  static get type() {
    return 'MaxMipLevelNode';
  }
  constructor(t) {
    (super(0), (this._textureNode = t), (this.updateType = Jr));
  }
  get textureNode() {
    return this._textureNode;
  }
  get texture() {
    return this._textureNode.value;
  }
  update() {
    const t = this.texture,
      e = t.images,
      n = e && e.length > 0 ? (e[0] && e[0].image) || e[0] : t.image;
    if (n && void 0 !== n.width) {
      const { width: t, height: e } = n;
      this.value = Math.log2(Math.max(t, e));
    }
  }
}
const Zl = Gs(Yl).setParameterLength(1),
  $l = new Mn();
class Ql extends Ia {
  static get type() {
    return 'TextureNode';
  }
  constructor(t = $l, e = null, n = null, i = null) {
    (super(t),
      (this.isTextureNode = !0),
      (this.uvNode = e),
      (this.levelNode = n),
      (this.biasNode = i),
      (this.compareNode = null),
      (this.depthNode = null),
      (this.gradNode = null),
      (this.sampler = !0),
      (this.updateMatrix = !1),
      (this.updateType = Qr),
      (this.referenceNode = null),
      (this._value = t),
      (this._matrixUniform = null),
      this.setUpdateMatrix(null === e));
  }
  set value(t) {
    this.referenceNode ? (this.referenceNode.value = t) : (this._value = t);
  }
  get value() {
    return this.referenceNode ? this.referenceNode.value : this._value;
  }
  getUniformHash() {
    return this.value.uuid;
  }
  getNodeType() {
    return !0 === this.value.isDepthTexture
      ? 'float'
      : 1014 === this.value.type
        ? 'uvec4'
        : 1013 === this.value.type
          ? 'ivec4'
          : 'vec4';
  }
  getInputType() {
    return 'texture';
  }
  getDefaultUV() {
    return ql(this.value.channel);
  }
  updateReference() {
    return this.value;
  }
  getTransformedUV(t) {
    return (
      null === this._matrixUniform && (this._matrixUniform = za(this.value.matrix)),
      this._matrixUniform.mul(oa(t, 1)).xy
    );
  }
  setUpdateMatrix(t) {
    return ((this.updateMatrix = t), (this.updateType = t ? ts : Qr), this);
  }
  setupUV(t, e) {
    const n = this.value;
    return (
      t.isFlipY() &&
        ((n.image instanceof ImageBitmap && !0 === n.flipY) ||
          !0 === n.isRenderTargetTexture ||
          !0 === n.isFramebufferTexture ||
          !0 === n.isDepthTexture) &&
        (e = this.sampler ? e.flipY() : e.setY(ta(Xl(this, this.levelNode).y).sub(e.y).sub(1))),
      e
    );
  }
  setup(t) {
    const e = t.getNodeProperties(this);
    e.referenceNode = this.referenceNode;
    const n = this.value;
    if (!n || !0 !== n.isTexture)
      throw new Error('THREE.TSL: `texture( value )` function expects a valid instance of THREE.Texture().');
    let i = this.uvNode;
    ((null !== i && !0 !== t.context.forceUVContext) || !t.context.getUV || (i = t.context.getUV(this, t)),
      i || (i = this.getDefaultUV()),
      !0 === this.updateMatrix && (i = this.getTransformedUV(i)),
      (i = this.setupUV(t, i)));
    let r = this.levelNode;
    (null === r && t.context.getTextureLevel && (r = t.context.getTextureLevel(this)),
      (e.uvNode = i),
      (e.levelNode = r),
      (e.biasNode = this.biasNode),
      (e.compareNode = this.compareNode),
      (e.gradNode = this.gradNode),
      (e.depthNode = this.depthNode));
  }
  generateUV(t, e) {
    return e.build(t, !0 === this.sampler ? 'vec2' : 'ivec2');
  }
  generateSnippet(t, e, n, i, r, s, a, o) {
    const l = this.value;
    let u;
    return (
      (u = i
        ? t.generateTextureLevel(l, e, n, i, s)
        : r
          ? t.generateTextureBias(l, e, n, r, s)
          : o
            ? t.generateTextureGrad(l, e, n, o, s)
            : a
              ? t.generateTextureCompare(l, e, n, a, s)
              : !1 === this.sampler
                ? t.generateTextureLoad(l, e, n, s)
                : t.generateTexture(l, e, n, s)),
      u
    );
  }
  generate(t, e) {
    const n = this.value,
      i = t.getNodeProperties(this),
      r = super.generate(t, 'property');
    if (/^sampler/.test(e)) return r + '_sampler';
    if (t.isReference(e)) return r;
    {
      const s = t.getDataFromNode(this);
      let a = s.propertyName;
      if (void 0 === a) {
        const { uvNode: e, levelNode: n, biasNode: o, compareNode: l, depthNode: u, gradNode: h } = i,
          c = this.generateUV(t, e),
          d = n ? n.build(t, 'float') : null,
          p = o ? o.build(t, 'float') : null,
          f = u ? u.build(t, 'int') : null,
          m = l ? l.build(t, 'float') : null,
          g = h ? [h[0].build(t, 'vec2'), h[1].build(t, 'vec2')] : null,
          y = t.getVarFromNode(this);
        a = t.getPropertyName(y);
        const v = this.generateSnippet(t, r, c, d, p, f, m, g);
        (t.addLineFlowCode(`${a} = ${v}`, this), (s.snippet = v), (s.propertyName = a));
      }
      let o = a;
      const l = this.getNodeType(t);
      return (
        t.needsToWorkingColorSpace(n) && (o = _l(Ul(o, l), n.colorSpace).setup(t).build(t, l)),
        t.format(o, l, e)
      );
    }
  }
  setSampler(t) {
    return ((this.sampler = t), this);
  }
  getSampler() {
    return this.sampler;
  }
  uv(t) {
    return (console.warn('THREE.TextureNode: .uv() has been renamed. Use .sample() instead.'), this.sample(t));
  }
  sample(t) {
    const e = this.clone();
    return ((e.uvNode = Ws(t)), (e.referenceNode = this.getSelf()), Ws(e));
  }
  blur(t) {
    const e = this.clone();
    ((e.biasNode = Ws(t).mul(Zl(e))), (e.referenceNode = this.getSelf()));
    const n = e.value;
    return (
      !1 === e.generateMipmaps &&
        ((n && !1 === n.generateMipmaps) || n.minFilter === Pe || n.magFilter === Pe) &&
        (console.warn(
          'THREE.TSL: texture().blur() requires mipmaps and sampling. Use .generateMipmaps=true and .minFilter/.magFilter=THREE.LinearFilter in the Texture.'
        ),
        (e.biasNode = null)),
      Ws(e)
    );
  }
  level(t) {
    const e = this.clone();
    return ((e.levelNode = Ws(t)), (e.referenceNode = this.getSelf()), Ws(e));
  }
  size(t) {
    return Xl(this, t);
  }
  bias(t) {
    const e = this.clone();
    return ((e.biasNode = Ws(t)), (e.referenceNode = this.getSelf()), Ws(e));
  }
  compare(t) {
    const e = this.clone();
    return ((e.compareNode = Ws(t)), (e.referenceNode = this.getSelf()), Ws(e));
  }
  grad(t, e) {
    const n = this.clone();
    return ((n.gradNode = [Ws(t), Ws(e)]), (n.referenceNode = this.getSelf()), Ws(n));
  }
  depth(t) {
    const e = this.clone();
    return ((e.depthNode = Ws(t)), (e.referenceNode = this.getSelf()), Ws(e));
  }
  serialize(t) {
    (super.serialize(t),
      (t.value = this.value.toJSON(t.meta).uuid),
      (t.sampler = this.sampler),
      (t.updateMatrix = this.updateMatrix),
      (t.updateType = this.updateType));
  }
  deserialize(t) {
    (super.deserialize(t),
      (this.value = t.meta.textures[t.value]),
      (this.sampler = t.sampler),
      (this.updateMatrix = t.updateMatrix),
      (this.updateType = t.updateType));
  }
  update() {
    const t = this.value,
      e = this._matrixUniform;
    (null !== e && (e.value = t.matrix), !0 === t.matrixAutoUpdate && t.updateMatrix());
  }
  clone() {
    const t = new this.constructor(this.value, this.uvNode, this.levelNode, this.biasNode);
    return (
      (t.sampler = this.sampler),
      (t.depthNode = this.depthNode),
      (t.compareNode = this.compareNode),
      (t.gradNode = this.gradNode),
      t
    );
  }
}
const Jl = Gs(Ql).setParameterLength(1, 4).setName('texture'),
  Kl = (t = $l, e = null, n = null, i = null) => {
    let r;
    return (
      t && !0 === t.isTextureNode
        ? ((r = Ws(t.clone())),
          (r.referenceNode = t.getSelf()),
          null !== e && (r.uvNode = Ws(e)),
          null !== n && (r.levelNode = Ws(n)),
          null !== i && (r.biasNode = Ws(i)))
        : (r = Jl(t, e, n, i)),
      r
    );
  },
  tu = (...t) => Kl(...t).setSampler(!1);
class eu extends Ia {
  static get type() {
    return 'BufferNode';
  }
  constructor(t, e, n = 0) {
    (super(t, e), (this.isBufferNode = !0), (this.bufferType = e), (this.bufferCount = n));
  }
  getElementType(t) {
    return this.getNodeType(t);
  }
  getInputType() {
    return 'buffer';
  }
}
const nu = (t, e, n) => Ws(new eu(t, e, n));
class iu extends ss {
  static get type() {
    return 'UniformArrayElementNode';
  }
  constructor(t, e) {
    (super(t, e), (this.isArrayBufferElementNode = !0));
  }
  generate(t) {
    const e = super.generate(t),
      n = this.getNodeType(),
      i = this.node.getPaddedType();
    return t.format(e, i, n);
  }
}
class ru extends eu {
  static get type() {
    return 'UniformArrayNode';
  }
  constructor(t, e = null) {
    (super(null),
      (this.array = t),
      (this.elementType = null === e ? Yr(t[0]) : e),
      (this.paddedType = this.getPaddedType()),
      (this.updateType = Kr),
      (this.isArrayBufferNode = !0));
  }
  getNodeType() {
    return this.paddedType;
  }
  getElementType() {
    return this.elementType;
  }
  getPaddedType() {
    const t = this.elementType;
    let e = 'vec4';
    return (
      'mat2' === t
        ? (e = 'mat2')
        : !0 === /mat/.test(t)
          ? (e = 'mat4')
          : 'i' === t.charAt(0)
            ? (e = 'ivec4')
            : 'u' === t.charAt(0) && (e = 'uvec4'),
      e
    );
  }
  update() {
    const { array: t, value: e } = this,
      n = this.elementType;
    if ('float' === n || 'int' === n || 'uint' === n)
      for (let n = 0; n < t.length; n++) {
        e[4 * n] = t[n];
      }
    else if ('color' === n)
      for (let n = 0; n < t.length; n++) {
        const i = 4 * n,
          r = t[n];
        ((e[i] = r.r), (e[i + 1] = r.g), (e[i + 2] = r.b || 0));
      }
    else if ('mat2' === n)
      for (let n = 0; n < t.length; n++) {
        const i = 4 * n,
          r = t[n];
        ((e[i] = r.elements[0]), (e[i + 1] = r.elements[1]), (e[i + 2] = r.elements[2]), (e[i + 3] = r.elements[3]));
      }
    else if ('mat3' === n)
      for (let n = 0; n < t.length; n++) {
        const i = 16 * n,
          r = t[n];
        ((e[i] = r.elements[0]),
          (e[i + 1] = r.elements[1]),
          (e[i + 2] = r.elements[2]),
          (e[i + 4] = r.elements[3]),
          (e[i + 5] = r.elements[4]),
          (e[i + 6] = r.elements[5]),
          (e[i + 8] = r.elements[6]),
          (e[i + 9] = r.elements[7]),
          (e[i + 10] = r.elements[8]),
          (e[i + 15] = 1));
      }
    else if ('mat4' === n)
      for (let n = 0; n < t.length; n++) {
        const i = 16 * n,
          r = t[n];
        for (let t = 0; t < r.elements.length; t++) e[i + t] = r.elements[t];
      }
    else
      for (let n = 0; n < t.length; n++) {
        const i = 4 * n,
          r = t[n];
        ((e[i] = r.x), (e[i + 1] = r.y), (e[i + 2] = r.z || 0), (e[i + 3] = r.w || 0));
      }
  }
  setup(t) {
    const e = this.array.length,
      n = this.elementType;
    let i = Float32Array;
    const r = this.paddedType,
      s = t.getTypeLength(r);
    return (
      'i' === n.charAt(0) && (i = Int32Array),
      'u' === n.charAt(0) && (i = Uint32Array),
      (this.value = new i(e * s)),
      (this.bufferCount = e),
      (this.bufferType = r),
      super.setup(t)
    );
  }
  element(t) {
    return Ws(new iu(this, Ws(t)));
  }
}
const su = (t, e) => Ws(new ru(t, e));
const au = Gs(
    class extends rs {
      constructor(t) {
        (super('float'), (this.name = t), (this.isBuiltinNode = !0));
      }
      generate() {
        return this.name;
      }
    }
  ).setParameterLength(1),
  ou = za(0, 'uint').label('u_cameraIndex').setGroup(Ea('cameraIndex')).toVarying('v_cameraIndex'),
  lu = za('float')
    .label('cameraNear')
    .setGroup(Ca)
    .onRenderUpdate(({ camera: t }) => t.near),
  uu = za('float')
    .label('cameraFar')
    .setGroup(Ca)
    .onRenderUpdate(({ camera: t }) => t.far),
  hu = Zs(({ camera: t }) => {
    let e;
    if (t.isArrayCamera && t.cameras.length > 0) {
      const n = [];
      for (const e of t.cameras) n.push(e.projectionMatrix);
      e = su(n)
        .setGroup(Ca)
        .label('cameraProjectionMatrices')
        .element(t.isMultiViewCamera ? au('gl_ViewID_OVR') : ou)
        .toVar('cameraProjectionMatrix');
    } else
      e = za('mat4')
        .label('cameraProjectionMatrix')
        .setGroup(Ca)
        .onRenderUpdate(({ camera: t }) => t.projectionMatrix);
    return e;
  }).once()(),
  cu = Zs(({ camera: t }) => {
    let e;
    if (t.isArrayCamera && t.cameras.length > 0) {
      const n = [];
      for (const e of t.cameras) n.push(e.matrixWorldInverse);
      e = su(n)
        .setGroup(Ca)
        .label('cameraViewMatrices')
        .element(t.isMultiViewCamera ? au('gl_ViewID_OVR') : ou)
        .toVar('cameraViewMatrix');
    } else
      e = za('mat4')
        .label('cameraViewMatrix')
        .setGroup(Ca)
        .onRenderUpdate(({ camera: t }) => t.matrixWorldInverse);
    return e;
  }).once()(),
  du = new qn();
class pu extends rs {
  static get type() {
    return 'Object3DNode';
  }
  constructor(t, e = null) {
    (super(), (this.scope = t), (this.object3d = e), (this.updateType = ts), (this.uniformNode = new Ia(null)));
  }
  getNodeType() {
    const t = this.scope;
    return t === pu.WORLD_MATRIX
      ? 'mat4'
      : t === pu.POSITION || t === pu.VIEW_POSITION || t === pu.DIRECTION || t === pu.SCALE
        ? 'vec3'
        : t === pu.RADIUS
          ? 'float'
          : void 0;
  }
  update(t) {
    const e = this.object3d,
      n = this.uniformNode,
      i = this.scope;
    if (i === pu.WORLD_MATRIX) n.value = e.matrixWorld;
    else if (i === pu.POSITION) ((n.value = n.value || new en()), n.value.setFromMatrixPosition(e.matrixWorld));
    else if (i === pu.SCALE) ((n.value = n.value || new en()), n.value.setFromMatrixScale(e.matrixWorld));
    else if (i === pu.DIRECTION) ((n.value = n.value || new en()), e.getWorldDirection(n.value));
    else if (i === pu.VIEW_POSITION) {
      const i = t.camera;
      ((n.value = n.value || new en()),
        n.value.setFromMatrixPosition(e.matrixWorld),
        n.value.applyMatrix4(i.matrixWorldInverse));
    } else if (i === pu.RADIUS) {
      const i = t.object.geometry;
      (null === i.boundingSphere && i.computeBoundingSphere(),
        du.copy(i.boundingSphere).applyMatrix4(e.matrixWorld),
        (n.value = du.radius));
    }
  }
  generate(t) {
    const e = this.scope;
    return (
      e === pu.WORLD_MATRIX
        ? (this.uniformNode.nodeType = 'mat4')
        : e === pu.POSITION || e === pu.VIEW_POSITION || e === pu.DIRECTION || e === pu.SCALE
          ? (this.uniformNode.nodeType = 'vec3')
          : e === pu.RADIUS && (this.uniformNode.nodeType = 'float'),
      this.uniformNode.build(t)
    );
  }
  serialize(t) {
    (super.serialize(t), (t.scope = this.scope));
  }
  deserialize(t) {
    (super.deserialize(t), (this.scope = t.scope));
  }
}
((pu.WORLD_MATRIX = 'worldMatrix'),
  (pu.POSITION = 'position'),
  (pu.SCALE = 'scale'),
  (pu.VIEW_POSITION = 'viewPosition'),
  (pu.DIRECTION = 'direction'),
  (pu.RADIUS = 'radius'));
class fu extends pu {
  static get type() {
    return 'ModelNode';
  }
  constructor(t) {
    super(t);
  }
  update(t) {
    ((this.object3d = t.object), super.update(t));
  }
}
const mu = Xs(fu, fu.WORLD_MATRIX),
  gu = za(new sn()).onObjectUpdate(({ object: t }, e) => e.value.getNormalMatrix(t.matrixWorld)),
  yu = Zs((t) => t.renderer.overrideNodes.modelViewMatrix || vu)
    .once()()
    .toVar('modelViewMatrix'),
  vu = cu.mul(mu),
  xu = Hl('position', 'vec3'),
  bu = xu.toVarying('positionLocal'),
  wu = xu.toVarying('positionPrevious'),
  _u = Zs((t) => t.context.setupPositionView().toVarying(t.getNamespace('v_positionView')), 'vec3').once('POSITION')(),
  Mu = _u.negate().toVarying('v_positionViewDirection').normalize().toVar('positionViewDirection');
class Su extends rs {
  static get type() {
    return 'FrontFacingNode';
  }
  constructor() {
    (super('bool'), (this.isFrontFacingNode = !0));
  }
  generate(t) {
    const { renderer: e, material: n } = t;
    return e.coordinateSystem === Be && 1 === n.side ? 'false' : t.getFrontFacing();
  }
}
const Tu = Ks(Xs(Su)).mul(2).sub(1),
  Nu = Hl('normal', 'vec3'),
  Au = Zs(
    (t) =>
      !1 === t.geometry.hasAttribute('normal')
        ? (console.warn('THREE.TSL: Vertex attribute "normal" not found on geometry.'), oa(0, 1, 0))
        : Nu,
    'vec3'
  )
    .once()()
    .toVar('normalLocal'),
  Eu = _u.dFdx().cross(_u.dFdy()).normalize().toVar('normalFlat'),
  Cu = Zs((t) => {
    let e;
    return ((e = !0 === t.material.flatShading ? Eu : yl(zu(Au), 'v_normalView').normalize()), e);
  }, 'vec3')
    .once()()
    .toVar('normalView'),
  Pu = Zs((t) => {
    let e = t.context.setupNormal().context({ getUV: null });
    return (!0 !== t.material.flatShading && (e = e.mul(Tu)), e);
  }, 'vec3')
    .once()()
    .toVar('transformedNormalView'),
  Iu = Zs(([t, e = mu]) => {
    const n = ga(e),
      i = t.div(oa(n[0].dot(n[0]), n[1].dot(n[1]), n[2].dot(n[2])));
    return n.mul(i).xyz;
  }),
  zu = Zs(([t], e) => {
    const n = e.renderer.overrideNodes.modelNormalViewMatrix;
    if (null !== n) return n.transformDirection(t);
    const i = gu.mul(t);
    return cu.transformDirection(i);
  }),
  Ru = new hi(),
  Ou = new ti(),
  ku = za(0)
    .onReference(({ material: t }) => t)
    .onObjectUpdate(({ material: t }) => t.refractionRatio),
  Lu = za(new ti())
    .onReference(function (t) {
      return t.material;
    })
    .onObjectUpdate(function ({ material: t, scene: e }) {
      const n = null !== e.environment && null === t.envMap ? e.environmentRotation : t.envMapRotation;
      return (n ? (Ru.copy(n), Ou.makeRotationFromEuler(Ru)) : Ou.identity(), Ou);
    }),
  Du = Mu.negate().reflect(Pu),
  Fu = Mu.negate().refract(Pu, ku),
  Bu = Du.transformDirection(cu).toVar('reflectVector'),
  Uu = Fu.transformDirection(cu).toVar('reflectVector'),
  Vu = new Tr();
class ju extends Ql {
  static get type() {
    return 'CubeTextureNode';
  }
  constructor(t, e = null, n = null, i = null) {
    (super(t, e, n, i), (this.isCubeTextureNode = !0));
  }
  getInputType() {
    return 'cubeTexture';
  }
  getDefaultUV() {
    const t = this.value;
    return 301 === t.mapping
      ? Bu
      : 302 === t.mapping
        ? Uu
        : (console.error('THREE.CubeTextureNode: Mapping "%s" not supported.', t.mapping), oa(0, 0, 0));
  }
  setUpdateMatrix() {}
  setupUV(t, e) {
    const n = this.value;
    return ((t.renderer.coordinateSystem !== Ue && n.isRenderTargetTexture) || (e = oa(e.x.negate(), e.yz)), Lu.mul(e));
  }
  generateUV(t, e) {
    return e.build(t, 'vec3');
  }
}
const Wu = Gs(ju).setParameterLength(1, 4).setName('cubeTexture');
class Hu extends ss {
  static get type() {
    return 'ReferenceElementNode';
  }
  constructor(t, e) {
    (super(t, e), (this.referenceNode = t), (this.isReferenceElementNode = !0));
  }
  getNodeType() {
    return this.referenceNode.uniformType;
  }
  generate(t) {
    const e = super.generate(t),
      n = this.referenceNode.getNodeType(),
      i = this.getNodeType();
    return t.format(e, n, i);
  }
}
class qu extends rs {
  static get type() {
    return 'ReferenceNode';
  }
  constructor(t, e, n = null, i = null) {
    (super(),
      (this.property = t),
      (this.uniformType = e),
      (this.object = n),
      (this.count = i),
      (this.properties = t.split('.')),
      (this.reference = n),
      (this.node = null),
      (this.group = null),
      (this.name = null),
      (this.updateType = ts));
  }
  element(t) {
    return Ws(new Hu(this, Ws(t)));
  }
  setGroup(t) {
    return ((this.group = t), this);
  }
  label(t) {
    return ((this.name = t), this);
  }
  setNodeType(t) {
    let e = null;
    ((e =
      null !== this.count
        ? nu(null, t, this.count)
        : Array.isArray(this.getValueFromReference())
          ? su(null, t)
          : 'texture' === t
            ? Kl(null)
            : 'cubeTexture' === t
              ? ((t = Vu, e = null, n = null, i = null) => {
                  let r;
                  return (
                    t && !0 === t.isCubeTextureNode
                      ? ((r = Ws(t.clone())),
                        (r.referenceNode = t.getSelf()),
                        null !== e && (r.uvNode = Ws(e)),
                        null !== n && (r.levelNode = Ws(n)),
                        null !== i && (r.biasNode = Ws(i)))
                      : (r = Wu(t, e, n, i)),
                    r
                  );
                })(null)
              : za(null, t)),
      null !== this.group && e.setGroup(this.group),
      null !== this.name && e.label(this.name),
      (this.node = e.getSelf()));
  }
  getNodeType(t) {
    return (null === this.node && (this.updateReference(t), this.updateValue()), this.node.getNodeType(t));
  }
  getValueFromReference(t = this.reference) {
    const { properties: e } = this;
    let n = t[e[0]];
    for (let t = 1; t < e.length; t++) n = n[e[t]];
    return n;
  }
  updateReference(t) {
    return ((this.reference = null !== this.object ? this.object : t.object), this.reference);
  }
  setup() {
    return (this.updateValue(), this.node);
  }
  update() {
    this.updateValue();
  }
  updateValue() {
    null === this.node && this.setNodeType(this.uniformType);
    const t = this.getValueFromReference();
    Array.isArray(t) ? (this.node.array = t) : (this.node.value = t);
  }
}
const Gu = (t, e, n) => Ws(new qu(t, e, n)),
  Xu = (t, e, n, i) => Ws(new qu(t, e, i, n));
class Yu extends qu {
  static get type() {
    return 'MaterialReferenceNode';
  }
  constructor(t, e, n = null) {
    (super(t, e, n), (this.material = n), (this.isMaterialReferenceNode = !0));
  }
  updateReference(t) {
    return ((this.reference = null !== this.material ? this.material : t.material), this.reference);
  }
}
const Zu = (t, e, n = null) => Ws(new Yu(t, e, n)),
  $u = Zs((t) => (!1 === t.geometry.hasAttribute('tangent') && t.geometry.computeTangents(), Hl('tangent', 'vec4')))(),
  Qu = $u.xyz.toVar('tangentLocal'),
  Ju = yu.mul(ca(Qu, 0)).xyz.toVarying('v_tangentView').normalize().toVar('tangentView'),
  Ku = Zs(([t, e], n) => {
    let i = t.mul($u.w).xyz;
    return (!0 !== n.material.flatShading && (i = yl(i, e)), i);
  })
    .once()(Cu.cross(Ju), 'v_bitangentView')
    .normalize()
    .toVar('bitangentView'),
  th = ga(Ju, Ku, Cu),
  eh = Zs((t) => {
    const { eye_pos: e, surf_norm: n, mapN: i, uv: r } = t,
      s = e.dFdx(),
      a = e.dFdy(),
      o = r.dFdx(),
      l = r.dFdy(),
      u = n,
      h = a.cross(u),
      c = u.cross(s),
      d = h.mul(o.x).add(c.mul(l.x)),
      p = h.mul(o.y).add(c.mul(l.y)),
      f = d.dot(d).max(p.dot(p)),
      m = Tu.mul(f.inverseSqrt());
    return Fa(d.mul(i.x, m), p.mul(i.y, m), u.mul(i.z)).normalize();
  });
class nh extends os {
  static get type() {
    return 'NormalMapNode';
  }
  constructor(t, e = null) {
    (super('vec3'), (this.node = t), (this.scaleNode = e), (this.normalMapType = 0));
  }
  setup(t) {
    const { normalMapType: e, scaleNode: n } = this;
    let i = this.node.mul(2).sub(1);
    null !== n && (i = oa(i.xy.mul(n), i.z));
    let r = null;
    if (1 === e) r = zu(i);
    else if (0 === e) {
      r =
        !0 === t.hasGeometryAttribute('tangent')
          ? th.mul(i).normalize()
          : eh({ eye_pos: _u, surf_norm: Cu, mapN: i, uv: ql() });
    }
    return r;
  }
}
const ih = Gs(nh).setParameterLength(1, 2),
  rh = Zs(({ textureNode: t, bumpScale: e }) => {
    const n = (e) => t.cache().context({ getUV: (t) => e(t.uvNode || ql()), forceUVContext: !0 }),
      i = Ks(n((t) => t));
    return ia(Ks(n((t) => t.add(t.dFdx()))).sub(i), Ks(n((t) => t.add(t.dFdy()))).sub(i)).mul(e);
  }),
  sh = Zs((t) => {
    const { surf_pos: e, surf_norm: n, dHdxy: i } = t,
      r = e.dFdx().normalize(),
      s = n,
      a = e.dFdy().normalize().cross(s),
      o = s.cross(r),
      l = r.dot(a).mul(Tu),
      u = l.sign().mul(i.x.mul(a).add(i.y.mul(o)));
    return l.abs().mul(n).sub(u).normalize();
  });
class ah extends os {
  static get type() {
    return 'BumpMapNode';
  }
  constructor(t, e = null) {
    (super('vec3'), (this.textureNode = t), (this.scaleNode = e));
  }
  setup() {
    const t = null !== this.scaleNode ? this.scaleNode : 1,
      e = rh({ textureNode: this.textureNode, bumpScale: t });
    return sh({ surf_pos: _u, surf_norm: Cu, dHdxy: e });
  }
}
const oh = Gs(ah).setParameterLength(1, 2),
  lh = new Map();
class uh extends rs {
  static get type() {
    return 'MaterialNode';
  }
  constructor(t) {
    (super(), (this.scope = t));
  }
  getCache(t, e) {
    let n = lh.get(t);
    return (void 0 === n && ((n = Zu(t, e)), lh.set(t, n)), n);
  }
  getFloat(t) {
    return this.getCache(t, 'float');
  }
  getColor(t) {
    return this.getCache(t, 'color');
  }
  getTexture(t) {
    return this.getCache('map' === t ? 'map' : t + 'Map', 'texture');
  }
  setup(t) {
    const e = t.context.material,
      n = this.scope;
    let i = null;
    if (n === uh.COLOR) {
      const t = void 0 !== e.color ? this.getColor(n) : oa();
      i = e.map && !0 === e.map.isTexture ? t.mul(this.getTexture('map')) : t;
    } else if (n === uh.OPACITY) {
      const t = this.getFloat(n);
      i = e.alphaMap && !0 === e.alphaMap.isTexture ? t.mul(this.getTexture('alpha')) : t;
    } else if (n === uh.SPECULAR_STRENGTH)
      i = e.specularMap && !0 === e.specularMap.isTexture ? this.getTexture('specular').r : Ks(1);
    else if (n === uh.SPECULAR_INTENSITY) {
      const t = this.getFloat(n);
      i = e.specularIntensityMap && !0 === e.specularIntensityMap.isTexture ? t.mul(this.getTexture(n).a) : t;
    } else if (n === uh.SPECULAR_COLOR) {
      const t = this.getColor(n);
      i = e.specularColorMap && !0 === e.specularColorMap.isTexture ? t.mul(this.getTexture(n).rgb) : t;
    } else if (n === uh.ROUGHNESS) {
      const t = this.getFloat(n);
      i = e.roughnessMap && !0 === e.roughnessMap.isTexture ? t.mul(this.getTexture(n).g) : t;
    } else if (n === uh.METALNESS) {
      const t = this.getFloat(n);
      i = e.metalnessMap && !0 === e.metalnessMap.isTexture ? t.mul(this.getTexture(n).b) : t;
    } else if (n === uh.EMISSIVE) {
      const t = this.getFloat('emissiveIntensity'),
        r = this.getColor(n).mul(t);
      i = e.emissiveMap && !0 === e.emissiveMap.isTexture ? r.mul(this.getTexture(n)) : r;
    } else if (n === uh.NORMAL)
      e.normalMap
        ? ((i = ih(this.getTexture('normal'), this.getCache('normalScale', 'vec2'))),
          (i.normalMapType = e.normalMapType))
        : (i = e.bumpMap ? oh(this.getTexture('bump').r, this.getFloat('bumpScale')) : Cu);
    else if (n === uh.CLEARCOAT) {
      const t = this.getFloat(n);
      i = e.clearcoatMap && !0 === e.clearcoatMap.isTexture ? t.mul(this.getTexture(n).r) : t;
    } else if (n === uh.CLEARCOAT_ROUGHNESS) {
      const t = this.getFloat(n);
      i = e.clearcoatRoughnessMap && !0 === e.clearcoatRoughnessMap.isTexture ? t.mul(this.getTexture(n).r) : t;
    } else if (n === uh.CLEARCOAT_NORMAL)
      i = e.clearcoatNormalMap ? ih(this.getTexture(n), this.getCache(n + 'Scale', 'vec2')) : Cu;
    else if (n === uh.SHEEN) {
      const t = this.getColor('sheenColor').mul(this.getFloat('sheen'));
      i = e.sheenColorMap && !0 === e.sheenColorMap.isTexture ? t.mul(this.getTexture('sheenColor').rgb) : t;
    } else if (n === uh.SHEEN_ROUGHNESS) {
      const t = this.getFloat(n);
      ((i = e.sheenRoughnessMap && !0 === e.sheenRoughnessMap.isTexture ? t.mul(this.getTexture(n).a) : t),
        (i = i.clamp(0.07, 1)));
    } else if (n === uh.ANISOTROPY)
      if (e.anisotropyMap && !0 === e.anisotropyMap.isTexture) {
        const t = this.getTexture(n);
        i = ma(_h.x, _h.y, _h.y.negate(), _h.x).mul(t.rg.mul(2).sub(ia(1)).normalize().mul(t.b));
      } else i = _h;
    else if (n === uh.IRIDESCENCE_THICKNESS) {
      const t = Gu('1', 'float', e.iridescenceThicknessRange);
      if (e.iridescenceThicknessMap) {
        const r = Gu('0', 'float', e.iridescenceThicknessRange);
        i = t.sub(r).mul(this.getTexture(n).g).add(r);
      } else i = t;
    } else if (n === uh.TRANSMISSION) {
      const t = this.getFloat(n);
      i = e.transmissionMap ? t.mul(this.getTexture(n).r) : t;
    } else if (n === uh.THICKNESS) {
      const t = this.getFloat(n);
      i = e.thicknessMap ? t.mul(this.getTexture(n).g) : t;
    } else if (n === uh.IOR) i = this.getFloat(n);
    else if (n === uh.LIGHT_MAP) i = this.getTexture(n).rgb.mul(this.getFloat('lightMapIntensity'));
    else if (n === uh.AO) i = this.getTexture(n).r.sub(1).mul(this.getFloat('aoMapIntensity')).add(1);
    else if (n === uh.LINE_DASH_OFFSET) i = e.dashOffset ? this.getFloat(n) : Ks(0);
    else {
      const e = this.getNodeType(t);
      i = this.getCache(n, e);
    }
    return i;
  }
}
((uh.ALPHA_TEST = 'alphaTest'),
  (uh.COLOR = 'color'),
  (uh.OPACITY = 'opacity'),
  (uh.SHININESS = 'shininess'),
  (uh.SPECULAR = 'specular'),
  (uh.SPECULAR_STRENGTH = 'specularStrength'),
  (uh.SPECULAR_INTENSITY = 'specularIntensity'),
  (uh.SPECULAR_COLOR = 'specularColor'),
  (uh.REFLECTIVITY = 'reflectivity'),
  (uh.ROUGHNESS = 'roughness'),
  (uh.METALNESS = 'metalness'),
  (uh.NORMAL = 'normal'),
  (uh.CLEARCOAT = 'clearcoat'),
  (uh.CLEARCOAT_ROUGHNESS = 'clearcoatRoughness'),
  (uh.CLEARCOAT_NORMAL = 'clearcoatNormal'),
  (uh.EMISSIVE = 'emissive'),
  (uh.ROTATION = 'rotation'),
  (uh.SHEEN = 'sheen'),
  (uh.SHEEN_ROUGHNESS = 'sheenRoughness'),
  (uh.ANISOTROPY = 'anisotropy'),
  (uh.IRIDESCENCE = 'iridescence'),
  (uh.IRIDESCENCE_IOR = 'iridescenceIOR'),
  (uh.IRIDESCENCE_THICKNESS = 'iridescenceThickness'),
  (uh.IOR = 'ior'),
  (uh.TRANSMISSION = 'transmission'),
  (uh.THICKNESS = 'thickness'),
  (uh.ATTENUATION_DISTANCE = 'attenuationDistance'),
  (uh.ATTENUATION_COLOR = 'attenuationColor'),
  (uh.LINE_SCALE = 'scale'),
  (uh.LINE_DASH_SIZE = 'dashSize'),
  (uh.LINE_GAP_SIZE = 'gapSize'),
  (uh.LINE_WIDTH = 'linewidth'),
  (uh.LINE_DASH_OFFSET = 'dashOffset'),
  (uh.POINT_SIZE = 'size'),
  (uh.DISPERSION = 'dispersion'),
  (uh.LIGHT_MAP = 'light'),
  (uh.AO = 'ao'));
const hh = Xs(uh, uh.ALPHA_TEST),
  ch = Xs(uh, uh.COLOR);
uh.SHININESS;
const dh = Xs(uh, uh.EMISSIVE),
  ph = Xs(uh, uh.OPACITY);
(uh.SPECULAR,
  uh.SPECULAR_INTENSITY,
  uh.SPECULAR_COLOR,
  uh.SPECULAR_STRENGTH,
  uh.REFLECTIVITY,
  uh.ROUGHNESS,
  uh.METALNESS);
const fh = Xs(uh, uh.NORMAL);
(uh.CLEARCOAT,
  uh.CLEARCOAT_ROUGHNESS,
  uh.CLEARCOAT_NORMAL,
  uh.ROTATION,
  uh.SHEEN,
  uh.SHEEN_ROUGHNESS,
  uh.ANISOTROPY,
  uh.IRIDESCENCE,
  uh.IRIDESCENCE_IOR,
  uh.IRIDESCENCE_THICKNESS,
  uh.TRANSMISSION,
  uh.THICKNESS,
  uh.IOR,
  uh.ATTENUATION_DISTANCE,
  uh.ATTENUATION_COLOR);
const mh = Xs(uh, uh.LINE_SCALE),
  gh = Xs(uh, uh.LINE_DASH_SIZE),
  yh = Xs(uh, uh.LINE_GAP_SIZE),
  vh = Xs(uh, uh.LINE_WIDTH),
  xh = Xs(uh, uh.LINE_DASH_OFFSET);
(uh.POINT_SIZE, uh.DISPERSION);
const bh = Xs(uh, uh.LIGHT_MAP),
  wh = Xs(uh, uh.AO),
  _h = za(new Ke())
    .onReference(function (t) {
      return t.material;
    })
    .onRenderUpdate(function ({ material: t }) {
      this.value.set(t.anisotropy * Math.cos(t.anisotropyRotation), t.anisotropy * Math.sin(t.anisotropyRotation));
    }),
  Mh = Zs((t) => t.context.setupModelViewProjection(), 'vec4')
    .once()()
    .toVarying('v_modelViewProjection');
class Sh extends rs {
  static get type() {
    return 'IndexNode';
  }
  constructor(t) {
    (super('uint'), (this.scope = t), (this.isIndexNode = !0));
  }
  generate(t) {
    const e = this.getNodeType(t),
      n = this.scope;
    let i, r;
    if (n === Sh.VERTEX) i = t.getVertexIndex();
    else if (n === Sh.INSTANCE) i = t.getInstanceIndex();
    else if (n === Sh.DRAW) i = t.getDrawIndex();
    else if (n === Sh.INVOCATION_LOCAL) i = t.getInvocationLocalIndex();
    else if (n === Sh.INVOCATION_SUBGROUP) i = t.getInvocationSubgroupIndex();
    else {
      if (n !== Sh.SUBGROUP) throw new Error('THREE.IndexNode: Unknown scope: ' + n);
      i = t.getSubgroupIndex();
    }
    if ('vertex' === t.shaderStage || 'compute' === t.shaderStage) r = i;
    else {
      r = yl(this).build(t, e);
    }
    return r;
  }
}
((Sh.VERTEX = 'vertex'),
  (Sh.INSTANCE = 'instance'),
  (Sh.SUBGROUP = 'subgroup'),
  (Sh.INVOCATION_LOCAL = 'invocationLocal'),
  (Sh.INVOCATION_SUBGROUP = 'invocationSubgroup'),
  (Sh.DRAW = 'draw'));
const Th = Xs(Sh, Sh.VERTEX),
  Nh = Xs(Sh, Sh.INSTANCE);
(Sh.SUBGROUP, Sh.INVOCATION_SUBGROUP, Sh.INVOCATION_LOCAL);
const Ah = Xs(Sh, Sh.DRAW);
class Eh extends rs {
  static get type() {
    return 'InstanceNode';
  }
  constructor(t, e, n = null) {
    (super('void'),
      (this.count = t),
      (this.instanceMatrix = e),
      (this.instanceColor = n),
      (this.instanceMatrixNode = null),
      (this.instanceColorNode = null),
      (this.updateType = Jr),
      (this.buffer = null),
      (this.bufferColor = null));
  }
  setup(t) {
    const { count: e, instanceMatrix: n, instanceColor: i } = this;
    let { instanceMatrixNode: r, instanceColorNode: s } = this;
    if (null === r) {
      if (e <= 1e3) r = nu(n.array, 'mat4', Math.max(e, 1)).element(Nh);
      else {
        const t = new Dr(n.array, 16, 1);
        this.buffer = t;
        const e = n.usage === Fe ? zl : Il,
          i = [e(t, 'vec4', 16, 0), e(t, 'vec4', 16, 4), e(t, 'vec4', 16, 8), e(t, 'vec4', 16, 12)];
        r = ya(...i);
      }
      this.instanceMatrixNode = r;
    }
    if (i && null === s) {
      const t = new Cr(i.array, 3),
        e = i.usage === Fe ? zl : Il;
      ((this.bufferColor = t), (s = oa(e(t, 'vec3', 3, 0))), (this.instanceColorNode = s));
    }
    const a = r.mul(bu).xyz;
    if ((bu.assign(a), t.hasGeometryAttribute('normal'))) {
      const t = Iu(Au, r);
      Au.assign(t);
    }
    null !== this.instanceColorNode && ba('vec3', 'vInstanceColor').assign(this.instanceColorNode);
  }
  update() {
    (this.instanceMatrix.usage !== Fe &&
      null !== this.buffer &&
      this.instanceMatrix.version !== this.buffer.version &&
      (this.buffer.version = this.instanceMatrix.version),
      this.instanceColor &&
        this.instanceColor.usage !== Fe &&
        null !== this.bufferColor &&
        this.instanceColor.version !== this.bufferColor.version &&
        (this.bufferColor.version = this.instanceColor.version));
  }
}
class Ch extends Eh {
  static get type() {
    return 'InstancedMeshNode';
  }
  constructor(t) {
    const { count: e, instanceMatrix: n, instanceColor: i } = t;
    (super(e, n, i), (this.instancedMesh = t));
  }
}
const Ph = Gs(Ch).setParameterLength(1);
class Ih extends rs {
  static get type() {
    return 'BatchNode';
  }
  constructor(t) {
    (super('void'), (this.batchMesh = t), (this.batchingIdNode = null));
  }
  setup(t) {
    null === this.batchingIdNode &&
      (null === t.getDrawIndex() ? (this.batchingIdNode = Nh) : (this.batchingIdNode = Ah));
    const e = Zs(([t]) => {
        const e = ta(Xl(tu(this.batchMesh._indirectTexture), 0).x),
          n = ta(t).mod(e),
          i = ta(t).div(e);
        return tu(this.batchMesh._indirectTexture, ra(n, i)).x;
      }).setLayout({ name: 'getIndirectIndex', type: 'uint', inputs: [{ name: 'id', type: 'int' }] }),
      n = e(ta(this.batchingIdNode)),
      i = this.batchMesh._matricesTexture,
      r = ta(Xl(tu(i), 0).x),
      s = Ks(n).mul(4).toInt().toVar(),
      a = s.mod(r),
      o = s.div(r),
      l = ya(tu(i, ra(a, o)), tu(i, ra(a.add(1), o)), tu(i, ra(a.add(2), o)), tu(i, ra(a.add(3), o))),
      u = this.batchMesh._colorsTexture;
    if (null !== u) {
      const t = Zs(([t]) => {
          const e = ta(Xl(tu(u), 0).x),
            n = t,
            i = n.mod(e),
            r = n.div(e);
          return tu(u, ra(i, r)).rgb;
        }).setLayout({ name: 'getBatchingColor', type: 'vec3', inputs: [{ name: 'id', type: 'int' }] }),
        e = t(n);
      ba('vec3', 'vBatchColor').assign(e);
    }
    const h = ga(l);
    bu.assign(l.mul(bu));
    const c = Au.div(oa(h[0].dot(h[0]), h[1].dot(h[1]), h[2].dot(h[2]))),
      d = h.mul(c).xyz;
    (Au.assign(d), t.hasGeometryAttribute('tangent') && Qu.mulAssign(h));
  }
}
const zh = Gs(Ih).setParameterLength(1),
  Rh = new WeakMap();
class Oh extends rs {
  static get type() {
    return 'SkinningNode';
  }
  constructor(t) {
    (super('void'),
      (this.skinnedMesh = t),
      (this.updateType = ts),
      (this.skinIndexNode = Hl('skinIndex', 'uvec4')),
      (this.skinWeightNode = Hl('skinWeight', 'vec4')),
      (this.bindMatrixNode = Gu('bindMatrix', 'mat4')),
      (this.bindMatrixInverseNode = Gu('bindMatrixInverse', 'mat4')),
      (this.boneMatricesNode = Xu('skeleton.boneMatrices', 'mat4', t.skeleton.bones.length)),
      (this.positionNode = bu),
      (this.toPositionNode = bu),
      (this.previousBoneMatricesNode = null));
  }
  getSkinnedPosition(t = this.boneMatricesNode, e = this.positionNode) {
    const { skinIndexNode: n, skinWeightNode: i, bindMatrixNode: r, bindMatrixInverseNode: s } = this,
      a = t.element(n.x),
      o = t.element(n.y),
      l = t.element(n.z),
      u = t.element(n.w),
      h = r.mul(e),
      c = Fa(a.mul(i.x).mul(h), o.mul(i.y).mul(h), l.mul(i.z).mul(h), u.mul(i.w).mul(h));
    return s.mul(c).xyz;
  }
  getSkinnedNormal(t = this.boneMatricesNode, e = Au) {
    const { skinIndexNode: n, skinWeightNode: i, bindMatrixNode: r, bindMatrixInverseNode: s } = this,
      a = t.element(n.x),
      o = t.element(n.y),
      l = t.element(n.z),
      u = t.element(n.w);
    let h = Fa(i.x.mul(a), i.y.mul(o), i.z.mul(l), i.w.mul(u));
    return ((h = s.mul(h).mul(r)), h.transformDirection(e).xyz);
  }
  getPreviousSkinnedPosition(t) {
    const e = t.object;
    return (
      null === this.previousBoneMatricesNode &&
        ((e.skeleton.previousBoneMatrices = new Float32Array(e.skeleton.boneMatrices)),
        (this.previousBoneMatricesNode = Xu('skeleton.previousBoneMatrices', 'mat4', e.skeleton.bones.length))),
      this.getSkinnedPosition(this.previousBoneMatricesNode, wu)
    );
  }
  needsPreviousBoneMatrices(t) {
    const e = t.renderer.getMRT();
    return (
      (e && e.has('velocity')) ||
      !0 ===
        (function (t) {
          let e = Xr.get(t);
          return (void 0 === e && ((e = {}), Xr.set(t, e)), e);
        })(t.object).useVelocity
    );
  }
  setup(t) {
    this.needsPreviousBoneMatrices(t) && wu.assign(this.getPreviousSkinnedPosition(t));
    const e = this.getSkinnedPosition();
    if ((this.toPositionNode && this.toPositionNode.assign(e), t.hasGeometryAttribute('normal'))) {
      const e = this.getSkinnedNormal();
      (Au.assign(e), t.hasGeometryAttribute('tangent') && Qu.assign(e));
    }
    return e;
  }
  generate(t, e) {
    if ('void' !== e) return super.generate(t, e);
  }
  update(t) {
    const e = t.object && t.object.skeleton ? t.object.skeleton : this.skinnedMesh.skeleton;
    Rh.get(e) !== t.frameId &&
      (Rh.set(e, t.frameId),
      null !== this.previousBoneMatricesNode && e.previousBoneMatrices.set(e.boneMatrices),
      e.update());
  }
}
class kh extends rs {
  static get type() {
    return 'LoopNode';
  }
  constructor(t = []) {
    (super(), (this.params = t));
  }
  getVarName(t) {
    return String.fromCharCode('i'.charCodeAt(0) + t);
  }
  getProperties(t) {
    const e = t.getNodeProperties(this);
    if (void 0 !== e.stackNode) return e;
    const n = {};
    for (let t = 0, e = this.params.length - 1; t < e; t++) {
      const e = this.params[t],
        i = (!0 !== e.isNode && e.name) || this.getVarName(t),
        r = (!0 !== e.isNode && e.type) || 'int';
      n[i] = Ul(i, r);
    }
    const i = t.addStack();
    ((e.returnsNode = this.params[this.params.length - 1](n, t)), (e.stackNode = i));
    const r = this.params[0];
    return (
      !0 !== r.isNode && 'function' == typeof r.update && (e.updateNode = Zs(this.params[0].update)(n)),
      t.removeStack(),
      e
    );
  }
  getNodeType(t) {
    const { returnsNode: e } = this.getProperties(t);
    return e ? e.getNodeType(t) : 'void';
  }
  setup(t) {
    this.getProperties(t);
  }
  generate(t) {
    const e = this.getProperties(t),
      n = this.params,
      i = e.stackNode;
    for (let i = 0, r = n.length - 1; i < r; i++) {
      const r = n[i];
      let s,
        a = !1,
        o = null,
        l = null,
        u = null,
        h = null,
        c = null,
        d = null;
      if (
        (r.isNode
          ? 'bool' === r.getNodeType(t)
            ? ((a = !0), (h = 'bool'), (l = r.build(t, h)))
            : ((h = 'int'), (u = this.getVarName(i)), (o = '0'), (l = r.build(t, h)), (c = '<'))
          : ((h = r.type || 'int'),
            (u = r.name || this.getVarName(i)),
            (o = r.start),
            (l = r.end),
            (c = r.condition),
            (d = r.update),
            'number' == typeof o ? (o = t.generateConst(h, o)) : o && o.isNode && (o = o.build(t, h)),
            'number' == typeof l ? (l = t.generateConst(h, l)) : l && l.isNode && (l = l.build(t, h)),
            void 0 !== o && void 0 === l
              ? ((o += ' - 1'), (l = '0'), (c = '>='))
              : void 0 !== l && void 0 === o && ((o = '0'), (c = '<')),
            void 0 === c && (c = Number(o) > Number(l) ? '>=' : '<')),
        a)
      )
        s = `while ( ${l} )`;
      else {
        const n = { start: o, end: l },
          i = n.start,
          r = n.end;
        let a;
        const p = () => (c.includes('<') ? '+=' : '-=');
        if (null != d)
          switch (typeof d) {
            case 'function':
              a = t.flowStagesNode(e.updateNode, 'void').code.replace(/\t|;/g, '');
              break;
            case 'number':
              a = u + ' ' + p() + ' ' + t.generateConst(h, d);
              break;
            case 'string':
              a = u + ' ' + d;
              break;
            default:
              d.isNode
                ? (a = u + ' ' + p() + ' ' + d.build(t))
                : (console.error("THREE.TSL: 'Loop( { update: ... } )' is not a function, string or number."),
                  (a = 'break /* invalid update */'));
          }
        else ((d = 'int' === h || 'uint' === h ? (c.includes('<') ? '++' : '--') : p() + ' 1.'), (a = u + ' ' + d));
        s = `for ( ${t.getVar(h, u) + ' = ' + i}; ${u + ' ' + c + ' ' + r}; ${a} )`;
      }
      t.addFlowCode((0 === i ? '\n' : '') + t.tab + s + ' {\n\n').addFlowTab();
    }
    const r = i.build(t, 'void'),
      s = e.returnsNode ? e.returnsNode.build(t) : '';
    t.removeFlowTab().addFlowCode('\n' + t.tab + r);
    for (let e = 0, n = this.params.length - 1; e < n; e++)
      t.addFlowCode((0 === e ? '' : t.tab) + '}\n\n').removeFlowTab();
    return (t.addFlowTab(), s);
  }
}
const Lh = (...t) => Ws(new kh(qs(t, 'int'))).toStack(),
  Dh = new WeakMap(),
  Fh = new Sn(),
  Bh = Zs(({ bufferMap: t, influence: e, stride: n, width: i, depth: r, offset: s }) => {
    const a = ta(Th).mul(n).add(s),
      o = a.div(i),
      l = a.sub(o.mul(i));
    return tu(t, ra(l, o)).depth(r).xyz.mul(e);
  });
class Uh extends rs {
  static get type() {
    return 'MorphNode';
  }
  constructor(t) {
    (super('void'), (this.mesh = t), (this.morphBaseInfluence = za(1)), (this.updateType = ts));
  }
  setup(t) {
    const { geometry: e } = t,
      n = void 0 !== e.morphAttributes.position,
      i = e.hasAttribute('normal') && void 0 !== e.morphAttributes.normal,
      r = e.morphAttributes.position || e.morphAttributes.normal || e.morphAttributes.color,
      s = void 0 !== r ? r.length : 0,
      {
        texture: a,
        stride: o,
        size: l,
      } = (function (t) {
        const e = void 0 !== t.morphAttributes.position,
          n = void 0 !== t.morphAttributes.normal,
          i = void 0 !== t.morphAttributes.color,
          r = t.morphAttributes.position || t.morphAttributes.normal || t.morphAttributes.color,
          s = void 0 !== r ? r.length : 0;
        let a = Dh.get(t);
        if (void 0 === a || a.count !== s) {
          void 0 !== a && a.texture.dispose();
          const o = t.morphAttributes.position || [],
            l = t.morphAttributes.normal || [],
            u = t.morphAttributes.color || [];
          let h = 0;
          (!0 === e && (h = 1), !0 === n && (h = 2), !0 === i && (h = 3));
          let c = t.attributes.position.count * h,
            d = 1;
          const p = 4096;
          c > p && ((d = Math.ceil(c / p)), (c = p));
          const f = new Float32Array(c * d * 4 * s),
            m = new Nn(f, c, d, s);
          ((m.type = 1015), (m.needsUpdate = !0));
          const g = 4 * h;
          for (let v = 0; v < s; v++) {
            const x = o[v],
              b = l[v],
              w = u[v],
              _ = c * d * 4 * v;
            for (let M = 0; M < x.count; M++) {
              const S = M * g;
              (!0 === e &&
                (Fh.fromBufferAttribute(x, M),
                (f[_ + S + 0] = Fh.x),
                (f[_ + S + 1] = Fh.y),
                (f[_ + S + 2] = Fh.z),
                (f[_ + S + 3] = 0)),
                !0 === n &&
                  (Fh.fromBufferAttribute(b, M),
                  (f[_ + S + 4] = Fh.x),
                  (f[_ + S + 5] = Fh.y),
                  (f[_ + S + 6] = Fh.z),
                  (f[_ + S + 7] = 0)),
                !0 === i &&
                  (Fh.fromBufferAttribute(w, M),
                  (f[_ + S + 8] = Fh.x),
                  (f[_ + S + 9] = Fh.y),
                  (f[_ + S + 10] = Fh.z),
                  (f[_ + S + 11] = 4 === w.itemSize ? Fh.w : 1)));
            }
          }
          function y() {
            (m.dispose(), Dh.delete(t), t.removeEventListener('dispose', y));
          }
          ((a = { count: s, texture: m, stride: h, size: new Ke(c, d) }),
            Dh.set(t, a),
            t.addEventListener('dispose', y));
        }
        return a;
      })(e);
    (!0 === n && bu.mulAssign(this.morphBaseInfluence), !0 === i && Au.mulAssign(this.morphBaseInfluence));
    const u = ta(l.width);
    Lh(s, ({ i: t }) => {
      const e = Ks(0).toVar();
      (this.mesh.count > 1 && null !== this.mesh.morphTexture && void 0 !== this.mesh.morphTexture
        ? e.assign(tu(this.mesh.morphTexture, ra(ta(t).add(1), ta(Nh))).r)
        : e.assign(Gu('morphTargetInfluences', 'float').element(t).toVar()),
        $s(e.notEqual(0), () => {
          (!0 === n && bu.addAssign(Bh({ bufferMap: a, influence: e, stride: o, width: u, depth: t, offset: ta(0) })),
            !0 === i && Au.addAssign(Bh({ bufferMap: a, influence: e, stride: o, width: u, depth: t, offset: ta(1) })));
        }));
    });
  }
  update() {
    const t = this.morphBaseInfluence;
    this.mesh.geometry.morphTargetsRelative
      ? (t.value = 1)
      : (t.value = 1 - this.mesh.morphTargetInfluences.reduce((t, e) => t + e, 0));
  }
}
const Vh = Gs(Uh).setParameterLength(1);
class jh extends rs {
  static get type() {
    return 'LightingNode';
  }
  constructor() {
    (super('vec3'), (this.isLightingNode = !0));
  }
}
class Wh extends jh {
  static get type() {
    return 'AONode';
  }
  constructor(t = null) {
    (super(), (this.aoNode = t));
  }
  setup(t) {
    t.context.ambientOcclusion.mulAssign(this.aoNode);
  }
}
class Hh extends dl {
  static get type() {
    return 'LightingContextNode';
  }
  constructor(t, e = null, n = null, i = null) {
    (super(t), (this.lightingModel = e), (this.backdropNode = n), (this.backdropAlphaNode = i), (this._value = null));
  }
  getContext() {
    const { backdropNode: t, backdropAlphaNode: e } = this,
      n = {
        directDiffuse: oa().toVar('directDiffuse'),
        directSpecular: oa().toVar('directSpecular'),
        indirectDiffuse: oa().toVar('indirectDiffuse'),
        indirectSpecular: oa().toVar('indirectSpecular'),
      };
    return {
      radiance: oa().toVar('radiance'),
      irradiance: oa().toVar('irradiance'),
      iblIrradiance: oa().toVar('iblIrradiance'),
      ambientOcclusion: Ks(1).toVar('ambientOcclusion'),
      reflectedLight: n,
      backdrop: t,
      backdropAlpha: e,
    };
  }
  setup(t) {
    return (
      (this.value = this._value || (this._value = this.getContext())),
      (this.value.lightingModel = this.lightingModel || t.context.lightingModel),
      super.setup(t)
    );
  }
}
const qh = Gs(Hh);
class Gh extends jh {
  static get type() {
    return 'IrradianceNode';
  }
  constructor(t) {
    (super(), (this.node = t));
  }
  setup(t) {
    t.context.irradiance.addAssign(this.node);
  }
}
let Xh, Yh;
class Zh extends rs {
  static get type() {
    return 'ScreenNode';
  }
  constructor(t) {
    (super(), (this.scope = t), (this.isViewportNode = !0));
  }
  getNodeType() {
    return this.scope === Zh.VIEWPORT ? 'vec4' : 'vec2';
  }
  getUpdateType() {
    let t = Qr;
    return ((this.scope !== Zh.SIZE && this.scope !== Zh.VIEWPORT) || (t = Kr), (this.updateType = t), t);
  }
  update({ renderer: t }) {
    const e = t.getRenderTarget();
    this.scope === Zh.VIEWPORT
      ? null !== e
        ? Yh.copy(e.viewport)
        : (t.getViewport(Yh), Yh.multiplyScalar(t.getPixelRatio()))
      : null !== e
        ? ((Xh.width = e.width), (Xh.height = e.height))
        : t.getDrawingBufferSize(Xh);
  }
  setup() {
    const t = this.scope;
    let e = null;
    return (
      (e = t === Zh.SIZE ? za(Xh || (Xh = new Ke())) : t === Zh.VIEWPORT ? za(Yh || (Yh = new Sn())) : ia(Jh.div(Qh))),
      e
    );
  }
  generate(t) {
    if (this.scope === Zh.COORDINATE) {
      let e = t.getFragCoord();
      if (t.isFlipY()) {
        const n = t.getNodeProperties(Qh).outputNode.build(t);
        e = `${t.getType('vec2')}( ${e}.x, ${n}.y - ${e}.y )`;
      }
      return e;
    }
    return super.generate(t);
  }
}
((Zh.COORDINATE = 'coordinate'), (Zh.VIEWPORT = 'viewport'), (Zh.SIZE = 'size'), (Zh.UV = 'uv'));
const $h = Xs(Zh, Zh.UV),
  Qh = Xs(Zh, Zh.SIZE),
  Jh = Xs(Zh, Zh.COORDINATE),
  Kh = Xs(Zh, Zh.VIEWPORT);
(Kh.zw, Kh.xy);
const tc = new Ke();
class ec extends Ql {
  static get type() {
    return 'ViewportTextureNode';
  }
  constructor(t = $h, e = null, n = null) {
    (null === n && ((n = new Or()).minFilter = 1008),
      super(n, t, e),
      (this.generateMipmaps = !1),
      (this.isOutputTextureNode = !0),
      (this.updateBeforeType = Jr));
  }
  updateBefore(t) {
    const e = t.renderer;
    e.getDrawingBufferSize(tc);
    const n = this.value;
    (n.image.width === tc.width && n.image.height === tc.height) ||
      ((n.image.width = tc.width), (n.image.height = tc.height), (n.needsUpdate = !0));
    const i = n.generateMipmaps;
    ((n.generateMipmaps = this.generateMipmaps), e.copyFramebufferToTexture(n), (n.generateMipmaps = i));
  }
  clone() {
    const t = new this.constructor(this.uvNode, this.levelNode, this.value);
    return ((t.generateMipmaps = this.generateMipmaps), t);
  }
}
let nc = null;
class ic extends ec {
  static get type() {
    return 'ViewportDepthTextureNode';
  }
  constructor(t = $h, e = null) {
    (null === nc && (nc = new kr()), super(t, e, nc));
  }
}
const rc = Gs(ic).setParameterLength(0, 2);
class sc extends rs {
  static get type() {
    return 'ViewportDepthNode';
  }
  constructor(t, e = null) {
    (super('float'), (this.scope = t), (this.valueNode = e), (this.isViewportDepthNode = !0));
  }
  generate(t) {
    const { scope: e } = this;
    return e === sc.DEPTH_BASE ? t.getFragDepth() : super.generate(t);
  }
  setup({ camera: t }) {
    const { scope: e } = this,
      n = this.valueNode;
    let i = null;
    if (e === sc.DEPTH_BASE) null !== n && (i = uc().assign(n));
    else if (e === sc.DEPTH) i = t.isPerspectiveCamera ? oc(_u.z, lu, uu) : ac(_u.z, lu, uu);
    else if (e === sc.LINEAR_DEPTH)
      if (null !== n)
        if (t.isPerspectiveCamera) {
          const t = lc(n, lu, uu);
          i = ac(t, lu, uu);
        } else i = n;
      else i = ac(_u.z, lu, uu);
    return i;
  }
}
((sc.DEPTH_BASE = 'depthBase'), (sc.DEPTH = 'depth'), (sc.LINEAR_DEPTH = 'linearDepth'));
const ac = (t, e, n) => t.add(e).div(e.sub(n)),
  oc = (t, e, n) => e.add(t).mul(n).div(n.sub(e).mul(t)),
  lc = (t, e, n) => e.mul(n).div(n.sub(e).mul(t).sub(n)),
  uc = Gs(sc, sc.DEPTH_BASE),
  hc = Xs(sc, sc.DEPTH);
(rc(), (hc.assign = (t) => uc(t)));
class cc extends rs {
  static get type() {
    return 'ClippingNode';
  }
  constructor(t = cc.DEFAULT) {
    (super(), (this.scope = t));
  }
  setup(t) {
    super.setup(t);
    const e = t.clippingContext,
      { intersectionPlanes: n, unionPlanes: i } = e;
    return (
      (this.hardwareClipping = t.material.hardwareClipping),
      this.scope === cc.ALPHA_TO_COVERAGE
        ? this.setupAlphaToCoverage(n, i)
        : this.scope === cc.HARDWARE
          ? this.setupHardwareClipping(i, t)
          : this.setupDefault(n, i)
    );
  }
  setupAlphaToCoverage(t, e) {
    return Zs(() => {
      const n = Ks().toVar('distanceToPlane'),
        i = Ks().toVar('distanceToGradient'),
        r = Ks(1).toVar('clipOpacity'),
        s = e.length;
      if (!1 === this.hardwareClipping && s > 0) {
        const t = su(e);
        Lh(s, ({ i: e }) => {
          const s = t.element(e);
          (n.assign(_u.dot(s.xyz).negate().add(s.w)), i.assign(n.fwidth().div(2)), r.mulAssign(ol(i.negate(), i, n)));
        });
      }
      const a = t.length;
      if (a > 0) {
        const e = su(t),
          s = Ks(1).toVar('intersectionClipOpacity');
        (Lh(a, ({ i: t }) => {
          const r = e.element(t);
          (n.assign(_u.dot(r.xyz).negate().add(r.w)),
            i.assign(n.fwidth().div(2)),
            s.mulAssign(ol(i.negate(), i, n).oneMinus()));
        }),
          r.mulAssign(s.oneMinus()));
      }
      (wa.a.mulAssign(r), wa.a.equal(0).discard());
    })();
  }
  setupDefault(t, e) {
    return Zs(() => {
      const n = e.length;
      if (!1 === this.hardwareClipping && n > 0) {
        const t = su(e);
        Lh(n, ({ i: e }) => {
          const n = t.element(e);
          _u.dot(n.xyz).greaterThan(n.w).discard();
        });
      }
      const i = t.length;
      if (i > 0) {
        const e = su(t),
          n = na(!0).toVar('clipped');
        (Lh(i, ({ i: t }) => {
          const i = e.element(t);
          n.assign(_u.dot(i.xyz).greaterThan(i.w).and(n));
        }),
          n.discard());
      }
    })();
  }
  setupHardwareClipping(t, e) {
    const n = t.length;
    return (
      e.enableHardwareClipping(n),
      Zs(() => {
        const i = su(t),
          r = au(e.getClipDistance());
        Lh(n, ({ i: t }) => {
          const e = i.element(t),
            n = _u.dot(e.xyz).sub(e.w).negate();
          r.element(t).assign(n);
        });
      })()
    );
  }
}
((cc.ALPHA_TO_COVERAGE = 'alphaToCoverage'), (cc.DEFAULT = 'default'), (cc.HARDWARE = 'hardware'));
const dc = Zs(([t]) => To(Ua(1e4, No(Ua(17, t.x).add(Ua(0.1, t.y)))).mul(Fa(0.1, zo(No(Ua(13, t.y).add(t.x))))))),
  pc = Zs(([t]) => dc(ia(dc(t.xy), t.z))),
  fc = Zs(([t]) => {
    const e = qo(Oo(Do(t.xyz)), Oo(Fo(t.xyz))),
      n = Ks(1).div(Ks(0.05).mul(e)).toVar('pixScale'),
      i = ia(yo(_o(xo(n))), yo(Mo(xo(n)))),
      r = ia(pc(_o(i.x.mul(t.xyz))), pc(_o(i.y.mul(t.xyz)))),
      s = To(xo(n)),
      a = Fa(Ua(s.oneMinus(), r.x), Ua(s, r.y)),
      o = Ho(s, s.oneMinus()),
      l = oa(
        a.mul(a).div(Ua(2, o).mul(Ba(1, o))),
        a.sub(Ua(0.5, o)).div(Ba(1, o)),
        Ba(
          1,
          Ba(1, a)
            .mul(Ba(1, a))
            .div(Ua(2, o).mul(Ba(1, o)))
        )
      ),
      u = a.lessThan(o.oneMinus()).select(a.lessThan(o).select(l.x, l.y), l.z);
    return sl(u, 1e-6, 1);
  }).setLayout({ name: 'getAlphaHashThreshold', type: 'float', inputs: [{ name: 'position', type: 'vec3' }] });
class mc extends Wl {
  static get type() {
    return 'VertexColorNode';
  }
  constructor(t) {
    (super(null, 'vec4'), (this.isVertexColorNode = !0), (this.index = t));
  }
  getAttributeName() {
    const t = this.index;
    return 'color' + (t > 0 ? t : '');
  }
  generate(t) {
    const e = this.getAttributeName(t);
    let n;
    return (
      (n = !0 === t.hasGeometryAttribute(e) ? super.generate(t) : t.generateConst(this.nodeType, new Sn(1, 1, 1, 1))),
      n
    );
  }
  serialize(t) {
    (super.serialize(t), (t.index = this.index));
  }
  deserialize(t) {
    (super.deserialize(t), (this.index = t.index));
  }
}
class gc extends Zi {
  static get type() {
    return 'NodeMaterial';
  }
  get type() {
    return this.constructor.type;
  }
  set type(t) {}
  constructor() {
    (super(),
      (this.isNodeMaterial = !0),
      (this.fog = !0),
      (this.lights = !1),
      (this.hardwareClipping = !1),
      (this.lightsNode = null),
      (this.envNode = null),
      (this.aoNode = null),
      (this.colorNode = null),
      (this.normalNode = null),
      (this.opacityNode = null),
      (this.backdropNode = null),
      (this.backdropAlphaNode = null),
      (this.alphaTestNode = null),
      (this.maskNode = null),
      (this.positionNode = null),
      (this.geometryNode = null),
      (this.depthNode = null),
      (this.receivedShadowPositionNode = null),
      (this.castShadowPositionNode = null),
      (this.receivedShadowNode = null),
      (this.castShadowNode = null),
      (this.outputNode = null),
      (this.mrtNode = null),
      (this.fragmentNode = null),
      (this.vertexNode = null),
      Object.defineProperty(this, 'shadowPositionNode', {
        get: () => this.receivedShadowPositionNode,
        set: (t) => {
          (console.warn('THREE.NodeMaterial: ".shadowPositionNode" was renamed to ".receivedShadowPositionNode".'),
            (this.receivedShadowPositionNode = t));
        },
      }));
  }
  customProgramCacheKey() {
    return this.type + qr(this);
  }
  build(t) {
    this.setup(t);
  }
  setupObserver(t) {
    return new jr(t);
  }
  setup(t) {
    ((t.context.setupNormal = () => this.setupNormal(t)),
      (t.context.setupPositionView = () => this.setupPositionView(t)),
      (t.context.setupModelViewProjection = () => this.setupModelViewProjection(t)));
    const e = t.renderer,
      n = e.getRenderTarget();
    t.addStack();
    const i = this.setupVertex(t),
      r = this.vertexNode || i;
    let s;
    ((t.stack.outputNode = r),
      this.setupHardwareClipping(t),
      null !== this.geometryNode && (t.stack.outputNode = t.stack.outputNode.bypass(this.geometryNode)),
      t.addFlow('vertex', t.removeStack()),
      t.addStack());
    const a = this.setupClipping(t);
    if (
      ((!0 !== this.depthWrite && !0 !== this.depthTest) ||
        (null !== n ? !0 === n.depthBuffer && this.setupDepth(t) : !0 === e.depth && this.setupDepth(t)),
      null === this.fragmentNode)
    ) {
      (this.setupDiffuseColor(t), this.setupVariants(t));
      const i = this.setupLighting(t);
      null !== a && t.stack.add(a);
      const r = ca(i, wa.a).max(0);
      ((s = this.setupOutput(t, r)), Ma.assign(s));
      const o = null !== this.outputNode;
      if ((o && (s = this.outputNode), null !== n)) {
        const t = e.getMRT(),
          n = this.mrtNode;
        null !== t ? (o && Ma.assign(s), (s = t), null !== n && (s = t.merge(n))) : null !== n && (s = n);
      }
    } else {
      let e = this.fragmentNode;
      (!0 !== e.isOutputStructNode && (e = ca(e)), (s = this.setupOutput(t, e)));
    }
    ((t.stack.outputNode = s), t.addFlow('fragment', t.removeStack()), (t.observer = this.setupObserver(t)));
  }
  setupClipping(t) {
    if (null === t.clippingContext) return null;
    const { unionPlanes: e, intersectionPlanes: n } = t.clippingContext;
    let i = null;
    if (e.length > 0 || n.length > 0) {
      const e = t.renderer.samples;
      this.alphaToCoverage && e > 1 ? (i = Ws(new cc(cc.ALPHA_TO_COVERAGE))) : t.stack.add(Ws(new cc()));
    }
    return i;
  }
  setupHardwareClipping(t) {
    if (((this.hardwareClipping = !1), null === t.clippingContext)) return;
    const e = t.clippingContext.unionPlanes.length;
    e > 0 &&
      e <= 8 &&
      t.isAvailable('clipDistance') &&
      (t.stack.add(Ws(new cc(cc.HARDWARE))), (this.hardwareClipping = !0));
  }
  setupDepth(t) {
    const { renderer: e, camera: n } = t;
    let i = this.depthNode;
    if (null === i) {
      const t = e.getMRT();
      t && t.has('depth')
        ? (i = t.get('depth'))
        : !0 === e.logarithmicDepthBuffer &&
          (i = n.isPerspectiveCamera
            ? ((t, e, n) => {
                e = e.max(1e-6).toVar();
                const i = xo(t.negate().div(e)),
                  r = xo(n.div(e));
                return i.div(r);
              })(_u.z, lu, uu)
            : ac(_u.z, lu, uu));
    }
    null !== i && hc.assign(i).toStack();
  }
  setupPositionView() {
    return yu.mul(bu).xyz;
  }
  setupModelViewProjection() {
    return hu.mul(_u);
  }
  setupVertex(t) {
    return (t.addStack(), this.setupPosition(t), (t.context.vertex = t.removeStack()), Mh);
  }
  setupPosition(t) {
    const { object: e, geometry: n } = t;
    var i;
    if (
      ((n.morphAttributes.position || n.morphAttributes.normal || n.morphAttributes.color) && Vh(e).toStack(),
      !0 === e.isSkinnedMesh && ((i = e), Ws(new Oh(i))).toStack(),
      this.displacementMap)
    ) {
      const t = Zu('displacementMap', 'texture'),
        e = Zu('displacementScale', 'float'),
        n = Zu('displacementBias', 'float');
      bu.addAssign(Au.normalize().mul(t.x.mul(e).add(n)));
    }
    return (
      e.isBatchedMesh && zh(e).toStack(),
      e.isInstancedMesh && e.instanceMatrix && !0 === e.instanceMatrix.isInstancedBufferAttribute && Ph(e).toStack(),
      null !== this.positionNode && bu.assign(((t, e) => t.context({ namespace: e }))(this.positionNode, 'POSITION')),
      bu
    );
  }
  setupDiffuseColor({ object: t, geometry: e }) {
    null !== this.maskNode && na(this.maskNode).not().discard();
    let n = this.colorNode ? ca(this.colorNode) : ch;
    if (
      (!0 === this.vertexColors && e.hasAttribute('color') && (n = n.mul(((t = 0) => Ws(new mc(t)))())),
      t.instanceColor)
    ) {
      n = ba('vec3', 'vInstanceColor').mul(n);
    }
    if (t.isBatchedMesh && t._colorsTexture) {
      n = ba('vec3', 'vBatchColor').mul(n);
    }
    wa.assign(n);
    const i = this.opacityNode ? Ks(this.opacityNode) : ph;
    wa.a.assign(wa.a.mul(i));
    let r = null;
    ((null !== this.alphaTestNode || this.alphaTest > 0) &&
      ((r = null !== this.alphaTestNode ? Ks(this.alphaTestNode) : hh), wa.a.lessThanEqual(r).discard()),
      !0 === this.alphaHash && wa.a.lessThan(fc(bu)).discard());
    !1 === this.transparent && 1 === this.blending && !1 === this.alphaToCoverage
      ? wa.a.assign(1)
      : null === r && wa.a.lessThanEqual(0).discard();
  }
  setupVariants() {}
  setupOutgoingLight() {
    return !0 === this.lights ? oa(0) : wa.rgb;
  }
  setupNormal() {
    return this.normalNode ? oa(this.normalNode) : fh;
  }
  setupEnvironment() {
    let t = null;
    return (
      this.envNode
        ? (t = this.envNode)
        : this.envMap && (t = this.envMap.isCubeTexture ? Zu('envMap', 'cubeTexture') : Zu('envMap', 'texture')),
      t
    );
  }
  setupLightMap(t) {
    let e = null;
    return (t.material.lightMap && (e = new Gh(bh)), e);
  }
  setupLights(t) {
    const e = [],
      n = this.setupEnvironment(t);
    n && n.isLightingNode && e.push(n);
    const i = this.setupLightMap(t);
    if ((i && i.isLightingNode && e.push(i), null !== this.aoNode || t.material.aoMap)) {
      const t = null !== this.aoNode ? this.aoNode : wh;
      e.push(new Wh(t));
    }
    let r = this.lightsNode || t.lightsNode;
    return (e.length > 0 && (r = t.renderer.lighting.createNode([...r.getLights(), ...e])), r);
  }
  setupLightingModel() {}
  setupLighting(t) {
    const { material: e } = t,
      { backdropNode: n, backdropAlphaNode: i, emissiveNode: r } = this,
      s = !0 === this.lights || null !== this.lightsNode ? this.setupLights(t) : null;
    let a = this.setupOutgoingLight(t);
    if (s && s.getScope().hasLights) {
      const e = this.setupLightingModel(t) || null;
      a = qh(s, e, n, i);
    } else null !== n && (a = oa(null !== i ? rl(a, n, i) : n));
    return (
      ((r && !0 === r.isNode) || (e.emissive && !0 === e.emissive.isColor)) &&
        (_a.assign(oa(r || dh)), (a = a.add(_a))),
      a
    );
  }
  setupFog(t, e) {
    const n = t.fogNode;
    return (n && (Ma.assign(e), (e = ca(n))), e);
  }
  setupOutput(t, e) {
    return (!0 === this.fog && (e = this.setupFog(t, e)), e);
  }
  setDefaultValues(t) {
    for (const e in t) {
      const n = t[e];
      void 0 === this[e] && ((this[e] = n), n && n.clone && (this[e] = n.clone()));
    }
    const e = Object.getOwnPropertyDescriptors(t.constructor.prototype);
    for (const t in e)
      void 0 === Object.getOwnPropertyDescriptor(this.constructor.prototype, t) &&
        void 0 !== e[t].get &&
        Object.defineProperty(this.constructor.prototype, t, e[t]);
  }
  toJSON(t) {
    const e = void 0 === t || 'string' == typeof t;
    e && (t = { textures: {}, images: {}, nodes: {} });
    const n = Zi.prototype.toJSON.call(this, t),
      i = Gr(this);
    n.inputNodes = {};
    for (const { property: e, childNode: r } of i) n.inputNodes[e] = r.toJSON(t).uuid;
    function r(t) {
      const e = [];
      for (const n in t) {
        const i = t[n];
        (delete i.metadata, e.push(i));
      }
      return e;
    }
    if (e) {
      const e = r(t.textures),
        i = r(t.images),
        s = r(t.nodes);
      (e.length > 0 && (n.textures = e), i.length > 0 && (n.images = i), s.length > 0 && (n.nodes = s));
    }
    return n;
  }
  copy(t) {
    return (
      (this.lightsNode = t.lightsNode),
      (this.envNode = t.envNode),
      (this.colorNode = t.colorNode),
      (this.normalNode = t.normalNode),
      (this.opacityNode = t.opacityNode),
      (this.backdropNode = t.backdropNode),
      (this.backdropAlphaNode = t.backdropAlphaNode),
      (this.alphaTestNode = t.alphaTestNode),
      (this.maskNode = t.maskNode),
      (this.positionNode = t.positionNode),
      (this.geometryNode = t.geometryNode),
      (this.depthNode = t.depthNode),
      (this.receivedShadowPositionNode = t.receivedShadowPositionNode),
      (this.castShadowPositionNode = t.castShadowPositionNode),
      (this.receivedShadowNode = t.receivedShadowNode),
      (this.castShadowNode = t.castShadowNode),
      (this.outputNode = t.outputNode),
      (this.mrtNode = t.mrtNode),
      (this.fragmentNode = t.fragmentNode),
      (this.vertexNode = t.vertexNode),
      super.copy(t)
    );
  }
}
let yc = null;
class vc extends ec {
  static get type() {
    return 'ViewportSharedTextureNode';
  }
  constructor(t = $h, e = null) {
    (null === yc && (yc = new Or()), super(t, e, yc));
  }
  updateReference() {
    return this;
  }
}
const xc = Gs(vc).setParameterLength(0, 2),
  bc = new Lr();
class wc extends gc {
  static get type() {
    return 'Line2NodeMaterial';
  }
  constructor(t = {}) {
    (super(),
      (this.isLine2NodeMaterial = !0),
      this.setDefaultValues(bc),
      (this.useColor = t.vertexColors),
      (this.dashOffset = 0),
      (this.lineWidth = 1),
      (this.lineColorNode = null),
      (this.offsetNode = null),
      (this.dashScaleNode = null),
      (this.dashSizeNode = null),
      (this.gapSizeNode = null),
      (this.blending = 0),
      (this._useDash = t.dashed),
      (this._useAlphaToCoverage = !0),
      (this._useWorldUnits = !1),
      this.setValues(t));
  }
  setup(t) {
    const { renderer: e } = t,
      n = this._useAlphaToCoverage,
      i = this.useColor,
      r = this._useDash,
      s = this._useWorldUnits,
      a = Zs(({ start: t, end: e }) => {
        const n = hu.element(2).element(2),
          i = hu.element(3).element(2).mul(-0.5).div(n).sub(t.z).div(e.z.sub(t.z));
        return ca(rl(t.xyz, e.xyz, i), e.w);
      }).setLayout({
        name: 'trimSegment',
        type: 'vec4',
        inputs: [
          { name: 'start', type: 'vec4' },
          { name: 'end', type: 'vec4' },
        ],
      });
    this.vertexNode = Zs(() => {
      const t = Hl('instanceStart'),
        e = Hl('instanceEnd'),
        n = ca(yu.mul(ca(t, 1))).toVar('start'),
        i = ca(yu.mul(ca(e, 1))).toVar('end');
      if (r) {
        const t = this.dashScaleNode ? Ks(this.dashScaleNode) : mh,
          e = this.offsetNode ? Ks(this.offsetNode) : xh,
          n = Hl('instanceDistanceStart'),
          i = Hl('instanceDistanceEnd');
        let r = xu.y.lessThan(0.5).select(t.mul(n), t.mul(i));
        ((r = r.add(e)), ba('float', 'lineDistance').assign(r));
      }
      s && (ba('vec3', 'worldStart').assign(n.xyz), ba('vec3', 'worldEnd').assign(i.xyz));
      const o = Kh.z.div(Kh.w),
        l = hu.element(2).element(3).equal(-1);
      $s(l, () => {
        $s(n.z.lessThan(0).and(i.z.greaterThan(0)), () => {
          i.assign(a({ start: n, end: i }));
        }).ElseIf(i.z.lessThan(0).and(n.z.greaterThanEqual(0)), () => {
          n.assign(a({ start: i, end: n }));
        });
      });
      const u = hu.mul(n),
        h = hu.mul(i),
        c = u.xyz.div(u.w),
        d = h.xyz.div(h.w),
        p = d.xy.sub(c.xy).toVar();
      (p.x.assign(p.x.mul(o)), p.assign(p.normalize()));
      const f = ca().toVar();
      if (s) {
        const t = i.xyz.sub(n.xyz).normalize(),
          e = rl(n.xyz, i.xyz, 0.5).normalize(),
          s = t.cross(e).normalize(),
          a = t.cross(s),
          o = ba('vec4', 'worldPos');
        o.assign(xu.y.lessThan(0.5).select(n, i));
        const l = vh.mul(0.5);
        (o.addAssign(ca(xu.x.lessThan(0).select(s.mul(l), s.mul(l).negate()), 0)),
          r ||
            (o.addAssign(ca(xu.y.lessThan(0.5).select(t.mul(l).negate(), t.mul(l)), 0)),
            o.addAssign(ca(a.mul(l), 0)),
            $s(xu.y.greaterThan(1).or(xu.y.lessThan(0)), () => {
              o.subAssign(ca(a.mul(2).mul(l), 0));
            })),
          f.assign(hu.mul(o)));
        const u = oa().toVar();
        (u.assign(xu.y.lessThan(0.5).select(c, d)), f.z.assign(u.z.mul(f.w)));
      } else {
        const t = ia(p.y, p.x.negate()).toVar('offset');
        (p.x.assign(p.x.div(o)),
          t.x.assign(t.x.div(o)),
          t.assign(xu.x.lessThan(0).select(t.negate(), t)),
          $s(xu.y.lessThan(0), () => {
            t.assign(t.sub(p));
          }).ElseIf(xu.y.greaterThan(1), () => {
            t.assign(t.add(p));
          }),
          t.assign(t.mul(vh)),
          t.assign(t.div(Kh.w)),
          f.assign(xu.y.lessThan(0.5).select(u, h)),
          t.assign(t.mul(f.w)),
          f.assign(f.add(ca(t, 0, 0))));
      }
      return f;
    })();
    const o = Zs(({ p1: t, p2: e, p3: n, p4: i }) => {
      const r = t.sub(n),
        s = i.sub(n),
        a = e.sub(t),
        o = r.dot(s),
        l = s.dot(a),
        u = r.dot(a),
        h = s.dot(s),
        c = a.dot(a).mul(h).sub(l.mul(l)),
        d = o.mul(l).sub(u.mul(h)).div(c).clamp(),
        p = o.add(l.mul(d)).div(h).clamp();
      return ia(d, p);
    });
    if (
      ((this.colorNode = Zs(() => {
        const t = ql();
        if (r) {
          const e = this.dashSizeNode ? Ks(this.dashSizeNode) : gh,
            n = this.gapSizeNode ? Ks(this.gapSizeNode) : yh;
          (Sa.assign(e), Ta.assign(n));
          const i = ba('float', 'lineDistance');
          (t.y.lessThan(-1).or(t.y.greaterThan(1)).discard(), i.mod(Sa.add(Ta)).greaterThan(Sa).discard());
        }
        const a = Ks(1).toVar('alpha');
        if (s) {
          const t = ba('vec3', 'worldStart'),
            i = ba('vec3', 'worldEnd'),
            s = ba('vec4', 'worldPos').xyz.normalize().mul(1e5),
            l = i.sub(t),
            u = o({ p1: t, p2: i, p3: oa(0, 0, 0), p4: s }),
            h = t.add(l.mul(u.x)),
            c = s.mul(u.y),
            d = h.sub(c).length().div(vh);
          if (!r)
            if (n && e.samples > 1) {
              const t = d.fwidth();
              a.assign(ol(t.negate().add(0.5), t.add(0.5), d).oneMinus());
            } else d.greaterThan(0.5).discard();
        } else if (n && e.samples > 1) {
          const e = t.x,
            n = t.y.greaterThan(0).select(t.y.sub(1), t.y.add(1)),
            i = e.mul(e).add(n.mul(n)),
            r = Ks(i.fwidth()).toVar('dlen');
          $s(t.y.abs().greaterThan(1), () => {
            a.assign(ol(r.oneMinus(), r.add(1), i).oneMinus());
          });
        } else
          $s(t.y.abs().greaterThan(1), () => {
            const e = t.x,
              n = t.y.greaterThan(0).select(t.y.sub(1), t.y.add(1));
            e.mul(e).add(n.mul(n)).greaterThan(1).discard();
          });
        let l;
        if (this.lineColorNode) l = this.lineColorNode;
        else if (i) {
          const t = Hl('instanceColorStart'),
            e = Hl('instanceColorEnd');
          l = xu.y.lessThan(0.5).select(t, e).mul(ch);
        } else l = ch;
        return ca(l, a);
      })()),
      this.transparent)
    ) {
      const t = this.opacityNode ? Ks(this.opacityNode) : ph;
      this.outputNode = ca(this.colorNode.rgb.mul(t).add(xc().rgb.mul(t.oneMinus())), this.colorNode.a);
    }
    super.setup(t);
  }
  get worldUnits() {
    return this._useWorldUnits;
  }
  set worldUnits(t) {
    this._useWorldUnits !== t && ((this._useWorldUnits = t), (this.needsUpdate = !0));
  }
  get dashed() {
    return this._useDash;
  }
  set dashed(t) {
    this._useDash !== t && ((this._useDash = t), (this.needsUpdate = !0));
  }
  get alphaToCoverage() {
    return this._useAlphaToCoverage;
  }
  set alphaToCoverage(t) {
    this._useAlphaToCoverage !== t && ((this._useAlphaToCoverage = t), (this.needsUpdate = !0));
  }
}
(oa(0.04), Ks(1));
const _c = Zs(([t, e]) => {
    const n = t.toVar();
    n.assign(Ua(2, n).sub(1));
    const i = oa(n, 1).toVar();
    return (
      $s(e.equal(0), () => {
        i.assign(i.zyx);
      })
        .ElseIf(e.equal(1), () => {
          (i.assign(i.xzy), i.xz.mulAssign(-1));
        })
        .ElseIf(e.equal(2), () => {
          i.x.mulAssign(-1);
        })
        .ElseIf(e.equal(3), () => {
          (i.assign(i.zyx), i.xz.mulAssign(-1));
        })
        .ElseIf(e.equal(4), () => {
          (i.assign(i.xzy), i.xy.mulAssign(-1));
        })
        .ElseIf(e.equal(5), () => {
          i.z.mulAssign(-1);
        }),
      i
    );
  }).setLayout({
    name: 'getDirection',
    type: 'vec3',
    inputs: [
      { name: 'uv', type: 'vec2' },
      { name: 'face', type: 'float' },
    ],
  }),
  Mc = _c(ql(), Hl('faceIndex')).normalize();
(Mc.x,
  Mc.y,
  Mc.z,
  xa('vec3'),
  xa('vec3'),
  xa('vec3'),
  new (class {
    constructor(t = new en(1, 0, 0), e = 0) {
      ((this.isPlane = !0), (this.normal = t), (this.constant = e));
    }
    set(t, e) {
      return (this.normal.copy(t), (this.constant = e), this);
    }
    setComponents(t, e, n, i) {
      return (this.normal.set(t, e, n), (this.constant = i), this);
    }
    setFromNormalAndCoplanarPoint(t, e) {
      return (this.normal.copy(t), (this.constant = -e.dot(this.normal)), this);
    }
    setFromCoplanarPoints(t, e, n) {
      const i = Pr.subVectors(n, e).cross(Ir.subVectors(t, e)).normalize();
      return (this.setFromNormalAndCoplanarPoint(i, t), this);
    }
    copy(t) {
      return (this.normal.copy(t.normal), (this.constant = t.constant), this);
    }
    normalize() {
      const t = 1 / this.normal.length();
      return (this.normal.multiplyScalar(t), (this.constant *= t), this);
    }
    negate() {
      return ((this.constant *= -1), this.normal.negate(), this);
    }
    distanceToPoint(t) {
      return this.normal.dot(t) + this.constant;
    }
    distanceToSphere(t) {
      return this.distanceToPoint(t.center) - t.radius;
    }
    projectPoint(t, e) {
      return e.copy(t).addScaledVector(this.normal, -this.distanceToPoint(t));
    }
    intersectLine(t, e) {
      const n = t.delta(Pr),
        i = this.normal.dot(n);
      if (0 === i) return 0 === this.distanceToPoint(t.start) ? e.copy(t.start) : null;
      const r = -(t.start.dot(this.normal) + this.constant) / i;
      return r < 0 || r > 1 ? null : e.copy(t.start).addScaledVector(n, r);
    }
    intersectsLine(t) {
      const e = this.distanceToPoint(t.start),
        n = this.distanceToPoint(t.end);
      return (e < 0 && n > 0) || (n < 0 && e > 0);
    }
    intersectsBox(t) {
      return t.intersectsPlane(this);
    }
    intersectsSphere(t) {
      return t.intersectsPlane(this);
    }
    coplanarPoint(t) {
      return t.copy(this.normal).multiplyScalar(-this.constant);
    }
    applyMatrix4(t, e) {
      const n = e || zr.getNormalMatrix(t),
        i = this.coplanarPoint(Pr).applyMatrix4(t),
        r = this.normal.applyMatrix3(n).normalize();
      return ((this.constant = -i.dot(r)), this);
    }
    translate(t) {
      return ((this.constant -= t.dot(this.normal)), this);
    }
    equals(t) {
      return t.normal.equals(this.normal) && t.constant === this.constant;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  })(),
  new en(),
  new en(),
  new en(),
  new ti(),
  new en(0, 0, -1),
  new Sn(),
  new en(),
  new en(),
  new Sn(),
  new Ke());
const Sc = new Tn();
($h.flipX(), (Sc.depthTexture = new kr(1, 1)));
const Tc = new hi(),
  Nc = new ti();
class Ac extends rs {
  static get type() {
    return 'SceneNode';
  }
  constructor(t = Ac.BACKGROUND_BLURRINESS, e = null) {
    (super(), (this.scope = t), (this.scene = e));
  }
  setup(t) {
    const e = this.scope,
      n = null !== this.scene ? this.scene : t.scene;
    let i;
    return (
      e === Ac.BACKGROUND_BLURRINESS
        ? (i = Gu('backgroundBlurriness', 'float', n))
        : e === Ac.BACKGROUND_INTENSITY
          ? (i = Gu('backgroundIntensity', 'float', n))
          : e === Ac.BACKGROUND_ROTATION
            ? (i = za('mat4')
                .label('backgroundRotation')
                .setGroup(Ca)
                .onRenderUpdate(() => {
                  const t = n.background;
                  return (
                    null !== t && t.isTexture && 300 !== t.mapping
                      ? (Tc.copy(n.backgroundRotation),
                        (Tc.x *= -1),
                        (Tc.y *= -1),
                        (Tc.z *= -1),
                        Nc.makeRotationFromEuler(Tc))
                      : Nc.identity(),
                    Nc
                  );
                }))
            : console.error('THREE.SceneNode: Unknown scope:', e),
      i
    );
  }
}
((Ac.BACKGROUND_BLURRINESS = 'backgroundBlurriness'),
  (Ac.BACKGROUND_INTENSITY = 'backgroundIntensity'),
  (Ac.BACKGROUND_ROTATION = 'backgroundRotation'),
  Ac.BACKGROUND_BLURRINESS,
  Ac.BACKGROUND_INTENSITY,
  Ac.BACKGROUND_ROTATION,
  Zs(({ texture: t, uv: e }) => {
    const n = 1e-4,
      i = oa().toVar();
    return (
      $s(e.x.lessThan(n), () => {
        i.assign(oa(1, 0, 0));
      })
        .ElseIf(e.y.lessThan(n), () => {
          i.assign(oa(0, 1, 0));
        })
        .ElseIf(e.z.lessThan(n), () => {
          i.assign(oa(0, 0, 1));
        })
        .ElseIf(e.x.greaterThan(0.9999), () => {
          i.assign(oa(-1, 0, 0));
        })
        .ElseIf(e.y.greaterThan(0.9999), () => {
          i.assign(oa(0, -1, 0));
        })
        .ElseIf(e.z.greaterThan(0.9999), () => {
          i.assign(oa(0, 0, -1));
        })
        .Else(() => {
          const n = 0.01,
            r = t.sample(e.add(oa(-0.01, 0, 0))).r.sub(t.sample(e.add(oa(n, 0, 0))).r),
            s = t.sample(e.add(oa(0, -0.01, 0))).r.sub(t.sample(e.add(oa(0, n, 0))).r),
            a = t.sample(e.add(oa(0, 0, -0.01))).r.sub(t.sample(e.add(oa(0, 0, n))).r);
          i.assign(oa(r, s, a));
        }),
      i.normalize()
    );
  }));
const Ec = new Ke();
class Cc extends Ql {
  static get type() {
    return 'PassTextureNode';
  }
  constructor(t, e) {
    (super(e), (this.passNode = t), this.setUpdateMatrix(!1));
  }
  setup(t) {
    return (t.object.isQuadMesh && this.passNode.build(t), super.setup(t));
  }
  clone() {
    return new this.constructor(this.passNode, this.value);
  }
}
class Pc extends Cc {
  static get type() {
    return 'PassMultipleTextureNode';
  }
  constructor(t, e, n = !1) {
    (super(t, null), (this.textureName = e), (this.previousTexture = n));
  }
  updateTexture() {
    this.value = this.previousTexture
      ? this.passNode.getPreviousTexture(this.textureName)
      : this.passNode.getTexture(this.textureName);
  }
  setup(t) {
    return (this.updateTexture(), super.setup(t));
  }
  clone() {
    return new this.constructor(this.passNode, this.textureName, this.previousTexture);
  }
}
class Ic extends os {
  static get type() {
    return 'PassNode';
  }
  constructor(t, e, n, i = {}) {
    (super('vec4'),
      (this.scope = t),
      (this.scene = e),
      (this.camera = n),
      (this.options = i),
      (this._pixelRatio = 1),
      (this._width = 1),
      (this._height = 1));
    const r = new kr();
    ((r.isRenderTargetTexture = !0), (r.name = 'depth'));
    const s = new Tn(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: 1016, ...i });
    ((s.texture.name = 'output'),
      (s.depthTexture = r),
      (this.renderTarget = s),
      (this._textures = { output: s.texture, depth: r }),
      (this._textureNodes = {}),
      (this._linearDepthNodes = {}),
      (this._viewZNodes = {}),
      (this._previousTextures = {}),
      (this._previousTextureNodes = {}),
      (this._cameraNear = za(0)),
      (this._cameraFar = za(0)),
      (this._mrt = null),
      (this._layers = null),
      (this._resolution = 1),
      (this.isPassNode = !0),
      (this.updateBeforeType = Jr),
      (this.global = !0));
  }
  setResolution(t) {
    return ((this._resolution = t), this);
  }
  getResolution() {
    return this._resolution;
  }
  setLayers(t) {
    return ((this._layers = t), this);
  }
  getLayers() {
    return this._layers;
  }
  setMRT(t) {
    return ((this._mrt = t), this);
  }
  getMRT() {
    return this._mrt;
  }
  getTexture(t) {
    let e = this._textures[t];
    if (void 0 === e) {
      ((e = this.renderTarget.texture.clone()),
        (e.name = t),
        (this._textures[t] = e),
        this.renderTarget.textures.push(e));
    }
    return e;
  }
  getPreviousTexture(t) {
    let e = this._previousTextures[t];
    return (void 0 === e && ((e = this.getTexture(t).clone()), (this._previousTextures[t] = e)), e);
  }
  toggleTexture(t) {
    const e = this._previousTextures[t];
    if (void 0 !== e) {
      const n = this._textures[t],
        i = this.renderTarget.textures.indexOf(n);
      ((this.renderTarget.textures[i] = e),
        (this._textures[t] = e),
        (this._previousTextures[t] = n),
        this._textureNodes[t].updateTexture(),
        this._previousTextureNodes[t].updateTexture());
    }
  }
  getTextureNode(t = 'output') {
    let e = this._textureNodes[t];
    return (void 0 === e && ((e = Ws(new Pc(this, t))), e.updateTexture(), (this._textureNodes[t] = e)), e);
  }
  getPreviousTextureNode(t = 'output') {
    let e = this._previousTextureNodes[t];
    return (
      void 0 === e &&
        (void 0 === this._textureNodes[t] && this.getTextureNode(t),
        (e = Ws(new Pc(this, t, !0))),
        e.updateTexture(),
        (this._previousTextureNodes[t] = e)),
      e
    );
  }
  getViewZNode(t = 'depth') {
    let e = this._viewZNodes[t];
    if (void 0 === e) {
      const n = this._cameraNear,
        i = this._cameraFar;
      this._viewZNodes[t] = e = lc(this.getTextureNode(t), n, i);
    }
    return e;
  }
  getLinearDepthNode(t = 'depth') {
    let e = this._linearDepthNodes[t];
    if (void 0 === e) {
      const n = this._cameraNear,
        i = this._cameraFar,
        r = this.getViewZNode(t);
      this._linearDepthNodes[t] = e = ac(r, n, i);
    }
    return e;
  }
  setup({ renderer: t }) {
    return (
      (this.renderTarget.samples = void 0 === this.options.samples ? t.samples : this.options.samples),
      !0 === t.backend.isWebGLBackend && (this.renderTarget.samples = 0),
      (this.renderTarget.texture.type = t.getColorBufferType()),
      this.scope === Ic.COLOR ? this.getTextureNode() : this.getLinearDepthNode()
    );
  }
  updateBefore(t) {
    const { renderer: e } = t,
      { scene: n } = this;
    let i, r;
    const s = e.getOutputRenderTarget();
    (s && !0 === s.isXRRenderTarget
      ? ((r = 1), (i = e.xr.getCamera()), e.xr.updateCamera(i), Ec.set(s.width, s.height))
      : ((i = this.camera), (r = e.getPixelRatio()), e.getSize(Ec)),
      (this._pixelRatio = r),
      this.setSize(Ec.width, Ec.height));
    const a = e.getRenderTarget(),
      o = e.getMRT(),
      l = i.layers.mask;
    ((this._cameraNear.value = i.near),
      (this._cameraFar.value = i.far),
      null !== this._layers && (i.layers.mask = this._layers.mask));
    for (const t in this._previousTextures) this.toggleTexture(t);
    (e.setRenderTarget(this.renderTarget),
      e.setMRT(this._mrt),
      e.render(n, i),
      e.setRenderTarget(a),
      e.setMRT(o),
      (i.layers.mask = l));
  }
  setSize(t, e) {
    ((this._width = t), (this._height = e));
    const n = this._width * this._pixelRatio * this._resolution,
      i = this._height * this._pixelRatio * this._resolution;
    this.renderTarget.setSize(n, i);
  }
  setPixelRatio(t) {
    ((this._pixelRatio = t), this.setSize(this._width, this._height));
  }
  dispose() {
    this.renderTarget.dispose();
  }
}
((Ic.COLOR = 'color'),
  (Ic.DEPTH = 'depth'),
  oa(1.6605, -0.1246, -0.0182),
  oa(-0.5876, 1.1329, -0.1006),
  oa(-0.0728, -0.0083, 1.1187),
  oa(0.6274, 0.0691, 0.0164),
  oa(0.3293, 0.9195, 0.088),
  oa(0.0433, 0.0113, 0.8956));
class zc extends rs {
  static get type() {
    return 'CodeNode';
  }
  constructor(t = '', e = [], n = '') {
    (super('code'),
      (this.isCodeNode = !0),
      (this.global = !0),
      (this.code = t),
      (this.includes = e),
      (this.language = n));
  }
  setIncludes(t) {
    return ((this.includes = t), this);
  }
  getIncludes() {
    return this.includes;
  }
  generate(t) {
    const e = this.getIncludes(t);
    for (const n of e) n.build(t);
    const n = t.getCodeFromNode(this, this.getNodeType(t));
    return ((n.code = this.code), n.code);
  }
  serialize(t) {
    (super.serialize(t), (t.code = this.code), (t.language = this.language));
  }
  deserialize(t) {
    (super.deserialize(t), (this.code = t.code), (this.language = t.language));
  }
}
function Rc(t) {
  let e;
  const n = t.context.getViewZ;
  return (void 0 !== n && (e = n(this)), (e || _u.z).negate());
}
(Zs(([t, e], n) => {
  const i = Rc(n);
  return ol(t, e, i);
}),
  Zs(([t], e) => {
    const n = Rc(e);
    return t.mul(t, n, n).negate().exp().oneMinus();
  }),
  Zs(([t, e]) => ca(e.toFloat().mix(Ma.rgb, t.toVec3()), Ma.a)));
Gs(
  class extends rs {
    constructor(t) {
      (super(), (this.scope = t));
    }
    generate(t) {
      const { scope: e } = this,
        { renderer: n } = t;
      !0 === n.backend.isWebGLBackend ? t.addFlowCode(`\t// ${e}Barrier \n`) : t.addLineFlowCode(`${e}Barrier()`, this);
    }
  }
);
class Oc extends rs {
  static get type() {
    return 'AtomicFunctionNode';
  }
  constructor(t, e, n) {
    (super('uint'), (this.method = t), (this.pointerNode = e), (this.valueNode = n), (this.parents = !0));
  }
  getInputType(t) {
    return this.pointerNode.getNodeType(t);
  }
  getNodeType(t) {
    return this.getInputType(t);
  }
  generate(t) {
    const e = t.getNodeProperties(this),
      n = e.parents,
      i = this.method,
      r = this.getNodeType(t),
      s = this.getInputType(t),
      a = this.pointerNode,
      o = this.valueNode,
      l = [];
    (l.push(`&${a.build(t, s)}`), null !== o && l.push(o.build(t, s)));
    const u = `${t.getMethod(i, r)}( ${l.join(', ')} )`;
    if (!(1 === n.length && !0 === n[0].isStackNode))
      return (void 0 === e.constNode && (e.constNode = Ul(u, r).toConst()), e.constNode.build(t));
    t.addLineFlowCode(u, this);
  }
}
((Oc.ATOMIC_LOAD = 'atomicLoad'),
  (Oc.ATOMIC_STORE = 'atomicStore'),
  (Oc.ATOMIC_ADD = 'atomicAdd'),
  (Oc.ATOMIC_SUB = 'atomicSub'),
  (Oc.ATOMIC_MAX = 'atomicMax'),
  (Oc.ATOMIC_MIN = 'atomicMin'),
  (Oc.ATOMIC_AND = 'atomicAnd'),
  (Oc.ATOMIC_OR = 'atomicOr'),
  (Oc.ATOMIC_XOR = 'atomicXor'),
  Gs(Oc),
  Zs(([t = ql()], { renderer: e, material: n }) => {
    const i = il(t.mul(2).sub(1));
    let r;
    if (n.alphaToCoverage && e.samples > 1) {
      const t = Ks(i.fwidth()).toVar();
      r = ol(t.oneMinus(), t.add(1), i).oneMinus();
    } else r = cl(i.greaterThan(1), 0, 1);
    return r;
  }));
const kc = 'undefined' != typeof self ? self.GPUShaderStage : { VERTEX: 1, FRAGMENT: 2, COMPUTE: 4 };
(kc && kc.VERTEX, kc && kc.FRAGMENT, kc && kc.COMPUTE);
const Lc = {
  tsl_xor: new zc('fn tsl_xor( a : bool, b : bool ) -> bool { return ( a || b ) && !( a && b ); }'),
  mod_float: new zc('fn tsl_mod_float( x : f32, y : f32 ) -> f32 { return x - y * floor( x / y ); }'),
  mod_vec2: new zc('fn tsl_mod_vec2( x : vec2f, y : vec2f ) -> vec2f { return x - y * floor( x / y ); }'),
  mod_vec3: new zc('fn tsl_mod_vec3( x : vec3f, y : vec3f ) -> vec3f { return x - y * floor( x / y ); }'),
  mod_vec4: new zc('fn tsl_mod_vec4( x : vec4f, y : vec4f ) -> vec4f { return x - y * floor( x / y ); }'),
  equals_bool: new zc('fn tsl_equals_bool( a : bool, b : bool ) -> bool { return a == b; }'),
  equals_bvec2: new zc(
    'fn tsl_equals_bvec2( a : vec2f, b : vec2f ) -> vec2<bool> { return vec2<bool>( a.x == b.x, a.y == b.y ); }'
  ),
  equals_bvec3: new zc(
    'fn tsl_equals_bvec3( a : vec3f, b : vec3f ) -> vec3<bool> { return vec3<bool>( a.x == b.x, a.y == b.y, a.z == b.z ); }'
  ),
  equals_bvec4: new zc(
    'fn tsl_equals_bvec4( a : vec4f, b : vec4f ) -> vec4<bool> { return vec4<bool>( a.x == b.x, a.y == b.y, a.z == b.z, a.w == b.w ); }'
  ),
  repeatWrapping_float: new zc('fn tsl_repeatWrapping_float( coord: f32 ) -> f32 { return fract( coord ); }'),
  mirrorWrapping_float: new zc(
    'fn tsl_mirrorWrapping_float( coord: f32 ) -> f32 { let mirrored = fract( coord * 0.5 ) * 2.0; return 1.0 - abs( 1.0 - mirrored ); }'
  ),
  clampWrapping_float: new zc('fn tsl_clampWrapping_float( coord: f32 ) -> f32 { return clamp( coord, 0.0, 1.0 ); }'),
  biquadraticTexture: new zc(
    '\nfn tsl_biquadraticTexture( map : texture_2d<f32>, coord : vec2f, iRes : vec2u, level : u32 ) -> vec4f {\n\n\tlet res = vec2f( iRes );\n\n\tlet uvScaled = coord * res;\n\tlet uvWrapping = ( ( uvScaled % res ) + res ) % res;\n\n\t// https://www.shadertoy.com/view/WtyXRy\n\n\tlet uv = uvWrapping - 0.5;\n\tlet iuv = floor( uv );\n\tlet f = fract( uv );\n\n\tlet rg1 = textureLoad( map, vec2u( iuv + vec2( 0.5, 0.5 ) ) % iRes, level );\n\tlet rg2 = textureLoad( map, vec2u( iuv + vec2( 1.5, 0.5 ) ) % iRes, level );\n\tlet rg3 = textureLoad( map, vec2u( iuv + vec2( 0.5, 1.5 ) ) % iRes, level );\n\tlet rg4 = textureLoad( map, vec2u( iuv + vec2( 1.5, 1.5 ) ) % iRes, level );\n\n\treturn mix( mix( rg1, rg2, f.x ), mix( rg3, rg4, f.x ), f.y );\n\n}\n'
  ),
};
'undefined' != typeof navigator &&
  /Windows/g.test(navigator.userAgent) &&
  ((Lc.pow_float = new zc(
    'fn tsl_pow_float( a : f32, b : f32 ) -> f32 { return select( -pow( -a, b ), pow( a, b ), a > 0.0 ); }'
  )),
  (Lc.pow_vec2 = new zc(
    'fn tsl_pow_vec2( a : vec2f, b : vec2f ) -> vec2f { return vec2f( tsl_pow_float( a.x, b.x ), tsl_pow_float( a.y, b.y ) ); }',
    [Lc.pow_float]
  )),
  (Lc.pow_vec3 = new zc(
    'fn tsl_pow_vec3( a : vec3f, b : vec3f ) -> vec3f { return vec3f( tsl_pow_float( a.x, b.x ), tsl_pow_float( a.y, b.y ), tsl_pow_float( a.z, b.z ) ); }',
    [Lc.pow_float]
  )),
  (Lc.pow_vec4 = new zc(
    'fn tsl_pow_vec4( a : vec4f, b : vec4f ) -> vec4f { return vec4f( tsl_pow_float( a.x, b.x ), tsl_pow_float( a.y, b.y ), tsl_pow_float( a.z, b.z ), tsl_pow_float( a.w, b.w ) ); }',
    [Lc.pow_float]
  )));
const Dc = new E(),
  Fc = new m();
class Bc extends k {
  constructor() {
    (super(), (this.isLineSegmentsGeometry = !0), (this.type = 'LineSegmentsGeometry'));
    (this.setIndex([0, 2, 1, 2, 3, 1, 2, 4, 3, 4, 5, 3, 4, 6, 5, 6, 7, 5]),
      this.setAttribute(
        'position',
        new z([-1, 2, 0, 1, 2, 0, -1, 1, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, -1, 0], 3)
      ),
      this.setAttribute('uv', new z([-1, 2, 1, 2, -1, 1, 1, 1, -1, -1, 1, -1, -1, -2, 1, -2], 2)));
  }
  applyMatrix4(t) {
    const e = this.attributes.instanceStart,
      n = this.attributes.instanceEnd;
    return (
      void 0 !== e && (e.applyMatrix4(t), n.applyMatrix4(t), (e.needsUpdate = !0)),
      null !== this.boundingBox && this.computeBoundingBox(),
      null !== this.boundingSphere && this.computeBoundingSphere(),
      this
    );
  }
  setPositions(t) {
    let e;
    t instanceof Float32Array ? (e = t) : Array.isArray(t) && (e = new Float32Array(t));
    const n = new L(e, 6, 1);
    return (
      this.setAttribute('instanceStart', new D(n, 3, 0)),
      this.setAttribute('instanceEnd', new D(n, 3, 3)),
      (this.instanceCount = this.attributes.instanceStart.count),
      this.computeBoundingBox(),
      this.computeBoundingSphere(),
      this
    );
  }
  setColors(t) {
    let e;
    t instanceof Float32Array ? (e = t) : Array.isArray(t) && (e = new Float32Array(t));
    const n = new L(e, 6, 1);
    return (
      this.setAttribute('instanceColorStart', new D(n, 3, 0)),
      this.setAttribute('instanceColorEnd', new D(n, 3, 3)),
      this
    );
  }
  fromWireframeGeometry(t) {
    return (this.setPositions(t.attributes.position.array), this);
  }
  fromEdgesGeometry(t) {
    return (this.setPositions(t.attributes.position.array), this);
  }
  fromMesh(t) {
    return (this.fromWireframeGeometry(new V(t.geometry)), this);
  }
  fromLineSegments(t) {
    const e = t.geometry;
    return (this.setPositions(e.attributes.position.array), this);
  }
  computeBoundingBox() {
    null === this.boundingBox && (this.boundingBox = new E());
    const t = this.attributes.instanceStart,
      e = this.attributes.instanceEnd;
    void 0 !== t &&
      void 0 !== e &&
      (this.boundingBox.setFromBufferAttribute(t), Dc.setFromBufferAttribute(e), this.boundingBox.union(Dc));
  }
  computeBoundingSphere() {
    (null === this.boundingSphere && (this.boundingSphere = new B()),
      null === this.boundingBox && this.computeBoundingBox());
    const t = this.attributes.instanceStart,
      e = this.attributes.instanceEnd;
    if (void 0 !== t && void 0 !== e) {
      const n = this.boundingSphere.center;
      this.boundingBox.getCenter(n);
      let i = 0;
      for (let r = 0, s = t.count; r < s; r++)
        (Fc.fromBufferAttribute(t, r),
          (i = Math.max(i, n.distanceToSquared(Fc))),
          Fc.fromBufferAttribute(e, r),
          (i = Math.max(i, n.distanceToSquared(Fc))));
      ((this.boundingSphere.radius = Math.sqrt(i)),
        isNaN(this.boundingSphere.radius) &&
          console.error(
            'THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.',
            this
          ));
    }
  }
  toJSON() {}
}
const Uc = new en(),
  Vc = new en(),
  jc = new Sn(),
  Wc = new Sn(),
  Hc = new Sn(),
  qc = new en(),
  Gc = new ti(),
  Xc = new (class {
    constructor(t = new en(), e = new en()) {
      ((this.start = t), (this.end = e));
    }
    set(t, e) {
      return (this.start.copy(t), this.end.copy(e), this);
    }
    copy(t) {
      return (this.start.copy(t.start), this.end.copy(t.end), this);
    }
    getCenter(t) {
      return t.addVectors(this.start, this.end).multiplyScalar(0.5);
    }
    delta(t) {
      return t.subVectors(this.end, this.start);
    }
    distanceSq() {
      return this.start.distanceToSquared(this.end);
    }
    distance() {
      return this.start.distanceTo(this.end);
    }
    at(t, e) {
      return this.delta(e).multiplyScalar(t).add(this.start);
    }
    closestPointToPointParameter(t, e) {
      (Br.subVectors(t, this.start), Ur.subVectors(this.end, this.start));
      const n = Ur.dot(Ur);
      let i = Ur.dot(Br) / n;
      return (e && (i = Xe(i, 0, 1)), i);
    }
    closestPointToPoint(t, e, n) {
      const i = this.closestPointToPointParameter(t, e);
      return this.delta(n).multiplyScalar(i).add(this.start);
    }
    applyMatrix4(t) {
      return (this.start.applyMatrix4(t), this.end.applyMatrix4(t), this);
    }
    equals(t) {
      return t.start.equals(this.start) && t.end.equals(this.end);
    }
    clone() {
      return new this.constructor().copy(this);
    }
  })(),
  Yc = new en(),
  Zc = new An(),
  $c = new qn(),
  Qc = new Sn(),
  Jc = new Sn();
let Kc, td;
function ed(t, e, n) {
  return (
    Qc.set(0, 0, -e, 1).applyMatrix4(t.projectionMatrix),
    Qc.multiplyScalar(1 / Qc.w),
    (Qc.x = td / n.width),
    (Qc.y = td / n.height),
    Qc.applyMatrix4(t.projectionMatrixInverse),
    Qc.multiplyScalar(1 / Qc.w),
    Math.abs(Math.max(Qc.x, Qc.y))
  );
}
class nd extends Mr {
  constructor(t = new Bc(), e = new wc({ color: 16777215 * Math.random() })) {
    (super(t, e), (this.isLineSegments2 = !0), (this.type = 'LineSegments2'), (this._resolution = new Ke()));
  }
  computeLineDistances() {
    const t = this.geometry,
      e = t.attributes.instanceStart,
      n = t.attributes.instanceEnd,
      i = new Float32Array(2 * e.count);
    for (let t = 0, r = 0, s = e.count; t < s; t++, r += 2)
      (Uc.fromBufferAttribute(e, t),
        Vc.fromBufferAttribute(n, t),
        (i[r] = 0 === r ? 0 : i[r - 1]),
        (i[r + 1] = i[r] + Uc.distanceTo(Vc)));
    const r = new Dr(i, 2, 1);
    return (
      t.setAttribute('instanceDistanceStart', new Er(r, 1, 0)),
      t.setAttribute('instanceDistanceEnd', new Er(r, 1, 1)),
      this
    );
  }
  onBeforeRender(t) {
    (t.getViewport(Jc), this._resolution.set(Jc.z, Jc.w));
  }
  raycast(t, e) {
    const n = this.material.worldUnits,
      i = t.camera;
    null !== i ||
      n ||
      console.error(
        'LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'
      );
    const r = (void 0 !== t.params.Line2 && t.params.Line2.threshold) || 0;
    Kc = t.ray;
    const s = this.matrixWorld,
      a = this.geometry,
      o = this.material;
    let l, u;
    if (
      ((td = o.linewidth + r),
      null === a.boundingSphere && a.computeBoundingSphere(),
      $c.copy(a.boundingSphere).applyMatrix4(s),
      n)
    )
      l = 0.5 * td;
    else {
      l = ed(i, Math.max(i.near, $c.distanceToPoint(Kc.origin)), this._resolution);
    }
    if ((($c.radius += l), !1 !== Kc.intersectsSphere($c))) {
      if ((null === a.boundingBox && a.computeBoundingBox(), Zc.copy(a.boundingBox).applyMatrix4(s), n)) u = 0.5 * td;
      else {
        u = ed(i, Math.max(i.near, Zc.distanceToPoint(Kc.origin)), this._resolution);
      }
      (Zc.expandByScalar(u),
        !1 !== Kc.intersectsBox(Zc) &&
          (n
            ? (function (t, e) {
                const n = t.matrixWorld,
                  i = t.geometry,
                  r = i.attributes.instanceStart,
                  s = i.attributes.instanceEnd;
                for (let a = 0, o = Math.min(i.instanceCount, r.count); a < o; a++) {
                  (Xc.start.fromBufferAttribute(r, a), Xc.end.fromBufferAttribute(s, a), Xc.applyMatrix4(n));
                  const i = new en(),
                    o = new en();
                  (Kc.distanceSqToSegment(Xc.start, Xc.end, o, i),
                    o.distanceTo(i) < 0.5 * td &&
                      e.push({
                        point: o,
                        pointOnLine: i,
                        distance: Kc.origin.distanceTo(o),
                        object: t,
                        face: null,
                        faceIndex: a,
                        uv: null,
                        uv1: null,
                      }));
                }
              })(this, e)
            : (function (t, e, n) {
                const i = e.projectionMatrix,
                  r = t.matrixWorld,
                  s = t._resolution,
                  a = t.geometry,
                  o = a.attributes.instanceStart,
                  l = a.attributes.instanceEnd,
                  u = Math.min(a.instanceCount, o.count),
                  h = -e.near;
                (Kc.at(1, Hc),
                  (Hc.w = 1),
                  Hc.applyMatrix4(e.matrixWorldInverse),
                  Hc.applyMatrix4(i),
                  Hc.multiplyScalar(1 / Hc.w),
                  (Hc.x *= s.x / 2),
                  (Hc.y *= s.y / 2),
                  (Hc.z = 0),
                  qc.copy(Hc),
                  Gc.multiplyMatrices(e.matrixWorldInverse, r));
                for (let e = 0, a = u; e < a; e++) {
                  if (
                    (jc.fromBufferAttribute(o, e),
                    Wc.fromBufferAttribute(l, e),
                    (jc.w = 1),
                    (Wc.w = 1),
                    jc.applyMatrix4(Gc),
                    Wc.applyMatrix4(Gc),
                    jc.z > h && Wc.z > h)
                  )
                    continue;
                  if (jc.z > h) {
                    const t = jc.z - Wc.z,
                      e = (jc.z - h) / t;
                    jc.lerp(Wc, e);
                  } else if (Wc.z > h) {
                    const t = Wc.z - jc.z,
                      e = (Wc.z - h) / t;
                    Wc.lerp(jc, e);
                  }
                  (jc.applyMatrix4(i),
                    Wc.applyMatrix4(i),
                    jc.multiplyScalar(1 / jc.w),
                    Wc.multiplyScalar(1 / Wc.w),
                    (jc.x *= s.x / 2),
                    (jc.y *= s.y / 2),
                    (Wc.x *= s.x / 2),
                    (Wc.y *= s.y / 2),
                    Xc.start.copy(jc),
                    (Xc.start.z = 0),
                    Xc.end.copy(Wc),
                    (Xc.end.z = 0));
                  const a = Xc.closestPointToPointParameter(qc, !0);
                  Xc.at(a, Yc);
                  const u = Je.lerp(jc.z, Wc.z, a),
                    c = u >= -1 && u <= 1,
                    d = qc.distanceTo(Yc) < 0.5 * td;
                  if (c && d) {
                    (Xc.start.fromBufferAttribute(o, e),
                      Xc.end.fromBufferAttribute(l, e),
                      Xc.start.applyMatrix4(r),
                      Xc.end.applyMatrix4(r));
                    const i = new en(),
                      s = new en();
                    (Kc.distanceSqToSegment(Xc.start, Xc.end, s, i),
                      n.push({
                        point: s,
                        pointOnLine: i,
                        distance: Kc.origin.distanceTo(s),
                        object: t,
                        face: null,
                        faceIndex: e,
                        uv: null,
                        uv1: null,
                      }));
                  }
                }
              })(this, i, e)));
    }
  }
}
class id extends Bc {
  constructor() {
    (super(), (this.isLineGeometry = !0), (this.type = 'LineGeometry'));
  }
  setPositions(t) {
    const e = t.length - 3,
      n = new Float32Array(2 * e);
    for (let i = 0; i < e; i += 3)
      ((n[2 * i] = t[i]),
        (n[2 * i + 1] = t[i + 1]),
        (n[2 * i + 2] = t[i + 2]),
        (n[2 * i + 3] = t[i + 3]),
        (n[2 * i + 4] = t[i + 4]),
        (n[2 * i + 5] = t[i + 5]));
    return (super.setPositions(n), this);
  }
  setColors(t) {
    const e = t.length - 3,
      n = new Float32Array(2 * e);
    for (let i = 0; i < e; i += 3)
      ((n[2 * i] = t[i]),
        (n[2 * i + 1] = t[i + 1]),
        (n[2 * i + 2] = t[i + 2]),
        (n[2 * i + 3] = t[i + 3]),
        (n[2 * i + 4] = t[i + 4]),
        (n[2 * i + 5] = t[i + 5]));
    return (super.setColors(n), this);
  }
  setFromPoints(t) {
    const e = t.length - 1,
      n = new Float32Array(6 * e);
    for (let i = 0; i < e; i++)
      ((n[6 * i] = t[i].x),
        (n[6 * i + 1] = t[i].y),
        (n[6 * i + 2] = t[i].z || 0),
        (n[6 * i + 3] = t[i + 1].x),
        (n[6 * i + 4] = t[i + 1].y),
        (n[6 * i + 5] = t[i + 1].z || 0));
    return (super.setPositions(n), this);
  }
  fromLine(t) {
    const e = t.geometry;
    return (this.setPositions(e.attributes.position.array), this);
  }
}
class rd extends nd {
  constructor(t = new id(), e = new wc({ color: 16777215 * Math.random() })) {
    (super(t, e), (this.isLine2 = !0), (this.type = 'Line2'));
  }
}
class sd {
  _selectionEffect;
  _settingsDispatcher;
  _renderingManager;
  _camera;
  picker;
  textureGenerator;
  isWebGPU;
  models;
  _actionQueue;
  _materialFactory;
  _materials = new Map();
  disposeArray;
  constructor(t, e, n, i, r, s, a = !1) {
    ((this._selectionEffect = t),
      (this._settingsDispatcher = e),
      (this._renderingManager = n),
      (this._camera = i),
      (this.picker = r),
      (this.textureGenerator = s),
      (this.isWebGPU = a),
      (this.models = new Map()),
      (this._actionQueue = []),
      n.addAnimationFrameListener(() => this._updateScene()),
      (this._materialFactory = this._renderingManager.isWebgpu()
        ? new ye(this._settingsDispatcher, this._renderingManager, this._camera)
        : new ce(this._settingsDispatcher, this._renderingManager, this._camera)),
      this.setupDisposeArrays(n, e));
  }
  setupDisposeArrays(t, e) {
    this.disposeArray = this._renderingManager.isWebgpu()
      ? () => () => {}
      : (n) =>
          function () {
            if (n.index === this && e.settings.debugRenderWireframe) {
              const e = t.renderer.geometries.getWireframeAttribute(n);
              (e.onUpload(function () {
                delete this.array;
              }),
                (n.wireframeIndex = e));
            }
            delete this.array;
          };
  }
  addToQueue(t) {
    for (const e of t) this.mergeWithQueue(e) || this._actionQueue.push(e);
  }
  mergeWithQueue(t) {
    const e = t,
      n = this._actionQueue;
    if (void 0 === e.batchId) return !1;
    if (
      (1 === e.actionType &&
        (this._actionQueue = n.filter(
          (t) => !((0 === t.actionType || 1 === t.actionType) && t.modelId === e.modelId && t.batchId === e.batchId)
        )),
      0 === e.actionType &&
        (this._actionQueue = n.filter(
          (t) => !(0 === t.actionType && t.modelId === e.modelId && t.batchId === e.batchId)
        )),
      2 === e.actionType)
    ) {
      const t = n.find((t) => t.modelId === e.modelId && t.batchId === e.batchId);
      if (t) return ((0 !== t.actionType && 2 !== t.actionType) || (t.state = e.state), !0);
    }
    return !1;
  }
  isProcessingQueue() {
    return this._actionQueue.length > 0 || this._materialFactory.isLoadingImages();
  }
  removePendingUpdateFinishedAction(t) {
    this._actionQueue = this._actionQueue.filter((e) => e.modelId !== t || 3 !== e.actionType);
  }
  set intersectingClipPlanes(t) {
    ((this._materialFactory.intersectingClipPlanes = t), this._renderingManager.redraw());
  }
  get intersectingClipPlanes() {
    return this._materialFactory.intersectingClipPlanes;
  }
  _updateScene() {
    if (this.picker.pickerBusy) return;
    const t = performance.now();
    for (; this._actionQueue.length > 0; ) {
      const e = this._actionQueue.shift(),
        n = this.models.get(e.modelId);
      if (n) {
        switch (e.actionType) {
          case 0:
            this.addBatch(n, e);
            break;
          case 1:
            this.removeBatch(n, e);
            break;
          case 2:
            this.setBatchState(n, e);
            break;
          case 3:
            n.onGeometryUpdateFinished();
        }
        if ((this._renderingManager.redraw(), performance.now() - t > 4)) return;
      }
    }
  }
  addMaterials(t, e) {
    this._materials.has(t) ? this._materials.get(t).push(...e) : this._materials.set(t, e);
  }
  async addTexture(t) {
    const e = await this._materialFactory.addTexture(t.modelId, t.textureId, t.image);
    ((t.image = void 0), (t.transparent = e));
  }
  addTextTextures(t) {
    const e = new Array(t.texts.length);
    for (let n = 0; n < t.texts.length; ++n)
      e[n] = { text: t.texts[n], font: t.styles[n].font, size: t.styles[n].size };
    const n = this.textureGenerator.generateTextAtlases(e),
      i = [];
    for (const e of n.atlases) {
      const n = this._materialFactory.addTextTexture(t.modelId, e.texture);
      i.push(n);
    }
    t.textureDesc = new Array(n.samples.length);
    for (let e = 0; e < n.samples.length; ++e) {
      const r = {},
        s = n.samples[e],
        a = n.atlases[s.atlasIndex];
      ((r.textureId = i[s.atlasIndex]),
        (r.width = s.width / devicePixelRatio),
        (r.height = s.height / devicePixelRatio),
        (r.pointUvs = [
          s.offsetX / a.size,
          s.offsetY / a.size,
          (s.offsetX + s.width) / a.size,
          (s.offsetY + s.height) / a.size,
        ]),
        (t.textureDesc[e] = r));
    }
    ((t.texts = void 0), (t.styles = void 0));
  }
  enableClipPlaneCuts() {
    this._materialFactory.enableClipPlaneCuts();
  }
  disableClipPlaneCuts() {
    this._materialFactory.disableClipPlaneCuts();
  }
  setModelClipping(t, e) {
    this._materialFactory.setMaterialClipping(t, e);
  }
  assignBatchParameters(t, e) {
    const n = t.geometry;
    ((t.userData = e.userData),
      (t.matrixAutoUpdate = !1),
      t.applyMatrix4(e.transform),
      t.matrix.copy(e.transform),
      (n.boundingBox = new E().copy(e.boundingBox)),
      (n.boundingSphere = n.boundingBox.getBoundingSphere(new B())),
      this.applyState(t, e));
  }
  buildMesh(t, e) {
    if (
      (t.setIndex(new j(e.indices, 1)),
      t.index.onUpload(this.disposeArray(t)),
      t.setAttribute('position', new j(e.positions, 3)),
      t.attributes.position.onUpload(this.disposeArray(t)),
      this.isWebGPU)
    ) {
      const n = new Int16Array((e.normals.length / 3) * 4);
      for (let t = 0; t < e.normals.length / 3; ++t)
        ((n[4 * t] = e.normals[3 * t]), (n[4 * t + 1] = e.normals[3 * t + 1]), (n[4 * t + 2] = e.normals[3 * t + 2]));
      t.setAttribute('normal', new j(n, 4, !0));
    } else t.setAttribute('normal', new j(e.normals, 3, !0));
    (t.attributes.normal.onUpload(this.disposeArray(t)),
      e.ids && (t.setAttribute('id', new j(e.ids, 1, !1)), t.attributes.id.onUpload(this.disposeArray(t))),
      e.uvs &&
        0 !== e.uvs.length &&
        (t.setAttribute('uv', new j(e.uvs, 2)), t.attributes.uv.onUpload(this.disposeArray(t))));
    const n = this._materials.get(e.modelId)[e.materialId],
      i = this._materialFactory.getMaterial(e, n);
    return new g(t, this._materialFactory.toMaterialArray(i));
  }
  buildPoint(t, e) {
    const n = this._materials.get(e.modelId)[e.materialId],
      i = this._materialFactory.getMaterial(e, n),
      r = new Ee();
    return (
      r.setPositions(e.positions, this.disposeArray(t)),
      e.pointUvs && r.setPointUv(e.pointUvs, this.disposeArray(t)),
      e.pointSizes && r.setPointSizes(e.pointSizes, this.disposeArray(t)),
      new g(r, this._materialFactory.toMaterialArray(i))
    );
  }
  buildLine(t, e) {
    const n = this._materials.get(e.modelId)[e.materialId],
      i = this._materialFactory.getMaterial(e, n);
    if (this.isWebGPU) {
      const t = new Bc();
      return (t.setPositions(e.positions), new rd(t, i));
    }
    const r = new Se();
    r.setPositions(e.positions, this.disposeArray(t));
    const s = new ve(r, this._materialFactory.toMaterialArray(i));
    return (i.dashed && i.dashWorldUnits && s.computeLineDistances(), s);
  }
  setBatchState(t, e) {
    const n = t._getBatch(e.batchId);
    n && this.applyState(n, e);
  }
  applyLODMeshLineVisibility(t, e) {
    (t.geometry.setVisibilityMask(e.visible),
      e.customMaterialRanges
        ? (t.geometry.addVisibilityMask(e.customMaterialRanges),
          ((t, e) => {
            let n = 0;
            for (let i = 0; i < t.starts.length; ++i) {
              const r = t.starts[i],
                s = 4294967295 === t.counts[i] ? 1 / 0 : t.counts[i];
              (r > n && e(n, r - n), (n = r + s));
            }
            n !== 1 / 0 && e(n, 1 / 0);
          })(e.customMaterialRanges, (e, n) => {
            t.geometry.addGroup(e, n, 0);
          }))
        : t.geometry.addGroup(0, 1 / 0, 0));
  }
  applyState(t, e) {
    const n = e.state,
      i = t.geometry;
    if (
      (i.clearGroups(),
      1 === e.lodLevel && t instanceof ve
        ? this.applyLODMeshLineVisibility(t, n)
        : (Mt(n.visible, (t, e) => {
            i.addGroup(t, e, 0);
          }),
          Mt(n.hovered, (t, e) => {
            i.addGroup(t, e, 1);
          })),
      n.customMaterialRanges)
    ) {
      const r = t.material.slice(0, 2),
        s = new Map();
      for (let t = 0; t < n.customMaterialRanges.starts.length; ++t) {
        const a = n.customMaterialIds[t];
        if (!s.has(a)) {
          const t = this._materials.get(e.modelId)[e.materialId],
            n = this._materials.get(e.modelId)[a];
          (r.push(this._materialFactory.getMaterial(e, this.mergeMaterials(t, n))), s.set(a, r.length - 1));
        }
        const o = n.customMaterialRanges.starts[t],
          l = 4294967295 === n.customMaterialRanges.counts[t] ? 1 / 0 : n.customMaterialRanges.counts[t];
        i.addGroup(o, l, s.get(n.customMaterialIds[t]));
      }
      t.material = r;
    }
    n.selected && n.selected.starts.length > 0
      ? this._selectionEffect.addObjectGroups(e.modelId, this.getBatchId(t), t, n.selected)
      : this._selectionEffect.removeObject(e.modelId, this.getBatchId(t));
  }
  mergeMaterials(t, e) {
    const n = Object.assign({}, t);
    return Object.assign(n, e);
  }
  getBatchId(t) {
    return t.userData?.id;
  }
  removeBatch(t, e) {
    t._removeBatch(e.batchId);
  }
  addBatch(t, e) {
    const n = this.buildObject(new W(), e);
    (this.assignBatchParameters(n, e), t._addBatch(n));
  }
  buildObject(t, e) {
    if (0 === e.objectType) return this.buildMesh(t, e);
    if (1 === e.objectType) return this.buildLine(t, e);
    if (2 === e.objectType) return this.buildPoint(t, e);
    if (3 === e.objectType) return this.buildPoint(t, e);
    throw new Error('unsupported object type! ' + e.objectType);
  }
  disposeMaterials(t) {
    (this._materials.delete(t), this._materialFactory.disposeModel(t));
  }
}
function ad(t) {
  return function (e) {
    if (
      (function (t) {
        return St(null == t ? void 0 : t.lift);
      })(e)
    )
      return e.lift(function (e) {
        try {
          return t(e, this);
        } catch (t) {
          this.error(t);
        }
      });
    throw new TypeError('Unable to lift unknown Observable type');
  };
}
function od(t, e, n, i, r) {
  return new ld(t, e, n, i, r);
}
var ld = (function (t) {
    function e(e, n, i, r, s, a) {
      var o = t.call(this, e) || this;
      return (
        (o.onFinalize = s),
        (o.shouldUnsubscribe = a),
        (o._next = n
          ? function (t) {
              try {
                n(t);
              } catch (t) {
                e.error(t);
              }
            }
          : t.prototype._next),
        (o._error = r
          ? function (t) {
              try {
                r(t);
              } catch (t) {
                e.error(t);
              } finally {
                this.unsubscribe();
              }
            }
          : t.prototype._error),
        (o._complete = i
          ? function () {
              try {
                i();
              } catch (t) {
                e.error(t);
              } finally {
                this.unsubscribe();
              }
            }
          : t.prototype._complete),
        o
      );
    }
    return (
      Tt(e, t),
      (e.prototype.unsubscribe = function () {
        var e;
        if (!this.shouldUnsubscribe || this.shouldUnsubscribe()) {
          var n = this.closed;
          (t.prototype.unsubscribe.call(this), !n && (null === (e = this.onFinalize) || void 0 === e || e.call(this)));
        }
      }),
      e
    );
  })(Nt),
  ud = {
    schedule: function (t) {
      var e = requestAnimationFrame,
        n = cancelAnimationFrame,
        i = ud.delegate;
      i && ((e = i.requestAnimationFrame), (n = i.cancelAnimationFrame));
      var r = e(function (e) {
        ((n = void 0), t(e));
      });
      return new At(function () {
        return null == n ? void 0 : n(r);
      });
    },
    requestAnimationFrame: function () {
      for (var t = [], e = 0; e < arguments.length; e++) t[e] = arguments[e];
      var n = ud.delegate;
      return ((null == n ? void 0 : n.requestAnimationFrame) || requestAnimationFrame).apply(void 0, Et([], Ct(t)));
    },
    cancelAnimationFrame: function () {
      for (var t = [], e = 0; e < arguments.length; e++) t[e] = arguments[e];
      var n = ud.delegate;
      return ((null == n ? void 0 : n.cancelAnimationFrame) || cancelAnimationFrame).apply(void 0, Et([], Ct(t)));
    },
    delegate: void 0,
  },
  hd = {
    now: function () {
      return (hd.delegate || Date).now();
    },
    delegate: void 0,
  },
  cd = (function (t) {
    function e(e, n) {
      return t.call(this) || this;
    }
    return (
      Tt(e, t),
      (e.prototype.schedule = function (t, e) {
        return this;
      }),
      e
    );
  })(At),
  dd = {
    setInterval: function (t, e) {
      for (var n = [], i = 2; i < arguments.length; i++) n[i - 2] = arguments[i];
      var r = dd.delegate;
      return (null == r ? void 0 : r.setInterval)
        ? r.setInterval.apply(r, Et([t, e], Ct(n)))
        : setInterval.apply(void 0, Et([t, e], Ct(n)));
    },
    clearInterval: function (t) {
      var e = dd.delegate;
      return ((null == e ? void 0 : e.clearInterval) || clearInterval)(t);
    },
    delegate: void 0,
  },
  pd = (function (t) {
    function e(e, n) {
      var i = t.call(this, e, n) || this;
      return ((i.scheduler = e), (i.work = n), (i.pending = !1), i);
    }
    return (
      Tt(e, t),
      (e.prototype.schedule = function (t, e) {
        var n;
        if ((void 0 === e && (e = 0), this.closed)) return this;
        this.state = t;
        var i = this.id,
          r = this.scheduler;
        return (
          null != i && (this.id = this.recycleAsyncId(r, i, e)),
          (this.pending = !0),
          (this.delay = e),
          (this.id = null !== (n = this.id) && void 0 !== n ? n : this.requestAsyncId(r, this.id, e)),
          this
        );
      }),
      (e.prototype.requestAsyncId = function (t, e, n) {
        return (void 0 === n && (n = 0), dd.setInterval(t.flush.bind(t, this), n));
      }),
      (e.prototype.recycleAsyncId = function (t, e, n) {
        if ((void 0 === n && (n = 0), null != n && this.delay === n && !1 === this.pending)) return e;
        null != e && dd.clearInterval(e);
      }),
      (e.prototype.execute = function (t, e) {
        if (this.closed) return new Error('executing a cancelled action');
        this.pending = !1;
        var n = this._execute(t, e);
        if (n) return n;
        !1 === this.pending && null != this.id && (this.id = this.recycleAsyncId(this.scheduler, this.id, null));
      }),
      (e.prototype._execute = function (t, e) {
        var n,
          i = !1;
        try {
          this.work(t);
        } catch (t) {
          ((i = !0), (n = t || new Error('Scheduled action threw falsy error')));
        }
        if (i) return (this.unsubscribe(), n);
      }),
      (e.prototype.unsubscribe = function () {
        if (!this.closed) {
          var e = this.id,
            n = this.scheduler,
            i = n.actions;
          ((this.work = this.state = this.scheduler = null),
            (this.pending = !1),
            Pt(i, this),
            null != e && (this.id = this.recycleAsyncId(n, e, null)),
            (this.delay = null),
            t.prototype.unsubscribe.call(this));
        }
      }),
      e
    );
  })(cd),
  fd = (function () {
    function t(e, n) {
      (void 0 === n && (n = t.now), (this.schedulerActionCtor = e), (this.now = n));
    }
    return (
      (t.prototype.schedule = function (t, e, n) {
        return (void 0 === e && (e = 0), new this.schedulerActionCtor(this, t).schedule(n, e));
      }),
      (t.now = hd.now),
      t
    );
  })(),
  md = (function (t) {
    function e(e, n) {
      void 0 === n && (n = fd.now);
      var i = t.call(this, e, n) || this;
      return ((i.actions = []), (i._active = !1), i);
    }
    return (
      Tt(e, t),
      (e.prototype.flush = function (t) {
        var e = this.actions;
        if (this._active) e.push(t);
        else {
          var n;
          this._active = !0;
          do {
            if ((n = t.execute(t.state, t.delay))) break;
          } while ((t = e.shift()));
          if (((this._active = !1), n)) {
            for (; (t = e.shift()); ) t.unsubscribe();
            throw n;
          }
        }
      }),
      e
    );
  })(fd),
  gd = new md(pd),
  yd = gd,
  vd = (function (t) {
    function e(e, n) {
      var i = t.call(this, e, n) || this;
      return ((i.scheduler = e), (i.work = n), i);
    }
    return (
      Tt(e, t),
      (e.prototype.requestAsyncId = function (e, n, i) {
        return (
          void 0 === i && (i = 0),
          null !== i && i > 0
            ? t.prototype.requestAsyncId.call(this, e, n, i)
            : (e.actions.push(this),
              e._scheduled ||
                (e._scheduled = ud.requestAnimationFrame(function () {
                  return e.flush(void 0);
                })))
        );
      }),
      (e.prototype.recycleAsyncId = function (e, n, i) {
        var r;
        if ((void 0 === i && (i = 0), null != i ? i > 0 : this.delay > 0))
          return t.prototype.recycleAsyncId.call(this, e, n, i);
        var s = e.actions;
        null != n &&
          n === e._scheduled &&
          (null === (r = s[s.length - 1]) || void 0 === r ? void 0 : r.id) !== n &&
          (ud.cancelAnimationFrame(n), (e._scheduled = void 0));
      }),
      e
    );
  })(pd),
  xd = new ((function (t) {
    function e() {
      return (null !== t && t.apply(this, arguments)) || this;
    }
    return (
      Tt(e, t),
      (e.prototype.flush = function (t) {
        var e;
        ((this._active = !0), t ? (e = t.id) : ((e = this._scheduled), (this._scheduled = void 0)));
        var n,
          i = this.actions;
        t = t || i.shift();
        do {
          if ((n = t.execute(t.state, t.delay))) break;
        } while ((t = i[0]) && t.id === e && i.shift());
        if (((this._active = !1), n)) {
          for (; (t = i[0]) && t.id === e && i.shift(); ) t.unsubscribe();
          throw n;
        }
      }),
      e
    );
  })(md))(vd),
  bd = new It(function (t) {
    return t.complete();
  });
function wd(t) {
  return t && St(t.schedule);
}
function _d(t) {
  return t[t.length - 1];
}
var Md = function (t) {
  return t && 'number' == typeof t.length && 'function' != typeof t;
};
function Sd(t) {
  return St(null == t ? void 0 : t.then);
}
function Td(t) {
  return St(t[zt]);
}
function Nd(t) {
  return Symbol.asyncIterator && St(null == t ? void 0 : t[Symbol.asyncIterator]);
}
function Ad(t) {
  return new TypeError(
    'You provided ' +
      (null !== t && 'object' == typeof t ? 'an invalid object' : "'" + t + "'") +
      ' where a stream was expected. You can provide an Observable, Promise, ReadableStream, Array, AsyncIterable, or Iterable.'
  );
}
var Ed = 'function' == typeof Symbol && Symbol.iterator ? Symbol.iterator : '@@iterator';
function Cd(t) {
  return St(null == t ? void 0 : t[Ed]);
}
function Pd(t) {
  return Rt(this, arguments, function () {
    var e, n, i;
    return Ot(this, function (r) {
      switch (r.label) {
        case 0:
          ((e = t.getReader()), (r.label = 1));
        case 1:
          (r.trys.push([1, , 9, 10]), (r.label = 2));
        case 2:
          return [4, kt(e.read())];
        case 3:
          return ((n = r.sent()), (i = n.value), n.done ? [4, kt(void 0)] : [3, 5]);
        case 4:
          return [2, r.sent()];
        case 5:
          return [4, kt(i)];
        case 6:
          return [4, r.sent()];
        case 7:
          return (r.sent(), [3, 2]);
        case 8:
          return [3, 10];
        case 9:
          return (e.releaseLock(), [7]);
        case 10:
          return [2];
      }
    });
  });
}
function Id(t) {
  return St(null == t ? void 0 : t.getReader);
}
function zd(t) {
  if (t instanceof It) return t;
  if (null != t) {
    if (Td(t))
      return (
        (i = t),
        new It(function (t) {
          var e = i[zt]();
          if (St(e.subscribe)) return e.subscribe(t);
          throw new TypeError('Provided object does not correctly implement Symbol.observable');
        })
      );
    if (Md(t))
      return (function (t) {
        return new It(function (e) {
          for (var n = 0; n < t.length && !e.closed; n++) e.next(t[n]);
          e.complete();
        });
      })(t);
    if (Sd(t))
      return (
        (n = t),
        new It(function (t) {
          n.then(
            function (e) {
              t.closed || (t.next(e), t.complete());
            },
            function (e) {
              return t.error(e);
            }
          ).then(null, Lt);
        })
      );
    if (Nd(t)) return Rd(t);
    if (Cd(t))
      return (
        (e = t),
        new It(function (t) {
          var n, i;
          try {
            for (var r = Dt(e), s = r.next(); !s.done; s = r.next()) {
              var a = s.value;
              if ((t.next(a), t.closed)) return;
            }
          } catch (t) {
            n = { error: t };
          } finally {
            try {
              s && !s.done && (i = r.return) && i.call(r);
            } finally {
              if (n) throw n.error;
            }
          }
          t.complete();
        })
      );
    if (Id(t)) return Rd(Pd(t));
  }
  var e, n, i;
  throw Ad(t);
}
function Rd(t) {
  return new It(function (e) {
    (function (t, e) {
      var n, i, r, s;
      return Ft(this, void 0, void 0, function () {
        var a, o;
        return Ot(this, function (l) {
          switch (l.label) {
            case 0:
              (l.trys.push([0, 5, 6, 11]), (n = Bt(t)), (l.label = 1));
            case 1:
              return [4, n.next()];
            case 2:
              if ((i = l.sent()).done) return [3, 4];
              if (((a = i.value), e.next(a), e.closed)) return [2];
              l.label = 3;
            case 3:
              return [3, 1];
            case 4:
              return [3, 11];
            case 5:
              return ((o = l.sent()), (r = { error: o }), [3, 11]);
            case 6:
              return (l.trys.push([6, , 9, 10]), i && !i.done && (s = n.return) ? [4, s.call(n)] : [3, 8]);
            case 7:
              (l.sent(), (l.label = 8));
            case 8:
              return [3, 10];
            case 9:
              if (r) throw r.error;
              return [7];
            case 10:
              return [7];
            case 11:
              return (e.complete(), [2]);
          }
        });
      });
    })(t, e).catch(function (t) {
      return e.error(t);
    });
  });
}
function Od(t, e, n, i, r) {
  (void 0 === i && (i = 0), void 0 === r && (r = !1));
  var s = e.schedule(function () {
    (n(), r ? t.add(this.schedule(null, i)) : this.unsubscribe());
  }, i);
  if ((t.add(s), !r)) return s;
}
function kd(t, e) {
  return (
    void 0 === e && (e = 0),
    ad(function (n, i) {
      n.subscribe(
        od(
          i,
          function (n) {
            return Od(
              i,
              t,
              function () {
                return i.next(n);
              },
              e
            );
          },
          function () {
            return Od(
              i,
              t,
              function () {
                return i.complete();
              },
              e
            );
          },
          function (n) {
            return Od(
              i,
              t,
              function () {
                return i.error(n);
              },
              e
            );
          }
        )
      );
    })
  );
}
function Ld(t, e) {
  return (
    void 0 === e && (e = 0),
    ad(function (n, i) {
      i.add(
        t.schedule(function () {
          return n.subscribe(i);
        }, e)
      );
    })
  );
}
function Dd(t, e) {
  if (!t) throw new Error('Iterable cannot be null');
  return new It(function (n) {
    Od(n, e, function () {
      var i = t[Symbol.asyncIterator]();
      Od(
        n,
        e,
        function () {
          i.next().then(function (t) {
            t.done ? n.complete() : n.next(t.value);
          });
        },
        0,
        !0
      );
    });
  });
}
function Fd(t, e) {
  if (null != t) {
    if (Td(t))
      return (function (t, e) {
        return zd(t).pipe(Ld(e), kd(e));
      })(t, e);
    if (Md(t))
      return (function (t, e) {
        return new It(function (n) {
          var i = 0;
          return e.schedule(function () {
            i === t.length ? n.complete() : (n.next(t[i++]), n.closed || this.schedule());
          });
        });
      })(t, e);
    if (Sd(t))
      return (function (t, e) {
        return zd(t).pipe(Ld(e), kd(e));
      })(t, e);
    if (Nd(t)) return Dd(t, e);
    if (Cd(t))
      return (function (t, e) {
        return new It(function (n) {
          var i;
          return (
            Od(n, e, function () {
              ((i = t[Ed]()),
                Od(
                  n,
                  e,
                  function () {
                    var t, e, r;
                    try {
                      ((e = (t = i.next()).value), (r = t.done));
                    } catch (t) {
                      return void n.error(t);
                    }
                    r ? n.complete() : n.next(e);
                  },
                  0,
                  !0
                ));
            }),
            function () {
              return St(null == i ? void 0 : i.return) && i.return();
            }
          );
        });
      })(t, e);
    if (Id(t))
      return (function (t, e) {
        return Dd(Pd(t), e);
      })(t, e);
  }
  throw Ad(t);
}
function Bd(t, e) {
  return ad(function (n, i) {
    var r = 0;
    n.subscribe(
      od(i, function (n) {
        i.next(t.call(e, n, r++));
      })
    );
  });
}
function Ud(t, e, n) {
  return (
    void 0 === n && (n = 1 / 0),
    St(e)
      ? Ud(function (n, i) {
          return Bd(function (t, r) {
            return e(n, t, i, r);
          })(zd(t(n, i)));
        }, n)
      : ('number' == typeof e && (n = e),
        ad(function (e, i) {
          return (function (t, e, n, i, r, s, a, o) {
            var l = [],
              u = 0,
              h = 0,
              c = !1,
              d = function () {
                !c || l.length || u || e.complete();
              },
              p = function (t) {
                return u < i ? f(t) : l.push(t);
              },
              f = function (t) {
                (s && e.next(t), u++);
                var o = !1;
                zd(n(t, h++)).subscribe(
                  od(
                    e,
                    function (t) {
                      (null == r || r(t), s ? p(t) : e.next(t));
                    },
                    function () {
                      o = !0;
                    },
                    void 0,
                    function () {
                      if (o)
                        try {
                          u--;
                          for (
                            var t = function () {
                              var t = l.shift();
                              a
                                ? Od(e, a, function () {
                                    return f(t);
                                  })
                                : f(t);
                            };
                            l.length && u < i;
                          )
                            t();
                          d();
                        } catch (t) {
                          e.error(t);
                        }
                    }
                  )
                );
              };
            return (
              t.subscribe(
                od(e, p, function () {
                  ((c = !0), d());
                })
              ),
              function () {
                null == o || o();
              }
            );
          })(e, i, t, n);
        }))
  );
}
function Vd(t, e, n) {
  (void 0 === t && (t = 0), void 0 === n && (n = yd));
  var i = -1;
  return (
    null != e && (wd(e) ? (n = e) : (i = e)),
    new It(function (e) {
      var r,
        s = (r = t) instanceof Date && !isNaN(r) ? +t - n.now() : t;
      s < 0 && (s = 0);
      var a = 0;
      return n.schedule(function () {
        e.closed || (e.next(a++), 0 <= i ? this.schedule(void 0, i) : e.complete());
      }, s);
    })
  );
}
function jd() {
  for (var t = [], e = 0; e < arguments.length; e++) t[e] = arguments[e];
  var n = (function (t) {
      return wd(_d(t)) ? t.pop() : void 0;
    })(t),
    i = (function (t, e) {
      return 'number' == typeof _d(t) ? t.pop() : e;
    })(t, 1 / 0),
    r = t;
  return r.length
    ? 1 === r.length
      ? zd(r[0])
      : (function (t) {
          return (void 0 === t && (t = 1 / 0), Ud(Ut, t));
        })(i)(
          (function (t, e) {
            return e ? Fd(t, e) : zd(t);
          })(r, n)
        )
    : bd;
}
function Wd(t, e, n) {
  var i = St(t) || e || n ? { next: t, error: e, complete: n } : t;
  return i
    ? ad(function (t, e) {
        var n;
        null === (n = i.subscribe) || void 0 === n || n.call(i);
        var r = !0;
        t.subscribe(
          od(
            e,
            function (t) {
              var n;
              (null === (n = i.next) || void 0 === n || n.call(i, t), e.next(t));
            },
            function () {
              var t;
              ((r = !1), null === (t = i.complete) || void 0 === t || t.call(i), e.complete());
            },
            function (t) {
              var n;
              ((r = !1), null === (n = i.error) || void 0 === n || n.call(i, t), e.error(t));
            },
            function () {
              var t, e;
              (r && (null === (t = i.unsubscribe) || void 0 === t || t.call(i)),
                null === (e = i.finalize) || void 0 === e || e.call(i));
            }
          )
        );
      })
    : Ut;
}
class Hd {
  get version() {
    return '4.2.6119';
  }
}
class qd {
  onRequest;
  nextMessageId = 0;
  callbacks = new Map();
  constructor(t) {
    this.onRequest = t;
  }
  setupPort(t) {
    t.onmessage = this.processMessage;
  }
  request(t, e) {
    return (
      (t.messageId = this.nextMessageId++),
      new Promise(async (n, i) => {
        this.callbacks.set(t.messageId, (t) => {
          t.error ? i(t.error) : n(t);
        });
        (await this.getPort(t)).postMessage(t, e);
      })
    );
  }
  processMessage = (t) => {
    t.data.isResponse ? this.processResponse(t.data) : this.processRequest(t.data);
  };
  processResponse(t) {
    const e = this.callbacks.get(t.messageId);
    (this.callbacks.delete(t.messageId), e(t));
  }
  async processRequest(t) {
    try {
      await this.onRequest(t);
    } catch (e) {
      (console.error(e), (t.error = e.toString()));
    }
    ((t.isResponse = !0), (await this.getPort(t)).postMessage(t));
  }
}
class Gd extends qd {
  workerUrl;
  workers = new Map();
  modelIdsToWorker = new Map();
  workersToPort = new Map();
  dummy = {};
  constructor(t, e) {
    (super(e), (this.workerUrl = t));
  }
  async getPort(t) {
    let e = this.modelIdsToWorker.get(t.modelId);
    if (e === this.dummy) throw new Error('Unable to get message port while worker is being created');
    if (!e) {
      this.modelIdsToWorker.set(t.modelId, this.dummy);
      const n = navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 3 : 0;
      (this.workers.size < Math.max(n, 2)
        ? (e = this.createWorker(await this.workerUrl))
        : ((e = Array.from(this.workers.keys()).reduce((t, e) => (this.workers.get(t) < this.workers.get(e) ? t : e))),
          this.workers.set(e, this.workers.get(e) + 1)),
        this.modelIdsToWorker.set(t.modelId, e));
    }
    return this.workersToPort.get(e);
  }
  createWorker(t) {
    const e = new Worker(t),
      n = new MessageChannel();
    return (
      this.setupPort(n.port1),
      this.workersToPort.set(e, n.port1),
      e.postMessage(n.port2, [n.port2]),
      this.workers.set(e, 1),
      e
    );
  }
  async call(t, e, n) {
    return (await this.request({ type: 0, modelId: t, methodName: e, args: Array.from(n) })).result;
  }
  removeModel(t) {
    const e = this.modelIdsToWorker.get(t);
    this.modelIdsToWorker.delete(t);
    0 === this.workers.get(e) - 1 && (this.workers.delete(e), this.workersToPort.delete(e), e.terminate());
  }
}
class Xd extends q {
  isTransformControls = !0;
  constructor(t) {
    super();
    let e = t.renderingManager.renderer.domElement,
      n = t.camera;
    ((this.visible = !1), (this.domElement = e));
    var i = new Yd(t);
    this.add(i);
    var r = new Zd(t);
    this.add(r);
    var s = this;
    (j('camera', n),
      j('object', void 0),
      j('enabled', !0),
      j('axis', null),
      j('mode', 'translate'),
      j('translationSnap', null),
      j('rotationSnap', null),
      j('scaleSnap', null),
      j('space', 'world'),
      j('size', 1),
      j('dragging', !1),
      j('showX', !0),
      j('showY', !0),
      j('showZ', !0));
    var a = { type: 'change' },
      o = { type: 'mouseDown' },
      l = { type: 'mouseUp', mode: s.mode },
      u = { type: 'objectChange' },
      h = new G();
    function c(t, e, n) {
      for (var i = e.intersectObject(t, !0), r = 0; r < i.length; r++) if (i[r].object.visible || n) return i[r];
      return !1;
    }
    var d = new m(),
      p = new m(),
      f = new X(),
      g = { X: new m(1, 0, 0), Y: new m(0, 1, 0), Z: new m(0, 0, 1) },
      y = new m(),
      v = new m(),
      x = new m(),
      b = new m(),
      w = new m(),
      _ = new m(),
      M = 0,
      S = new m(),
      T = new X(),
      N = new m(),
      A = new m(),
      E = new X(),
      C = new X(),
      P = new m(),
      I = new m(),
      z = new X(),
      R = new m(),
      O = new m(),
      k = new X(),
      L = new X(),
      D = new m(),
      F = new m(),
      B = new m(),
      U = new X(),
      V = new m();
    function j(t, e) {
      var n = e;
      (Object.defineProperty(s, t, {
        get: function () {
          return void 0 !== n ? n : e;
        },
        set: function (e) {
          n !== e &&
            ((n = e), (r[t] = e), (i[t] = e), s.dispatchEvent({ type: t + '-changed', value: e }), s.dispatchEvent(a));
        },
      }),
        (s[t] = e),
        (r[t] = e),
        (i[t] = e));
    }
    function W(t) {
      if (s.domElement.ownerDocument.pointerLockElement) return { x: 0, y: 0, button: t.button };
      var n = t.changedTouches ? t.changedTouches[0] : t,
        i = e.getBoundingClientRect();
      return {
        x: ((n.clientX - i.left) / i.width) * 2 - 1,
        y: (-(n.clientY - i.top) / i.height) * 2 + 1,
        button: t.button,
      };
    }
    function H(t) {
      if (s.enabled)
        switch (t.pointerType) {
          case 'mouse':
          case 'pen':
            s.pointerHover(W(t));
        }
    }
    function Y(t) {
      s.enabled &&
        ((s.domElement.style.touchAction = 'none'),
        s.domElement.ownerDocument.addEventListener('pointermove', Z),
        s.pointerHover(W(t)),
        s.pointerDown(W(t)));
    }
    function Z(t) {
      s.enabled && s.pointerMove(W(t));
    }
    function $(t) {
      s.enabled &&
        ((s.domElement.style.touchAction = ''),
        s.domElement.ownerDocument.removeEventListener('pointermove', Z),
        s.pointerUp(W(t)));
    }
    (j('worldPosition', O),
      j('worldPositionStart', I),
      j('worldQuaternion', k),
      j('worldQuaternionStart', z),
      j('cameraPosition', S),
      j('cameraQuaternion', T),
      j('pointStart', y),
      j('pointEnd', v),
      j('rotationAxis', b),
      j('rotationAngle', M),
      j('eye', F),
      e.addEventListener('pointerdown', Y),
      e.addEventListener('pointermove', H),
      s.domElement.ownerDocument.addEventListener('pointerup', $),
      (this.dispose = function () {
        (e.removeEventListener('pointerdown', Y),
          e.removeEventListener('pointermove', H),
          s.domElement.ownerDocument.removeEventListener('pointermove', Z),
          s.domElement.ownerDocument.removeEventListener('pointerup', $),
          this.traverse(function (t) {
            (t.geometry && t.geometry.dispose(), t.material && t.material.dispose());
          }));
      }),
      (this.attach = function (t) {
        return ((this.object = t), (this.visible = !0), this);
      }),
      (this.detach = function () {
        return ((this.object = void 0), (this.visible = !1), (this.axis = null), this);
      }),
      (this.updateMatrixWorld = function () {
        (void 0 !== this.object &&
          (this.object.updateMatrixWorld(),
          null === this.object.parent
            ? console.error('TransformControls: The attached 3D object must be a part of the scene graph.')
            : this.object.parent.matrixWorld.decompose(A, E, P),
          this.object.matrixWorld.decompose(O, k, D),
          C.copy(E).invert(),
          L.copy(k).invert()),
          this.camera.updateMatrixWorld(),
          this.camera.matrixWorld.decompose(S, T, N),
          F.copy(S).sub(O).normalize(),
          q.prototype.updateMatrixWorld.call(this));
      }),
      (this.pointerHover = function (t) {
        if (void 0 !== this.object && !0 !== this.dragging) {
          h.setFromCamera(t, this.camera);
          var e = c(i.picker[this.mode], h);
          this.axis = e ? e.object.name : null;
        }
      }),
      (this.pointerDown = function (t) {
        if (void 0 !== this.object && !0 !== this.dragging && 0 === t.button && null !== this.axis) {
          h.setFromCamera(t, this.camera);
          var e = c(r, h, !0);
          if (e) {
            var n = this.space;
            if (
              ('scale' === this.mode
                ? (n = 'local')
                : ('E' !== this.axis && 'XYZE' !== this.axis && 'XYZ' !== this.axis) || (n = 'world'),
              'local' === n && 'rotate' === this.mode)
            ) {
              var i = this.rotationSnap;
              ('X' === this.axis && i && (this.object.rotation.x = Math.round(this.object.rotation.x / i) * i),
                'Y' === this.axis && i && (this.object.rotation.y = Math.round(this.object.rotation.y / i) * i),
                'Z' === this.axis && i && (this.object.rotation.z = Math.round(this.object.rotation.z / i) * i));
            }
            (this.object.updateMatrixWorld(),
              this.object.parent.updateMatrixWorld(),
              B.copy(this.object.position),
              U.copy(this.object.quaternion),
              V.copy(this.object.scale),
              this.object.matrixWorld.decompose(I, z, R),
              y.copy(e.point).sub(I));
          }
          ((this.dragging = !0), (o.mode = this.mode), this.dispatchEvent(o));
        }
      }),
      (this.pointerMove = function (t) {
        var e = this.axis,
          n = this.mode,
          i = this.object,
          s = this.space;
        if (
          ('scale' === n ? (s = 'local') : ('E' !== e && 'XYZE' !== e && 'XYZ' !== e) || (s = 'world'),
          void 0 !== i && null !== e && !1 !== this.dragging && -1 === t.button)
        ) {
          h.setFromCamera(t, this.camera);
          var o = c(r, h, !0);
          if (o) {
            if ((v.copy(o.point).sub(I), 'translate' === n))
              (x.copy(v).sub(y),
                'local' === s && 'XYZ' !== e && x.applyQuaternion(L),
                -1 === e.indexOf('X') && (x.x = 0),
                -1 === e.indexOf('Y') && (x.y = 0),
                -1 === e.indexOf('Z') && (x.z = 0),
                'local' === s && 'XYZ' !== e ? x.applyQuaternion(U).divide(P) : x.applyQuaternion(C).divide(P),
                i.position.copy(x).add(B),
                this.translationSnap &&
                  ('local' === s &&
                    (i.position.applyQuaternion(f.copy(U).invert()),
                    -1 !== e.search('X') &&
                      (i.position.x = Math.round(i.position.x / this.translationSnap) * this.translationSnap),
                    -1 !== e.search('Y') &&
                      (i.position.y = Math.round(i.position.y / this.translationSnap) * this.translationSnap),
                    -1 !== e.search('Z') &&
                      (i.position.z = Math.round(i.position.z / this.translationSnap) * this.translationSnap),
                    i.position.applyQuaternion(U)),
                  'world' === s &&
                    (i.parent && i.position.add(d.setFromMatrixPosition(i.parent.matrixWorld)),
                    -1 !== e.search('X') &&
                      (i.position.x = Math.round(i.position.x / this.translationSnap) * this.translationSnap),
                    -1 !== e.search('Y') &&
                      (i.position.y = Math.round(i.position.y / this.translationSnap) * this.translationSnap),
                    -1 !== e.search('Z') &&
                      (i.position.z = Math.round(i.position.z / this.translationSnap) * this.translationSnap),
                    i.parent && i.position.sub(d.setFromMatrixPosition(i.parent.matrixWorld)))));
            else if ('scale' === n) {
              if (-1 !== e.search('XYZ')) {
                var l = v.length() / y.length();
                (v.dot(y) < 0 && (l *= -1), p.set(l, l, l));
              } else
                (d.copy(y),
                  p.copy(v),
                  d.applyQuaternion(L),
                  p.applyQuaternion(L),
                  p.divide(d),
                  -1 === e.search('X') && (p.x = 1),
                  -1 === e.search('Y') && (p.y = 1),
                  -1 === e.search('Z') && (p.z = 1));
              (i.scale.copy(V).multiply(p),
                this.scaleSnap &&
                  (-1 !== e.search('X') &&
                    (i.scale.x = Math.round(i.scale.x / this.scaleSnap) * this.scaleSnap || this.scaleSnap),
                  -1 !== e.search('Y') &&
                    (i.scale.y = Math.round(i.scale.y / this.scaleSnap) * this.scaleSnap || this.scaleSnap),
                  -1 !== e.search('Z') &&
                    (i.scale.z = Math.round(i.scale.z / this.scaleSnap) * this.scaleSnap || this.scaleSnap)));
            } else if ('rotate' === n) {
              x.copy(v).sub(y);
              var m = 20 / O.distanceTo(d.setFromMatrixPosition(this.camera.matrixWorld));
              ('E' === e
                ? (b.copy(F),
                  (M = v.angleTo(y)),
                  w.copy(y).normalize(),
                  _.copy(v).normalize(),
                  (M *= _.cross(w).dot(F) < 0 ? 1 : -1))
                : 'XYZE' === e
                  ? (b.copy(x).cross(F).normalize(), (M = x.dot(d.copy(b).cross(this.eye)) * m))
                  : ('X' !== e && 'Y' !== e && 'Z' !== e) ||
                    (b.copy(g[e]),
                    d.copy(g[e]),
                    'local' === s && d.applyQuaternion(k),
                    (M = x.dot(d.cross(F).normalize()) * m)),
                this.rotationSnap && (M = Math.round(M / this.rotationSnap) * this.rotationSnap),
                (this.rotationAngle = M),
                'local' === s && 'E' !== e && 'XYZE' !== e
                  ? (i.quaternion.copy(U), i.quaternion.multiply(f.setFromAxisAngle(b, M)).normalize())
                  : (b.applyQuaternion(C),
                    i.quaternion.copy(f.setFromAxisAngle(b, M)),
                    i.quaternion.multiply(U).normalize()));
            }
            (this.dispatchEvent(a), this.dispatchEvent(u));
          }
        }
      }),
      (this.pointerUp = function (t) {
        0 === t.button &&
          (this.dragging && null !== this.axis && ((l.mode = this.mode), this.dispatchEvent(l)),
          (this.dragging = !1),
          (this.axis = null));
      }),
      (this.getMode = function () {
        return s.mode;
      }),
      (this.setMode = function (t) {
        s.mode = t;
      }),
      (this.setTranslationSnap = function (t) {
        s.translationSnap = t;
      }),
      (this.setRotationSnap = function (t) {
        s.rotationSnap = t;
      }),
      (this.setScaleSnap = function (t) {
        s.scaleSnap = t;
      }),
      (this.setSize = function (t) {
        s.size = t;
      }),
      (this.setSpace = function (t) {
        s.space = t;
      }),
      (this.update = function () {
        console.warn(
          'THREE.TransformControls: update function has no more functionality and therefore has been deprecated.'
        );
      }));
  }
}
class Yd extends q {
  isTransformControlsGizmo = !0;
  constructor(t) {
    (super(), (this.type = 'TransformControlsGizmo'));
    const e = t.renderingManager.uniforms;
    var n = new v({
        color: new c(t.settingsDispatcher.color),
        depthTest: !1,
        depthWrite: !1,
        transparent: !0,
        side: l,
        fog: !1,
        toneMapped: !1,
      }),
      i = { color: new c(), linewidth: 2, depthTest: !1, depthWrite: !1, transparent: !0 },
      r = n.clone();
    r.opacity = 0.15;
    var s = n.clone();
    s.opacity = 0.33;
    var a = n.clone();
    a.color.set(16711680);
    var o = n.clone();
    o.color.set(65280);
    var u = n.clone();
    u.color.set(255);
    var h = n.clone();
    ((h.opacity = 0.25),
      t.settingsDispatcher.subscribe('color', (t) => {
        (r.color.copy(t), h.color.copy(t), s.color.copy(t));
      }),
      (T = h.clone()).color.set(16763904));
    var d = h.clone();
    d.color.set(65535);
    var p = h.clone();
    (p.color.set(16711935), n.clone().color.set(16763904));
    var f = new he(i, e);
    f.color.set(16711680);
    var y = new he(i, e);
    y.color.set(65280);
    var x = new he(i, e);
    x.color.set(255);
    var b = new he(i, e);
    b.color.set(65535);
    var w = new he(i, e);
    w.color.set(16711935);
    var _ = new he(i, e);
    _.color.set(16763904);
    var M = new he(i, e);
    M.color.set(7895160);
    var T,
      N = new he(i, e);
    (N.color.set(16763904),
      (N.opacity = 0.5),
      (T = new v({ color: new c(), depthTest: !1, depthWrite: !1, transparent: !0 })).color.set(16763904),
      (T.opacity = 0.5));
    var A = new Y(0, 0.08, 0.26, 10, 1, !1),
      E = new Z(0.125, 0.125, 0.125),
      C = new W();
    C.setAttribute('position', new z([0, 0, 0, 1, 0, 0], 3));
    var P = new Se();
    P.setPositions(new Float32Array([0, 0, 0, 1, 0, 0]));
    var I,
      R = function (t, e) {
        for (var n = new Se(), i = [], r = 0; r <= 64 * e; ++r)
          (i.push(0, Math.cos((r / 32) * Math.PI) * t, Math.sin((r / 32) * Math.PI) * t),
            i.push(0, Math.cos(((r + 1) / 32) * Math.PI) * t, Math.sin(((r + 1) / 32) * Math.PI) * t));
        return (n.setPositions(new Float32Array(i)), n);
      },
      O = {
        X: [
          [new g(A, a), [1, 0, 0], [0, 0, -Math.PI / 2], null, 'fwd'],
          [new g(A, a), [1, 0, 0], [0, 0, Math.PI / 2], null, 'bwd'],
          [new ve(P, f)],
        ],
        Y: [
          [new g(A, o), [0, 1, 0], null, null, 'fwd'],
          [new g(A, o), [0, 1, 0], [Math.PI, 0, 0], null, 'bwd'],
          [new ve(P, y), null, [0, 0, Math.PI / 2]],
        ],
        Z: [
          [new g(A, u), [0, 0, 1], [Math.PI / 2, 0, 0], null, 'fwd'],
          [new g(A, u), [0, 0, 1], [-Math.PI / 2, 0, 0], null, 'bwd'],
          [new ve(P, x), null, [0, -Math.PI / 2, 0]],
        ],
        XYZ: [[new g(new $(0.1, 0), h.clone()), [0, 0, 0], [0, 0, 0]]],
        XY: [
          [new g(new Q(0.295, 0.295), T.clone()), [0.15, 0.15, 0]],
          [new ve(P, _), [0.18, 0.3, 0], null, [0.125, 1, 1]],
          [new ve(P, _), [0.3, 0.18, 0], [0, 0, Math.PI / 2], [0.125, 1, 1]],
        ],
        YZ: [
          [new g(new Q(0.295, 0.295), d.clone()), [0, 0.15, 0.15], [0, Math.PI / 2, 0]],
          [new ve(P, b), [0, 0.18, 0.3], [0, 0, Math.PI / 2], [0.125, 1, 1]],
          [new ve(P, b), [0, 0.3, 0.18], [0, -Math.PI / 2, 0], [0.125, 1, 1]],
        ],
        XZ: [
          [new g(new Q(0.295, 0.295), p.clone()), [0.15, 0, 0.15], [-Math.PI / 2, 0, 0]],
          [new ve(P, w), [0.18, 0, 0.3], null, [0.125, 1, 1]],
          [new ve(P, w), [0.3, 0, 0.18], [0, -Math.PI / 2, 0], [0.125, 1, 1]],
        ],
      },
      k = {
        X: [[new g(new Y(0.2, 0, 1, 4, 1, !1), r), [0.6, 0, 0], [0, 0, -Math.PI / 2]]],
        Y: [[new g(new Y(0.2, 0, 1, 4, 1, !1), r), [0, 0.6, 0]]],
        Z: [[new g(new Y(0.2, 0, 1, 4, 1, !1), r), [0, 0, 0.6], [Math.PI / 2, 0, 0]]],
        XYZ: [[new g(new $(0.2, 0), r)]],
        XY: [[new g(new Q(0.4, 0.4), r), [0.2, 0.2, 0]]],
        YZ: [[new g(new Q(0.4, 0.4), r), [0, 0.2, 0.2], [0, Math.PI / 2, 0]]],
        XZ: [[new g(new Q(0.4, 0.4), r), [0.2, 0, 0.2], [-Math.PI / 2, 0, 0]]],
      },
      L = {
        START: [[new g(new $(0.01, 2), s), null, null, null, 'helper']],
        END: [[new g(new $(0.01, 2), s), null, null, null, 'helper']],
        DELTA: [
          [
            new J(((I = new W()), I.setAttribute('position', new z([0, 0, 0, 1, 1, 1], 3)), I), s),
            null,
            null,
            null,
            'helper',
          ],
        ],
        X: [[new J(C, s.clone()), [-1e3, 0, 0], null, [1e6, 1, 1], 'helper']],
        Y: [[new J(C, s.clone()), [0, -1e3, 0], [0, 0, Math.PI / 2], [1e6, 1, 1], 'helper']],
        Z: [[new J(C, s.clone()), [0, 0, -1e3], [0, -Math.PI / 2, 0], [1e6, 1, 1], 'helper']],
      },
      D = {
        X: [[new ve(R(1, 0.5), f)], [new g(new $(0.08, 0), a), [0, 0, 0.99], null, [1, 3, 1]]],
        Y: [
          [new ve(R(1, 0.5), y), null, [0, 0, -Math.PI / 2]],
          [new g(new $(0.08, 0), o), [0, 0, 0.99], null, [3, 1, 1]],
        ],
        Z: [
          [new ve(R(1, 0.5), x), null, [0, Math.PI / 2, 0]],
          [new g(new $(0.08, 0), u), [0.99, 0, 0], null, [1, 3, 1]],
        ],
        E: [
          [new ve(R(1.25, 1), N), null, [0, Math.PI / 2, 0]],
          [new g(new Y(0.03, 0, 0.15, 4, 1, !1), T), [1.17, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 0.001]],
          [new g(new Y(0.03, 0, 0.15, 4, 1, !1), T), [-1.17, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.001]],
          [new g(new Y(0.03, 0, 0.15, 4, 1, !1), T), [0, -1.17, 0], [Math.PI, 0, 0], [1, 1, 0.001]],
          [new g(new Y(0.03, 0, 0.15, 4, 1, !1), T), [0, 1.17, 0], [0, 0, 0], [1, 1, 0.001]],
        ],
        XYZE: [[new ve(R(1, 1), M), null, [0, Math.PI / 2, 0]]],
      },
      F = { AXIS: [[new J(C, s.clone()), [-1e3, 0, 0], null, [1e6, 1, 1], 'helper']] },
      B = {
        X: [[new g(new K(1, 0.1, 4, 24), r), [0, 0, 0], [0, -Math.PI / 2, -Math.PI / 2]]],
        Y: [[new g(new K(1, 0.1, 4, 24), r), [0, 0, 0], [Math.PI / 2, 0, 0]]],
        Z: [[new g(new K(1, 0.1, 4, 24), r), [0, 0, 0], [0, 0, -Math.PI / 2]]],
        E: [[new g(new K(1.25, 0.1, 2, 24), r)]],
        XYZE: [[new g(new tt(0.7, 10, 8), r)]],
      },
      U = {
        X: [
          [new g(E, a), [0.8, 0, 0], [0, 0, -Math.PI / 2]],
          [new ve(P, f), null, null, [0.8, 1, 1]],
        ],
        Y: [
          [new g(E, o), [0, 0.8, 0]],
          [new ve(P, y), null, [0, 0, Math.PI / 2], [0.8, 1, 1]],
        ],
        Z: [
          [new g(E, u), [0, 0, 0.8], [Math.PI / 2, 0, 0]],
          [new ve(P, x), null, [0, -Math.PI / 2, 0], [0.8, 1, 1]],
        ],
        XY: [
          [new g(E, T), [0.85, 0.85, 0], null, [2, 2, 0.2]],
          [new ve(P, _), [0.855, 0.98, 0], null, [0.125, 1, 1]],
          [new ve(P, _), [0.98, 0.855, 0], [0, 0, Math.PI / 2], [0.125, 1, 1]],
        ],
        YZ: [
          [new g(E, d), [0, 0.85, 0.85], null, [0.2, 2, 2]],
          [new ve(P, b), [0, 0.855, 0.98], [0, 0, Math.PI / 2], [0.125, 1, 1]],
          [new ve(P, b), [0, 0.98, 0.855], [0, -Math.PI / 2, 0], [0.125, 1, 1]],
        ],
        XZ: [
          [new g(E, p), [0.85, 0, 0.85], null, [2, 0.2, 2]],
          [new ve(P, w), [0.855, 0, 0.98], null, [0.125, 1, 1]],
          [new ve(P, w), [0.98, 0, 0.855], [0, -Math.PI / 2, 0], [0.125, 1, 1]],
        ],
        XYZX: [[new g(new Z(0.125, 0.125, 0.125), h.clone()), [1.1, 0, 0]]],
        XYZY: [[new g(new Z(0.125, 0.125, 0.125), h.clone()), [0, 1.1, 0]]],
        XYZZ: [[new g(new Z(0.125, 0.125, 0.125), h.clone()), [0, 0, 1.1]]],
      },
      V = {
        X: [[new g(new Y(0.2, 0, 0.8, 4, 1, !1), r), [0.5, 0, 0], [0, 0, -Math.PI / 2]]],
        Y: [[new g(new Y(0.2, 0, 0.8, 4, 1, !1), r), [0, 0.5, 0]]],
        Z: [[new g(new Y(0.2, 0, 0.8, 4, 1, !1), r), [0, 0, 0.5], [Math.PI / 2, 0, 0]]],
        XY: [[new g(E, r), [0.85, 0.85, 0], null, [3, 3, 0.2]]],
        YZ: [[new g(E, r), [0, 0.85, 0.85], null, [0.2, 3, 3]]],
        XZ: [[new g(E, r), [0.85, 0, 0.85], null, [3, 0.2, 3]]],
        XYZX: [[new g(new Z(0.2, 0.2, 0.2), r), [1.1, 0, 0]]],
        XYZY: [[new g(new Z(0.2, 0.2, 0.2), r), [0, 1.1, 0]]],
        XYZZ: [[new g(new Z(0.2, 0.2, 0.2), r), [0, 0, 1.1]]],
      },
      j = {
        X: [[new J(C, s.clone()), [-1e3, 0, 0], null, [1e6, 1, 1], 'helper']],
        Y: [[new J(C, s.clone()), [0, -1e3, 0], [0, 0, Math.PI / 2], [1e6, 1, 1], 'helper']],
        Z: [[new J(C, s.clone()), [0, 0, -1e3], [0, -Math.PI / 2, 0], [1e6, 1, 1], 'helper']],
      },
      H = function (t) {
        var e = new q();
        for (var n in t)
          for (var i = t[n].length; i--; ) {
            var r = new q(),
              s = t[n][i][0].clone(),
              a = t[n][i][1],
              o = t[n][i][2],
              l = t[n][i][3],
              u = t[n][i][4];
            ((s.name = n),
              (s.tag = u),
              (r.name = n),
              (r.tag = u),
              a && s.position.set(a[0], a[1], a[2]),
              o && s.rotation.set(o[0], o[1], o[2]),
              l && s.scale.set(l[0], l[1], l[2]),
              (s.renderOrder = 1 / 0),
              r.add(s),
              e.add(r));
          }
        return e;
      },
      G = new m(0, 0, 0),
      nt = new et(),
      it = new m(0, 1, 0),
      rt = new m(0, 0, 0),
      st = new S(),
      at = new X(),
      ot = new X(),
      lt = new X(),
      ut = new m(1, 0, 0),
      ht = new m(0, 1, 0),
      ct = new m(0, 0, 1);
    ((this.gizmo = {}),
      (this.picker = {}),
      (this.helper = {}),
      this.add((this.gizmo.translate = H(O))),
      this.add((this.gizmo.rotate = H(D))),
      this.add((this.gizmo.scale = H(U))),
      this.add((this.picker.translate = H(k))),
      this.add((this.picker.rotate = H(B))),
      this.add((this.picker.scale = H(V))),
      this.add((this.helper.translate = H(L))),
      this.add((this.helper.rotate = H(F))),
      this.add((this.helper.scale = H(j))),
      (this.picker.translate.visible = !1),
      (this.picker.rotate.visible = !1),
      (this.picker.scale.visible = !1),
      (this.updateMatrixWorld = function () {
        var t = this.space;
        'scale' === this.mode && (t = 'local');
        var e = 'local' === t ? this.worldQuaternion : lt;
        ((this.gizmo.translate.visible = 'translate' === this.mode),
          (this.gizmo.rotate.visible = 'rotate' === this.mode),
          (this.gizmo.scale.visible = 'scale' === this.mode),
          (this.helper.translate.visible = 'translate' === this.mode),
          (this.helper.rotate.visible = 'rotate' === this.mode),
          (this.helper.scale.visible = 'scale' === this.mode));
        var n = [];
        n = (n = (n = n.concat(this.picker[this.mode].children)).concat(this.gizmo[this.mode].children)).concat(
          this.helper[this.mode].children
        );
        for (var i = 0; i < n.length; i++) {
          var r = n[i];
          ((r.visible = !0), r.rotation.set(0, 0, 0), r.position.copy(this.worldPosition));
          let t = this.camera.getProjectionCompensatingScale(this.worldPosition.distanceTo(this.camera.position));
          if ((r.scale.set(1, 1, 1).multiplyScalar(t * this.size * 5), 'helper' === r.tag)) {
            ((r.visible = !1),
              'AXIS' === r.name
                ? (r.position.copy(this.worldPositionStart),
                  (r.visible = !!this.axis),
                  'X' === this.axis &&
                    (at.setFromEuler(nt.set(0, 0, 0)),
                    r.quaternion.copy(e).multiply(at),
                    Math.abs(it.copy(ut).applyQuaternion(e).dot(this.eye)) > 0.9 && (r.visible = !1)),
                  'Y' === this.axis &&
                    (at.setFromEuler(nt.set(0, 0, Math.PI / 2)),
                    r.quaternion.copy(e).multiply(at),
                    Math.abs(it.copy(ht).applyQuaternion(e).dot(this.eye)) > 0.9 && (r.visible = !1)),
                  'Z' === this.axis &&
                    (at.setFromEuler(nt.set(0, Math.PI / 2, 0)),
                    r.quaternion.copy(e).multiply(at),
                    Math.abs(it.copy(ct).applyQuaternion(e).dot(this.eye)) > 0.9 && (r.visible = !1)),
                  'XYZE' === this.axis &&
                    (at.setFromEuler(nt.set(0, Math.PI / 2, 0)),
                    it.copy(this.rotationAxis),
                    r.quaternion.setFromRotationMatrix(st.lookAt(rt, it, ht)),
                    r.quaternion.multiply(at),
                    (r.visible = this.dragging)),
                  'E' === this.axis && (r.visible = !1))
                : 'START' === r.name
                  ? (r.position.copy(this.worldPositionStart), (r.visible = this.dragging))
                  : 'END' === r.name
                    ? (r.position.copy(this.worldPosition), (r.visible = this.dragging))
                    : 'DELTA' === r.name
                      ? (r.position.copy(this.worldPositionStart),
                        r.quaternion.copy(this.worldQuaternionStart),
                        G.set(1e-10, 1e-10, 1e-10)
                          .add(this.worldPositionStart)
                          .sub(this.worldPosition)
                          .multiplyScalar(-1),
                        G.applyQuaternion(this.worldQuaternionStart.clone().invert()),
                        r.scale.copy(G),
                        (r.visible = this.dragging))
                      : (r.quaternion.copy(e),
                        this.dragging ? r.position.copy(this.worldPositionStart) : r.position.copy(this.worldPosition),
                        this.axis && (r.visible = -1 !== this.axis.search(r.name))));
            continue;
          }
          if ((r.quaternion.copy(e), 'translate' === this.mode || 'scale' === this.mode)) {
            var s = 0.99;
            (('X' !== r.name && 'XYZX' !== r.name) ||
              (Math.abs(it.copy(ut).applyQuaternion(e).dot(this.eye)) > s &&
                (r.scale.set(1e-10, 1e-10, 1e-10), (r.visible = !1))),
              ('Y' !== r.name && 'XYZY' !== r.name) ||
                (Math.abs(it.copy(ht).applyQuaternion(e).dot(this.eye)) > s &&
                  (r.scale.set(1e-10, 1e-10, 1e-10), (r.visible = !1))),
              ('Z' !== r.name && 'XYZZ' !== r.name) ||
                (Math.abs(it.copy(ct).applyQuaternion(e).dot(this.eye)) > s &&
                  (r.scale.set(1e-10, 1e-10, 1e-10), (r.visible = !1))),
              'XY' === r.name &&
                Math.abs(it.copy(ct).applyQuaternion(e).dot(this.eye)) < 0.2 &&
                (r.scale.set(1e-10, 1e-10, 1e-10), (r.visible = !1)),
              'YZ' === r.name &&
                Math.abs(it.copy(ut).applyQuaternion(e).dot(this.eye)) < 0.2 &&
                (r.scale.set(1e-10, 1e-10, 1e-10), (r.visible = !1)),
              'XZ' === r.name &&
                Math.abs(it.copy(ht).applyQuaternion(e).dot(this.eye)) < 0.2 &&
                (r.scale.set(1e-10, 1e-10, 1e-10), (r.visible = !1)),
              -1 !== r.name.search('X') &&
                (it.copy(ut).applyQuaternion(e).dot(this.eye) < 0
                  ? 'fwd' === r.tag
                    ? (r.visible = !1)
                    : ((r.scale.x *= -1),
                      r.children[0] instanceof ve &&
                        (-1 === r.name.search('Y') ? (r.scale.y *= -1) : (r.scale.z *= -1)))
                  : 'bwd' === r.tag && (r.visible = !1)),
              -1 !== r.name.search('Y') &&
                (it.copy(ht).applyQuaternion(e).dot(this.eye) < 0
                  ? 'fwd' === r.tag
                    ? (r.visible = !1)
                    : ((r.scale.y *= -1),
                      r.children[0] instanceof ve &&
                        (-1 === r.name.search('X') ? (r.scale.x *= -1) : (r.scale.z *= -1)))
                  : 'bwd' === r.tag && (r.visible = !1)),
              -1 !== r.name.search('Z') &&
                (it.copy(ct).applyQuaternion(e).dot(this.eye) < 0
                  ? 'fwd' === r.tag
                    ? (r.visible = !1)
                    : ((r.scale.z *= -1),
                      r.children[0] instanceof ve &&
                        (-1 === r.name.search('X') ? (r.scale.x *= -1) : (r.scale.y *= -1)))
                  : 'bwd' === r.tag && (r.visible = !1)));
          } else
            'rotate' === this.mode &&
              (ot.copy(e),
              it.copy(this.eye).applyQuaternion(at.copy(e).invert()),
              -1 !== r.name.search('E') && r.quaternion.setFromRotationMatrix(st.lookAt(this.eye, rt, ht)),
              'X' === r.name &&
                (at.setFromAxisAngle(ut, Math.atan2(-it.y, it.z)),
                at.multiplyQuaternions(ot, at),
                r.quaternion.copy(at)),
              'Y' === r.name &&
                (at.setFromAxisAngle(ht, Math.atan2(it.x, it.z)),
                at.multiplyQuaternions(ot, at),
                r.quaternion.copy(at)),
              'Z' === r.name &&
                (at.setFromAxisAngle(ct, Math.atan2(it.y, it.x)),
                at.multiplyQuaternions(ot, at),
                r.quaternion.copy(at)));
          ((r.visible = r.visible && (-1 === r.name.indexOf('X') || this.showX)),
            (r.visible = r.visible && (-1 === r.name.indexOf('Y') || this.showY)),
            (r.visible = r.visible && (-1 === r.name.indexOf('Z') || this.showZ)),
            (r.visible = r.visible && (-1 === r.name.indexOf('E') || (this.showX && this.showY && this.showZ))));
          const a = r.children[0].material;
          ((a._opacity = a._opacity || a.opacity),
            (a._color = a._color || a.color.clone()),
            a.color.copy(a._color),
            (a.opacity = a._opacity),
            this.enabled
              ? this.axis &&
                (r.name === this.axis ||
                this.axis.split('').some(function (t) {
                  return r.name === t;
                })
                  ? ((a.opacity = 1), a.color.lerp(new c(1, 1, 1), 0.5))
                  : ((a.opacity *= 0.25), a.color.lerp(new c(1, 1, 1), 0.5)))
              : ((a.opacity *= 0.5), a.color.lerp(new c(1, 1, 1), 0.5)));
        }
        q.prototype.updateMatrixWorld.call(this);
      }));
  }
}
class Zd extends g {
  isTransformControlsPlane = !0;
  constructor(t) {
    const e = new v({
      color: t.settingsDispatcher.settings.color,
      visible: !1,
      wireframe: !0,
      side: l,
      transparent: !0,
      opacity: 0.1,
      toneMapped: !1,
    });
    (t.settingsDispatcher.subscribe('color', (t) => e.color.copy(t)),
      super(new Q(1e5, 1e5, 2, 2), e),
      (this.type = 'TransformControlsPlane'));
    var n = new m(1, 0, 0),
      i = new m(0, 1, 0),
      r = new m(0, 0, 1),
      s = new m(),
      a = new m(),
      o = new m(),
      u = new S(),
      h = new X();
    this.updateMatrixWorld = function () {
      var t = this.space;
      switch (
        (this.position.copy(this.worldPosition),
        'scale' === this.mode && (t = 'local'),
        n.set(1, 0, 0).applyQuaternion('local' === t ? this.worldQuaternion : h),
        i.set(0, 1, 0).applyQuaternion('local' === t ? this.worldQuaternion : h),
        r.set(0, 0, 1).applyQuaternion('local' === t ? this.worldQuaternion : h),
        o.copy(i),
        this.mode)
      ) {
        case 'translate':
        case 'scale':
          switch (this.axis) {
            case 'X':
              (o.copy(this.eye).cross(n), a.copy(n).cross(o));
              break;
            case 'Y':
              (o.copy(this.eye).cross(i), a.copy(i).cross(o));
              break;
            case 'Z':
              (o.copy(this.eye).cross(r), a.copy(r).cross(o));
              break;
            case 'XY':
              a.copy(r);
              break;
            case 'YZ':
              a.copy(n);
              break;
            case 'XZ':
              (o.copy(r), a.copy(i));
              break;
            case 'XYZ':
            case 'E':
              a.set(0, 0, 0);
          }
          break;
        default:
          a.set(0, 0, 0);
      }
      (0 === a.length()
        ? this.quaternion.copy(this.cameraQuaternion)
        : (u.lookAt(s.set(0, 0, 0), a, o), this.quaternion.setFromRotationMatrix(u)),
        q.prototype.updateMatrixWorld.call(this));
    };
  }
}
class $d {
  set inputsEnabled(t) {
    this.enabled = t;
  }
  get inputsEnabled() {
    return this.enabled;
  }
  onCancelled;
  cancel() {
    this.onCancelled && this.onCancelled();
  }
  restart() {
    ((this.enabled = !1), (this.enabled = !0));
  }
}
class Qd extends $d {
  _api;
  transformControls;
  get name() {
    return 'entityTransform';
  }
  constructor(t) {
    (super(), (this._api = t));
  }
  setMove() {
    this.transformControls && this.transformControls.setMode('translate');
  }
  setRotate() {
    this.transformControls && this.transformControls.setMode('rotate');
  }
  setScale() {
    this.transformControls && this.transformControls.setMode('scale');
  }
  get enabled() {
    return !!this.transformControls;
  }
  set enabled(t) {
    t ? this.enable() : this.disable();
  }
  enable() {
    let t;
    this._api.toolManager.tools.picking.enabled = !0;
    const e = [];
    ((this.transformControls = new Xd(this._api)),
      this.transformControls.addEventListener('change', () => this._api.renderingManager.redraw()),
      this.transformControls.addEventListener('dragging-changed', (n) => {
        n.value
          ? this._api.eventDispatcher.dragStart(this)
          : (this._api.eventDispatcher.dragEnd(this), t.setEntityTransform(e[0].userData.entityId, e[0].matrix));
      }),
      this.transformControls.addEventListener('objectChange', (n) => {
        t.expandBoundingBox(e[0]);
        for (const t of e)
          t !== e[0] &&
            (t.matrixWorld.copy(e[0].matrixWorld),
            t.matrix.copy(e[0].matrix),
            t.position.copy(e[0].position),
            t.quaternion.copy(e[0].quaternion),
            t.scale.copy(e[0].scale));
      }),
      this._api.eventDispatcher.subscribe('pick', (n) => {
        if (void 0 === n.detail.id)
          return (
            e.length > 0 && (e[0].matrixAutoUpdate = !1),
            (e.length = 0),
            this.transformControls.detach(),
            void this._api.scene.remove(this.transformControls)
          );
        ((t = this._api.models.get(n.detail.modelId)),
          (e.length = 0),
          t.root.traverse((t) => {
            t.userData.entityId === n.detail.id && e.push(t);
          }),
          0 !== e.length &&
            ((e[0].matrixAutoUpdate = !0),
            this.transformControls.attach(e[0]),
            this.transformControls.parent || this._api.scene.add(this.transformControls)));
      }),
      this._api.camera.subscribe(() => {
        this.transformControls &&
          this.transformControls.object &&
          (this.transformControls.object.parent ||
            (this.transformControls.detach(), this._api.scene.remove(this.transformControls)));
      }));
  }
  disable() {
    this.transformControls &&
      (this.transformControls.detach(),
      this._api.scene.remove(this.transformControls),
      this.transformControls.dispose(),
      (this.transformControls = void 0));
  }
}
class Jd {
  settings;
  listeners = new Map();
  subscribe(t, e) {
    let n = this.listeners.get(t);
    (n || ((n = []), this.listeners.set(t, n)), n.push(e));
  }
  unsubscribe(t, e) {
    const n = this.listeners.get(t);
    if (!n) return;
    const i = n.indexOf(e);
    -1 !== i && n.splice(i, 1);
  }
  constructor(t) {
    this.settings = new Proxy(t, this);
  }
  set(t, e, n) {
    t[e] = n;
    const i = this.listeners.get(e);
    if (i) for (const t of i) t(n);
    return !0;
  }
}
class Kd {
  constructor() {
    ((this.isPass = !0), (this.enabled = !0), (this.needsSwap = !0), (this.clear = !1), (this.renderToScreen = !1));
  }
  setSize() {}
  render() {
    console.error('THREE.Pass: .render() must be implemented in derived pass.');
  }
  dispose() {}
}
new nt(-1, 1, 1, -1, 0, 1);
new (class extends W {
  constructor() {
    (super(),
      this.setAttribute('position', new z([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)),
      this.setAttribute('uv', new z([0, 2, 0, 0, 2, 0], 2)));
  }
})();
class tp extends Kd {
  constructor(t, e, n = null, i = null, r = null) {
    (super(),
      (this.scene = t),
      (this.camera = e),
      (this.overrideMaterial = n),
      (this.clearColor = i),
      (this.clearAlpha = r),
      (this.clear = !0),
      (this.clearDepth = !1),
      (this.needsSwap = !1),
      (this._oldClearColor = new c()));
  }
  render(t, e, n) {
    const i = t.autoClear;
    let r, s;
    ((t.autoClear = !1),
      null !== this.overrideMaterial &&
        ((s = this.scene.overrideMaterial), (this.scene.overrideMaterial = this.overrideMaterial)),
      null !== this.clearColor &&
        (t.getClearColor(this._oldClearColor), t.setClearColor(this.clearColor, t.getClearAlpha())),
      null !== this.clearAlpha && ((r = t.getClearAlpha()), t.setClearAlpha(this.clearAlpha)),
      1 == this.clearDepth && t.clearDepth(),
      t.setRenderTarget(this.renderToScreen ? null : n),
      !0 === this.clear && t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil),
      t.render(this.scene, this.camera),
      null !== this.clearColor && t.setClearColor(this._oldClearColor),
      null !== this.clearAlpha && t.setClearAlpha(r),
      null !== this.overrideMaterial && (this.scene.overrideMaterial = s),
      (t.autoClear = i));
  }
}
const ep = 15,
  np = 2,
  ip = 1;
class rp extends g {
  constructor(t) {
    const e = t ? new ap() : new sp();
    (super(new Q(0, 0), e),
      (this.renderOrder = 1 / 0),
      (this.onBeforeRender = (t) => {
        ((e.depthFunc = Qt), t.getSize(e.resolution));
      }));
  }
  updateMatrixWorld() {
    this.matrixWorld.makeTranslation(this.position);
  }
  dispose() {
    (this.geometry.dispose(), this.material.dispose());
  }
}
class sp extends i {
  resolution;
  constructor() {
    const t = new d();
    (super({
      depthWrite: !1,
      depthTest: !1,
      transparent: !0,
      uniforms: { resolution: { value: t }, size: { value: ep }, thickness: { value: np }, opacity: { value: ip } },
      vertexShader:
        '\n\t\t\t\tuniform float pixelRatio;\n\t\t\t\tuniform float size;\n\t\t\t\tuniform float thickness;\n\t\t\t\tuniform vec2 resolution;\n\t\t\t\tvarying vec2 vUv;\n\n\t\t\t\tvoid main() {\n\t\t\t\t\tvUv = uv;\n\n\t\t\t\t\tfloat aspect = resolution.x / resolution.y;\n\t\t\t\t\tvec2 offset = uv * 2.0 - vec2( 1.0 );\n\t\t\t\t\toffset.y *= aspect;\n\n\t\t\t\t\tvec4 screenPoint = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n\t\t\t\t\tscreenPoint.xy += offset * ( size + thickness ) * screenPoint.w / resolution.x;\n\n\t\t\t\t\tgl_Position = screenPoint;\n\n\t\t\t\t}\n\t\t\t',
      fragmentShader:
        '\n\t\t\t\tuniform float size;\n\t\t\t\tuniform float thickness;\n\t\t\t\tuniform float opacity;\n\n\t\t\t\tvarying vec2 vUv;\n\t\t\t\tvoid main() {\n\t\t\t\t\tfloat ht = 0.5 * thickness;\n\t\t\t\t\tfloat planeDim = size + thickness;\n\t\t\t\t\tfloat offset = ( planeDim - ht - 2.0 ) / planeDim;\n\t\t\t\t\tfloat texelThickness = ht / planeDim;\n\n\t\t\t\t\tvec2 r = vUv * 2.0 - vec2( 1.0 );\n\t\t\t\t\tfloat dist = abs( length( r ) - offset );\n\t\t\t\t\tfloat fw = fwidth( dist ) * 0.5;\n\t\t\t\t\tfloat a = smoothstep( texelThickness - fw, texelThickness + fw, dist );\n\n\t\t\t\t\tgl_FragColor = vec4( 1, 1, 1, opacity * ( 1.0 - a ) );\n\t\t\t\t}\n\t\t\t',
    }),
      (this.resolution = t));
  }
}
class ap extends st {
  resolution = new d();
  constructor() {
    (super(), (this.depthWrite = !1), (this.depthTest = !1), (this.transparent = !0), this.color.set(16711680));
    const t = [
        at(this.resolution).label('resolution'),
        at(ep).label('size'),
        at(np).label('thickness'),
        at(ip).label('opacity'),
      ],
      e = ot(
        '\n\t\t\tfn mainPosition(\n\t\t\t\tposition: vec4<f32>,\n\t\t\t\tuv: vec2<f32>,\n\t\t\t\tmodelViewMatrix: mat4x4<f32>\n\t\t\t) -> vec4<f32> {\n\t\t\t\t// PivotNodeMaterial Vertex Shader\n\t\t\t\t\n\t\t\t\tvar U = object;\n\t\t\t\t\n\t\t\t\tvaryings.vUv = uv;\n\t\t\t\t\n\t\t\t\tvar aspect = U.resolution.x / U.resolution.y;\n\t\t\t\tvar offset: vec2<f32> = uv * 2 - 1;\n\t\t\t\toffset.y *= aspect;\n\t\t\t\t\n\t\t\t\tvar screenPoint: vec4<f32> = render.cameraProjectionMatrix * modelViewMatrix * position;\n\t\t\t\tscreenPoint += vec4(offset * (U.size + U.thickness) * screenPoint.w / U.resolution.x, 0, 0);\n\t\t\t\t\n\t\t\t\treturn screenPoint;\n\t\t\t}\n\t\t',
        [...t, lt]
      );
    this.vertexNode = e({ position: ut('position', ht.VECTOR3), uv: ut('uv', ht.VECTOR2), modelViewMatrix: dt });
    const n = ot(
      '\n\t\t\tfn mainColor(vUv: vec2<f32>) -> vec4<f32> {\n\t\t\t\t// PivotNodeMaterial Fragment Shader\n\t\t\t\t\n\t\t\t\tvar U = object;\n\t\t\t\t\n\t\t\t\tvar ht: f32 = 0.5 * U.thickness;\n\t\t\t\tvar planeDim: f32 = U.size + U.thickness;\n\t\t\t\tvar offset: f32 = (planeDim - ht - 2) / planeDim;\n\t\t\t\tvar texelThickness: f32 = ht / planeDim;\n\n\t\t\t\tvar r: vec2<f32> = vUv * 2.0 - vec2(1);\n\t\t\t\tvar dist: f32 = abs(length(r) - offset);\n\t\t\t\tvar fw: f32 = fwidth(dist) * 0.5;\n\t\t\t\tvar a: f32 = smoothstep(texelThickness - fw, texelThickness + fw, dist);\n\n\t\t\t\treturn vec4(1, 1, 1, U.opacity * (1 - a));\n\t\t\t}\n\t\t',
      [...t]
    );
    this.colorNode = n({ vUv: pt(ft(), 'vUv') });
  }
}
class op extends $d {
  _pivotPoint;
  _renderPass;
  get mouseButton() {
    return this.observableOptions.button;
  }
  set mouseButton(t) {
    this.observableOptions.button = t;
  }
  get touchCount() {
    return this.observableOptions.touchCount;
  }
  set touchCount(t) {
    this.observableOptions.touchCount = t;
  }
  observableOptions = { button: 0, touchCount: 1 };
  createPivotPoint(t) {
    ((this._pivotPoint = new rp(t)), this._pivotPoint.scale.setScalar(0.25));
  }
  updatePivotPoint(t) {
    (this._pivotPoint.position.copy(t), this._pivotPoint.updateMatrixWorld(), (this._pivotPoint.visible = !0));
  }
  createRenderPass(t, e) {
    ((this._renderPass = new tp(new it(), t)),
      (this._renderPass.clear = !1),
      e.addPassAfterAntialiasing(this._renderPass));
  }
}
class lp extends op {
  _api;
  _currentAlignmentDirection = new Ht();
  _currentAlignmentPoint;
  _currentLineSegmentId = 0;
  _centerMarker;
  _alignmentMarker;
  _crossSectionEnabled = !1;
  _panSpeed;
  _panDragHandle = null;
  _verticalPanDragHandle = null;
  _panDragObservable;
  _verticalPanDragObservable;
  _previousEvent;
  EPS = 0.02;
  rotationSpeed = new qt(0.003, 0.007);
  _orbitDragHandle = null;
  _orbitDragObservable;
  _offset = new Gt();
  _originalPosition;
  _originalDirection;
  _originalUp;
  _rotationPoint;
  calculatingRotationPoint;
  _startEvent;
  _verticalPanOnly = !0;
  _viewDirectionBeforeOrbit;
  constructor(t) {
    (super(),
      (this._api = t),
      (this._panDragObservable = t.inputHandler.createDragObservable(
        { button: 2 },
        (t) => this.panDownCallback(t),
        (t) => this.panMoveCallback(t),
        (t) => this.panUpCallback(t)
      )),
      (this._verticalPanDragObservable = t.inputHandler.createDragObservable(
        { button: 1 },
        (t) => this.panDownCallback(t),
        (t) => this.panMoveCallback(t),
        (t) => this.panUpCallback(t)
      )),
      (this._orbitDragObservable = t.inputHandler.createDragObservable(
        { button: 0 },
        (t) => this.orbitDownCallback(t),
        (t) => this.orbitMoveCallback(t),
        (t) => this.orbitUpCallback(t)
      )),
      this._renderPass || this.createRenderPass(this._api.camera, this._api.renderingManager.composer));
  }
  get enabled() {
    return !!this._verticalPanDragHandle && !!this._orbitDragHandle;
  }
  get lookingBackwards() {
    const t = (t) => Vt.down.clone().applyQuaternion(t);
    return t(this._api.camera.quaternion).dot(t(this._currentAlignmentDirection)) < 0;
  }
  set verticalPanOnly(t) {
    this._verticalPanOnly = t;
  }
  get verticalPanOnly() {
    return this._verticalPanOnly;
  }
  set speed(t) {
    let e;
    e = t
      ? this._api.camera.position.distanceTo(t)
      : Xt.getDistanceToNearestModel(this._api.camera.position, this._api.models, 10, 1e3);
    const n = 2 * this._api.camera.getViewWorldSize(e);
    this._panSpeed = n / Math.max(this._api.container.clientWidth, this._api.container.clientHeight);
  }
  async panDownCallback(t) {
    const e = await this._api.picker.pickForNavigation(new qt(t.x, t.y));
    return ((this.speed = e ?? null), (this._previousEvent = t), t);
  }
  panMoveCallback = (() => (t) => {
    const e = new Gt(),
      n = new Gt(),
      i = t.screenX - this._previousEvent.screenX,
      r = t.screenY - this._previousEvent.screenY,
      s = this.verticalPanOnly;
    return (
      e.copy(Vt.forward),
      s || n.copy(Vt.right),
      e.applyQuaternion(this._currentAlignmentDirection),
      s || n.applyQuaternion(this._currentAlignmentDirection),
      e.multiplyScalar(r * this._panSpeed),
      s || n.multiplyScalar(-i * (this.lookingBackwards ? -this._panSpeed : this._panSpeed)),
      this._api.camera.position.add(n).add(e),
      this._centerMarker.position.add(n).add(e),
      this._api.camera.callListeners(),
      (this._previousEvent = t),
      t
    );
  })();
  panUpCallback(t) {
    return (this._api.renderingManager.redraw(), t);
  }
  orbitDownCallback(t) {
    return (
      this._crossSectionEnabled ||
        ((this._viewDirectionBeforeOrbit = this._api.camera.quaternion.clone()),
        (this._startEvent = t),
        (this._rotationPoint = void 0)),
      t
    );
  }
  async orbitMoveCallback(t) {
    if (!this._crossSectionEnabled) {
      if (this.calculatingRotationPoint) return;
      this._rotationPoint ||
        ((this.calculatingRotationPoint = !0),
        (this._rotationPoint = this._centerMarker.position),
        this.updateOriginalCamera(),
        (this.calculatingRotationPoint = !1));
      const e = new qt(t.screenX - this._startEvent.screenX, t.screenY - this._startEvent.screenY),
        n = (function (t, e, n) {
          let i;
          return (
            (i =
              Math.abs(t.x) < 0.002 && Math.abs(t.y) < 0.002
                ? t.z > 0
                  ? Math.PI + ae(e)
                  : ae(e)
                : Math.atan2(t.y, t.x)),
            n || (n = new d()),
            n.set(Math.acos(t.z), i)
          );
        })(this._originalDirection, this._originalUp);
      (this.translateCamera(e, n), this._api.camera.callListeners());
    }
  }
  orbitUpCallback(t) {
    return (
      this._crossSectionEnabled ||
        (this._viewDirectionBeforeOrbit.multiplyQuaternions(
          this._api.camera.quaternion,
          this._viewDirectionBeforeOrbit.invert()
        ),
        (this._viewDirectionBeforeOrbit = new Ht()),
        (this._rotationPoint = void 0)),
      t
    );
  }
  translateCamera(t, e) {
    ((e.x = Math.max(this.EPS, Math.min(e.x + t.y * this.rotationSpeed.y, Math.PI - this.EPS))),
      (e.y -= t.x * this.rotationSpeed.x),
      this._api.camera.rotateSpherical(this._rotationPoint, this._offset, e));
  }
  updateOriginalCamera = (() => {
    this._originalUp = new Gt();
    const t = new Gt();
    return () => {
      ((this._originalDirection = this._api.camera.getWorldDirection(new Gt())),
        (this._originalPosition = this._api.camera.position.clone()),
        this._originalUp.copy(Vt.forward),
        t.copy(Vt.right),
        this._originalUp.applyQuaternion(this._api.camera.quaternion),
        t.applyQuaternion(this._api.camera.quaternion));
      const e = new Gt().copy(this._rotationPoint).sub(this._originalPosition),
        n = this._originalDirection;
      this._offset.set(e.dot(t), e.dot(n), e.dot(this._originalUp));
    };
  })();
}
const up = (t) => {
  return (
    (e = () => {
      const e = t.now();
      return (function (t, e) {
        return (void 0 === t && (t = 0), void 0 === e && (e = gd), t < 0 && (t = 0), Vd(t, t, e));
      })(0, t).pipe(Bd(() => t.now() - e));
    }),
    new It(function (t) {
      zd(e()).subscribe(t);
    })
  );
  var e;
};
var hp,
  cp =
    'undefined' != typeof globalThis
      ? globalThis
      : 'undefined' != typeof window
        ? window
        : 'undefined' != typeof global
          ? global
          : 'undefined' != typeof self
            ? self
            : {},
  dp = {};
var pp,
  fp,
  mp =
    (hp ||
      ((hp = 1),
      (pp = dp),
      Object.defineProperty(pp, '__esModule', { value: !0 }),
      ((fp = pp.Key || (pp.Key = {})).Unidentified = 'Unidentified'),
      (fp.Alt = 'Alt'),
      (fp.AltGraph = 'AltGraph'),
      (fp.CapsLock = 'CapsLock'),
      (fp.Control = 'Control'),
      (fp.Fn = 'Fn'),
      (fp.FnLock = 'FnLock'),
      (fp.Hyper = 'Hyper'),
      (fp.Meta = 'Meta'),
      (fp.NumLock = 'NumLock'),
      (fp.ScrollLock = 'ScrollLock'),
      (fp.Shift = 'Shift'),
      (fp.Super = 'Super'),
      (fp.Symbol = 'Symbol'),
      (fp.SymbolLock = 'SymbolLock'),
      (fp.Enter = 'Enter'),
      (fp.Tab = 'Tab'),
      (fp.ArrowDown = 'ArrowDown'),
      (fp.ArrowLeft = 'ArrowLeft'),
      (fp.ArrowRight = 'ArrowRight'),
      (fp.ArrowUp = 'ArrowUp'),
      (fp.End = 'End'),
      (fp.Home = 'Home'),
      (fp.PageDown = 'PageDown'),
      (fp.PageUp = 'PageUp'),
      (fp.Backspace = 'Backspace'),
      (fp.Clear = 'Clear'),
      (fp.Copy = 'Copy'),
      (fp.CrSel = 'CrSel'),
      (fp.Cut = 'Cut'),
      (fp.Delete = 'Delete'),
      (fp.EraseEof = 'EraseEof'),
      (fp.ExSel = 'ExSel'),
      (fp.Insert = 'Insert'),
      (fp.Paste = 'Paste'),
      (fp.Redo = 'Redo'),
      (fp.Undo = 'Undo'),
      (fp.Accept = 'Accept'),
      (fp.Again = 'Again'),
      (fp.Attn = 'Attn'),
      (fp.Cancel = 'Cancel'),
      (fp.ContextMenu = 'ContextMenu'),
      (fp.Escape = 'Escape'),
      (fp.Execute = 'Execute'),
      (fp.Find = 'Find'),
      (fp.Finish = 'Finish'),
      (fp.Help = 'Help'),
      (fp.Pause = 'Pause'),
      (fp.Play = 'Play'),
      (fp.Props = 'Props'),
      (fp.Select = 'Select'),
      (fp.ZoomIn = 'ZoomIn'),
      (fp.ZoomOut = 'ZoomOut'),
      (fp.BrightnessDown = 'BrightnessDown'),
      (fp.BrightnessUp = 'BrightnessUp'),
      (fp.Eject = 'Eject'),
      (fp.LogOff = 'LogOff'),
      (fp.Power = 'Power'),
      (fp.PowerOff = 'PowerOff'),
      (fp.PrintScreen = 'PrintScreen'),
      (fp.Hibernate = 'Hibernate'),
      (fp.Standby = 'Standby'),
      (fp.WakeUp = 'WakeUp'),
      (fp.AllCandidates = 'AllCandidates'),
      (fp.Alphanumeric = 'Alphanumeric'),
      (fp.CodeInput = 'CodeInput'),
      (fp.Compose = 'Compose'),
      (fp.Convert = 'Convert'),
      (fp.Dead = 'Dead'),
      (fp.FinalMode = 'FinalMode'),
      (fp.GroupFirst = 'GroupFirst'),
      (fp.GroupLast = 'GroupLast'),
      (fp.GroupNext = 'GroupNext'),
      (fp.GroupPrevious = 'GroupPrevious'),
      (fp.ModeChange = 'ModeChange'),
      (fp.NextCandidate = 'NextCandidate'),
      (fp.NonConvert = 'NonConvert'),
      (fp.PreviousCandidate = 'PreviousCandidate'),
      (fp.Process = 'Process'),
      (fp.SingleCandidate = 'SingleCandidate'),
      (fp.HangulMode = 'HangulMode'),
      (fp.HanjaMode = 'HanjaMode'),
      (fp.JunjaMode = 'JunjaMode'),
      (fp.Eisu = 'Eisu'),
      (fp.Hankaku = 'Hankaku'),
      (fp.Hiragana = 'Hiragana'),
      (fp.HiraganaKatakana = 'HiraganaKatakana'),
      (fp.KanaMode = 'KanaMode'),
      (fp.KanjiMode = 'KanjiMode'),
      (fp.Katakana = 'Katakana'),
      (fp.Romaji = 'Romaji'),
      (fp.Zenkaku = 'Zenkaku'),
      (fp.ZenkakuHanaku = 'ZenkakuHanaku'),
      (fp.F1 = 'F1'),
      (fp.F2 = 'F2'),
      (fp.F3 = 'F3'),
      (fp.F4 = 'F4'),
      (fp.F5 = 'F5'),
      (fp.F6 = 'F6'),
      (fp.F7 = 'F7'),
      (fp.F8 = 'F8'),
      (fp.F9 = 'F9'),
      (fp.F10 = 'F10'),
      (fp.F11 = 'F11'),
      (fp.F12 = 'F12'),
      (fp.F13 = 'F13'),
      (fp.F14 = 'F14'),
      (fp.F15 = 'F15'),
      (fp.F16 = 'F16'),
      (fp.F17 = 'F17'),
      (fp.F18 = 'F18'),
      (fp.F19 = 'F19'),
      (fp.F20 = 'F20'),
      (fp.Soft1 = 'Soft1'),
      (fp.Soft2 = 'Soft2'),
      (fp.Soft3 = 'Soft3'),
      (fp.Soft4 = 'Soft4'),
      (fp.AppSwitch = 'AppSwitch'),
      (fp.Call = 'Call'),
      (fp.Camera = 'Camera'),
      (fp.CameraFocus = 'CameraFocus'),
      (fp.EndCall = 'EndCall'),
      (fp.GoBack = 'GoBack'),
      (fp.GoHome = 'GoHome'),
      (fp.HeadsetHook = 'HeadsetHook'),
      (fp.LastNumberRedial = 'LastNumberRedial'),
      (fp.Notification = 'Notification'),
      (fp.MannerMode = 'MannerMode'),
      (fp.VoiceDial = 'VoiceDial'),
      (fp.ChannelDown = 'ChannelDown'),
      (fp.ChannelUp = 'ChannelUp'),
      (fp.MediaFastForward = 'MediaFastForward'),
      (fp.MediaPause = 'MediaPause'),
      (fp.MediaPlay = 'MediaPlay'),
      (fp.MediaPlayPause = 'MediaPlayPause'),
      (fp.MediaRecord = 'MediaRecord'),
      (fp.MediaRewind = 'MediaRewind'),
      (fp.MediaStop = 'MediaStop'),
      (fp.MediaTrackNext = 'MediaTrackNext'),
      (fp.MediaTrackPrevious = 'MediaTrackPrevious'),
      (fp.AudioBalanceLeft = 'AudioBalanceLeft'),
      (fp.AudioBalanceRight = 'AudioBalanceRight'),
      (fp.AudioBassDown = 'AudioBassDown'),
      (fp.AudioBassBoostDown = 'AudioBassBoostDown'),
      (fp.AudioBassBoostToggle = 'AudioBassBoostToggle'),
      (fp.AudioBassBoostUp = 'AudioBassBoostUp'),
      (fp.AudioBassUp = 'AudioBassUp'),
      (fp.AudioFaderFront = 'AudioFaderFront'),
      (fp.AudioFaderRear = 'AudioFaderRear'),
      (fp.AudioSurroundModeNext = 'AudioSurroundModeNext'),
      (fp.AudioTrebleDown = 'AudioTrebleDown'),
      (fp.AudioTrebleUp = 'AudioTrebleUp'),
      (fp.AudioVolumeDown = 'AudioVolumeDown'),
      (fp.AudioVolumeMute = 'AudioVolumeMute'),
      (fp.AudioVolumeUp = 'AudioVolumeUp'),
      (fp.MicrophoneToggle = 'MicrophoneToggle'),
      (fp.MicrophoneVolumeDown = 'MicrophoneVolumeDown'),
      (fp.MicrophoneVolumeMute = 'MicrophoneVolumeMute'),
      (fp.MicrophoneVolumeUp = 'MicrophoneVolumeUp'),
      (fp.TV = 'TV'),
      (fp.TV3DMode = 'TV3DMode'),
      (fp.TVAntennaCable = 'TVAntennaCable'),
      (fp.TVAudioDescription = 'TVAudioDescription'),
      (fp.TVAudioDescriptionMixDown = 'TVAudioDescriptionMixDown'),
      (fp.TVAudioDescriptionMixUp = 'TVAudioDescriptionMixUp'),
      (fp.TVContentsMenu = 'TVContentsMenu'),
      (fp.TVDataService = 'TVDataService'),
      (fp.TVInput = 'TVInput'),
      (fp.TVInputComponent1 = 'TVInputComponent1'),
      (fp.TVInputComponent2 = 'TVInputComponent2'),
      (fp.TVInputComposite1 = 'TVInputComposite1'),
      (fp.TVInputComposite2 = 'TVInputComposite2'),
      (fp.TVInputHDMI1 = 'TVInputHDMI1'),
      (fp.TVInputHDMI2 = 'TVInputHDMI2'),
      (fp.TVInputHDMI3 = 'TVInputHDMI3'),
      (fp.TVInputHDMI4 = 'TVInputHDMI4'),
      (fp.TVInputVGA1 = 'TVInputVGA1'),
      (fp.TVMediaContext = 'TVMediaContext'),
      (fp.TVNetwork = 'TVNetwork'),
      (fp.TVNumberEntry = 'TVNumberEntry'),
      (fp.TVPower = 'TVPower'),
      (fp.TVRadioService = 'TVRadioService'),
      (fp.TVSatellite = 'TVSatellite'),
      (fp.TVSatelliteBS = 'TVSatelliteBS'),
      (fp.TVSatelliteCS = 'TVSatelliteCS'),
      (fp.TVSatelliteToggle = 'TVSatelliteToggle'),
      (fp.TVTerrestrialAnalog = 'TVTerrestrialAnalog'),
      (fp.TVTerrestrialDigital = 'TVTerrestrialDigital'),
      (fp.TVTimer = 'TVTimer'),
      (fp.AVRInput = 'AVRInput'),
      (fp.AVRPower = 'AVRPower'),
      (fp.ColorF0Red = 'ColorF0Red'),
      (fp.ColorF1Green = 'ColorF1Green'),
      (fp.ColorF2Yellow = 'ColorF2Yellow'),
      (fp.ColorF3Blue = 'ColorF3Blue'),
      (fp.ColorF4Grey = 'ColorF4Grey'),
      (fp.ColorF5Brown = 'ColorF5Brown'),
      (fp.ClosedCaptionToggle = 'ClosedCaptionToggle'),
      (fp.Dimmer = 'Dimmer'),
      (fp.DisplaySwap = 'DisplaySwap'),
      (fp.DVR = 'DVR'),
      (fp.Exit = 'Exit'),
      (fp.FavoriteClear0 = 'FavoriteClear0'),
      (fp.FavoriteClear1 = 'FavoriteClear1'),
      (fp.FavoriteClear2 = 'FavoriteClear2'),
      (fp.FavoriteClear3 = 'FavoriteClear3'),
      (fp.FavoriteRecall0 = 'FavoriteRecall0'),
      (fp.FavoriteRecall1 = 'FavoriteRecall1'),
      (fp.FavoriteRecall2 = 'FavoriteRecall2'),
      (fp.FavoriteRecall3 = 'FavoriteRecall3'),
      (fp.FavoriteStore0 = 'FavoriteStore0'),
      (fp.FavoriteStore1 = 'FavoriteStore1'),
      (fp.FavoriteStore2 = 'FavoriteStore2'),
      (fp.FavoriteStore3 = 'FavoriteStore3'),
      (fp.Guide = 'Guide'),
      (fp.GuideNextDay = 'GuideNextDay'),
      (fp.GuidePreviousDay = 'GuidePreviousDay'),
      (fp.Info = 'Info'),
      (fp.InstantReplay = 'InstantReplay'),
      (fp.Link = 'Link'),
      (fp.ListProgram = 'ListProgram'),
      (fp.LiveContent = 'LiveContent'),
      (fp.Lock = 'Lock'),
      (fp.MediaApps = 'MediaApps'),
      (fp.MediaAudioTrack = 'MediaAudioTrack'),
      (fp.MediaLast = 'MediaLast'),
      (fp.MediaSkipBackward = 'MediaSkipBackward'),
      (fp.MediaSkipForward = 'MediaSkipForward'),
      (fp.MediaStepBackward = 'MediaStepBackward'),
      (fp.MediaStepForward = 'MediaStepForward'),
      (fp.MediaTopMenu = 'MediaTopMenu'),
      (fp.NavigateIn = 'NavigateIn'),
      (fp.NavigateNext = 'NavigateNext'),
      (fp.NavigateOut = 'NavigateOut'),
      (fp.NavigatePrevious = 'NavigatePrevious'),
      (fp.NextFavoriteChannel = 'NextFavoriteChannel'),
      (fp.NextUserProfile = 'NextUserProfile'),
      (fp.OnDemand = 'OnDemand'),
      (fp.Pairing = 'Pairing'),
      (fp.PinPDown = 'PinPDown'),
      (fp.PinPMove = 'PinPMove'),
      (fp.PinPToggle = 'PinPToggle'),
      (fp.PinPUp = 'PinPUp'),
      (fp.PlaySpeedDown = 'PlaySpeedDown'),
      (fp.PlaySpeedReset = 'PlaySpeedReset'),
      (fp.PlaySpeedUp = 'PlaySpeedUp'),
      (fp.RandomToggle = 'RandomToggle'),
      (fp.RcLowBattery = 'RcLowBattery'),
      (fp.RecordSpeedNext = 'RecordSpeedNext'),
      (fp.RfBypass = 'RfBypass'),
      (fp.ScanChannelsToggle = 'ScanChannelsToggle'),
      (fp.ScreenModeNext = 'ScreenModeNext'),
      (fp.Settings = 'Settings'),
      (fp.SplitScreenToggle = 'SplitScreenToggle'),
      (fp.STBInput = 'STBInput'),
      (fp.STBPower = 'STBPower'),
      (fp.Subtitle = 'Subtitle'),
      (fp.Teletext = 'Teletext'),
      (fp.VideoModeNext = 'VideoModeNext'),
      (fp.Wink = 'Wink'),
      (fp.ZoomToggle = 'ZoomToggle'),
      (fp.SpeechCorrectionList = 'SpeechCorrectionList'),
      (fp.SpeechInputToggle = 'SpeechInputToggle'),
      (fp.Close = 'Close'),
      (fp.New = 'New'),
      (fp.Open = 'Open'),
      (fp.Print = 'Print'),
      (fp.Save = 'Save'),
      (fp.SpellCheck = 'SpellCheck'),
      (fp.MailForward = 'MailForward'),
      (fp.MailReply = 'MailReply'),
      (fp.MailSend = 'MailSend'),
      (fp.LaunchCalculator = 'LaunchCalculator'),
      (fp.LaunchCalendar = 'LaunchCalendar'),
      (fp.LaunchContacts = 'LaunchContacts'),
      (fp.LaunchMail = 'LaunchMail'),
      (fp.LaunchMediaPlayer = 'LaunchMediaPlayer'),
      (fp.LaunchMusicPlayer = 'LaunchMusicPlayer'),
      (fp.LaunchMyComputer = 'LaunchMyComputer'),
      (fp.LaunchPhone = 'LaunchPhone'),
      (fp.LaunchScreenSaver = 'LaunchScreenSaver'),
      (fp.LaunchSpreadsheet = 'LaunchSpreadsheet'),
      (fp.LaunchWebBrowser = 'LaunchWebBrowser'),
      (fp.LaunchWebCam = 'LaunchWebCam'),
      (fp.LaunchWordProcessor = 'LaunchWordProcessor'),
      (fp.LaunchApplication1 = 'LaunchApplication1'),
      (fp.LaunchApplication2 = 'LaunchApplication2'),
      (fp.LaunchApplication3 = 'LaunchApplication3'),
      (fp.LaunchApplication4 = 'LaunchApplication4'),
      (fp.LaunchApplication5 = 'LaunchApplication5'),
      (fp.LaunchApplication6 = 'LaunchApplication6'),
      (fp.LaunchApplication7 = 'LaunchApplication7'),
      (fp.LaunchApplication8 = 'LaunchApplication8'),
      (fp.LaunchApplication9 = 'LaunchApplication9'),
      (fp.LaunchApplication10 = 'LaunchApplication10'),
      (fp.LaunchApplication11 = 'LaunchApplication11'),
      (fp.LaunchApplication12 = 'LaunchApplication12'),
      (fp.LaunchApplication13 = 'LaunchApplication13'),
      (fp.LaunchApplication14 = 'LaunchApplication14'),
      (fp.LaunchApplication15 = 'LaunchApplication15'),
      (fp.LaunchApplication16 = 'LaunchApplication16'),
      (fp.BrowserBack = 'BrowserBack'),
      (fp.BrowserFavorites = 'BrowserFavorites'),
      (fp.BrowserForward = 'BrowserForward'),
      (fp.BrowserHome = 'BrowserHome'),
      (fp.BrowserRefresh = 'BrowserRefresh'),
      (fp.BrowserSearch = 'BrowserSearch'),
      (fp.BrowserStop = 'BrowserStop'),
      (fp.Decimal = 'Decimal'),
      (fp.Key11 = 'Key11'),
      (fp.Key12 = 'Key12'),
      (fp.Multiply = 'Multiply'),
      (fp.Add = 'Add'),
      (fp.Divide = 'Divide'),
      (fp.Subtract = 'Subtract'),
      (fp.Separator = 'Separator')),
    dp);
var gp;
!(function (t) {
  ((t.AlignmentMarkerMoved = 'AlignmentMarkerMoved'),
    (t.AlignmentNameChanged = 'AlignmentNameChanged'),
    (t.AlignmentNavigationStatusChanged = 'AlignmentNavigationStatusChanged'),
    (t.AlignmentPickingError = 'AlignmentPickingError'));
})(gp || (gp = {}));
var yp,
  vp = { exports: {} },
  xp = vp.exports;
/**
 * @license
 * Lodash <https://lodash.com/>
 * Copyright OpenJS Foundation and other contributors <https://openjsf.org/>
 * Released under MIT license <https://lodash.com/license>
 * Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
 * Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
 */ var bp =
  (yp ||
    ((yp = 1),
    (function (t, e) {
      (function () {
        var n,
          i = 'Expected a function',
          r = '__lodash_hash_undefined__',
          s = '__lodash_placeholder__',
          a = 16,
          o = 32,
          l = 64,
          u = 128,
          h = 256,
          c = 1 / 0,
          d = 9007199254740991,
          p = NaN,
          f = 4294967295,
          m = [
            ['ary', u],
            ['bind', 1],
            ['bindKey', 2],
            ['curry', 8],
            ['curryRight', a],
            ['flip', 512],
            ['partial', o],
            ['partialRight', l],
            ['rearg', h],
          ],
          g = '[object Arguments]',
          y = '[object Array]',
          v = '[object Boolean]',
          x = '[object Date]',
          b = '[object Error]',
          w = '[object Function]',
          _ = '[object GeneratorFunction]',
          M = '[object Map]',
          S = '[object Number]',
          T = '[object Object]',
          N = '[object Promise]',
          A = '[object RegExp]',
          E = '[object Set]',
          C = '[object String]',
          P = '[object Symbol]',
          I = '[object WeakMap]',
          z = '[object ArrayBuffer]',
          R = '[object DataView]',
          O = '[object Float32Array]',
          k = '[object Float64Array]',
          L = '[object Int8Array]',
          D = '[object Int16Array]',
          F = '[object Int32Array]',
          B = '[object Uint8Array]',
          U = '[object Uint8ClampedArray]',
          V = '[object Uint16Array]',
          j = '[object Uint32Array]',
          W = /\b__p \+= '';/g,
          H = /\b(__p \+=) '' \+/g,
          q = /(__e\(.*?\)|\b__t\)) \+\n'';/g,
          G = /&(?:amp|lt|gt|quot|#39);/g,
          X = /[&<>"']/g,
          Y = RegExp(G.source),
          Z = RegExp(X.source),
          $ = /<%-([\s\S]+?)%>/g,
          Q = /<%([\s\S]+?)%>/g,
          J = /<%=([\s\S]+?)%>/g,
          K = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/,
          tt = /^\w*$/,
          et = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g,
          nt = /[\\^$.*+?()[\]{}|]/g,
          it = RegExp(nt.source),
          rt = /^\s+/,
          st = /\s/,
          at = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/,
          ot = /\{\n\/\* \[wrapped with (.+)\] \*/,
          lt = /,? & /,
          ut = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g,
          ht = /[()=,{}\[\]\/\s]/,
          ct = /\\(\\)?/g,
          dt = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g,
          pt = /\w*$/,
          ft = /^[-+]0x[0-9a-f]+$/i,
          mt = /^0b[01]+$/i,
          gt = /^\[object .+?Constructor\]$/,
          yt = /^0o[0-7]+$/i,
          vt = /^(?:0|[1-9]\d*)$/,
          xt = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g,
          bt = /($^)/,
          wt = /['\n\r\u2028\u2029\\]/g,
          _t = '\\ud800-\\udfff',
          Mt = '\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff',
          St = '\\u2700-\\u27bf',
          Tt = 'a-z\\xdf-\\xf6\\xf8-\\xff',
          Nt = 'A-Z\\xc0-\\xd6\\xd8-\\xde',
          At = '\\ufe0e\\ufe0f',
          Et =
            '\\xac\\xb1\\xd7\\xf7\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf\\u2000-\\u206f \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000',
          Ct = "['’]",
          Pt = '[' + _t + ']',
          It = '[' + Et + ']',
          zt = '[' + Mt + ']',
          Rt = '\\d+',
          Ot = '[' + St + ']',
          kt = '[' + Tt + ']',
          Lt = '[^' + _t + Et + Rt + St + Tt + Nt + ']',
          Dt = '\\ud83c[\\udffb-\\udfff]',
          Ft = '[^' + _t + ']',
          Bt = '(?:\\ud83c[\\udde6-\\uddff]){2}',
          Ut = '[\\ud800-\\udbff][\\udc00-\\udfff]',
          Vt = '[' + Nt + ']',
          jt = '\\u200d',
          Wt = '(?:' + kt + '|' + Lt + ')',
          Ht = '(?:' + Vt + '|' + Lt + ')',
          qt = "(?:['’](?:d|ll|m|re|s|t|ve))?",
          Gt = "(?:['’](?:D|LL|M|RE|S|T|VE))?",
          Xt = '(?:' + zt + '|' + Dt + ')?',
          Yt = '[' + At + ']?',
          Zt = Yt + Xt + '(?:' + jt + '(?:' + [Ft, Bt, Ut].join('|') + ')' + Yt + Xt + ')*',
          $t = '(?:' + [Ot, Bt, Ut].join('|') + ')' + Zt,
          Qt = '(?:' + [Ft + zt + '?', zt, Bt, Ut, Pt].join('|') + ')',
          Jt = RegExp(Ct, 'g'),
          Kt = RegExp(zt, 'g'),
          te = RegExp(Dt + '(?=' + Dt + ')|' + Qt + Zt, 'g'),
          ee = RegExp(
            [
              Vt + '?' + kt + '+' + qt + '(?=' + [It, Vt, '$'].join('|') + ')',
              Ht + '+' + Gt + '(?=' + [It, Vt + Wt, '$'].join('|') + ')',
              Vt + '?' + Wt + '+' + qt,
              Vt + '+' + Gt,
              '\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])',
              '\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])',
              Rt,
              $t,
            ].join('|'),
            'g'
          ),
          ne = RegExp('[' + jt + _t + Mt + At + ']'),
          ie = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/,
          re = [
            'Array',
            'Buffer',
            'DataView',
            'Date',
            'Error',
            'Float32Array',
            'Float64Array',
            'Function',
            'Int8Array',
            'Int16Array',
            'Int32Array',
            'Map',
            'Math',
            'Object',
            'Promise',
            'RegExp',
            'Set',
            'String',
            'Symbol',
            'TypeError',
            'Uint8Array',
            'Uint8ClampedArray',
            'Uint16Array',
            'Uint32Array',
            'WeakMap',
            '_',
            'clearTimeout',
            'isFinite',
            'parseInt',
            'setTimeout',
          ],
          se = -1,
          ae = {};
        ((ae[O] = ae[k] = ae[L] = ae[D] = ae[F] = ae[B] = ae[U] = ae[V] = ae[j] = !0),
          (ae[g] =
            ae[y] =
            ae[z] =
            ae[v] =
            ae[R] =
            ae[x] =
            ae[b] =
            ae[w] =
            ae[M] =
            ae[S] =
            ae[T] =
            ae[A] =
            ae[E] =
            ae[C] =
            ae[I] =
              !1));
        var oe = {};
        ((oe[g] =
          oe[y] =
          oe[z] =
          oe[R] =
          oe[v] =
          oe[x] =
          oe[O] =
          oe[k] =
          oe[L] =
          oe[D] =
          oe[F] =
          oe[M] =
          oe[S] =
          oe[T] =
          oe[A] =
          oe[E] =
          oe[C] =
          oe[P] =
          oe[B] =
          oe[U] =
          oe[V] =
          oe[j] =
            !0),
          (oe[b] = oe[w] = oe[I] = !1));
        var le = { '\\': '\\', "'": "'", '\n': 'n', '\r': 'r', '\u2028': 'u2028', '\u2029': 'u2029' },
          ue = parseFloat,
          he = parseInt,
          ce = 'object' == typeof cp && cp && cp.Object === Object && cp,
          de = 'object' == typeof self && self && self.Object === Object && self,
          pe = ce || de || Function('return this')(),
          fe = e && !e.nodeType && e,
          me = fe && t && !t.nodeType && t,
          ge = me && me.exports === fe,
          ye = ge && ce.process,
          ve = (function () {
            try {
              var t = me && me.require && me.require('util').types;
              return t || (ye && ye.binding && ye.binding('util'));
            } catch (t) {}
          })(),
          xe = ve && ve.isArrayBuffer,
          be = ve && ve.isDate,
          we = ve && ve.isMap,
          _e = ve && ve.isRegExp,
          Me = ve && ve.isSet,
          Se = ve && ve.isTypedArray;
        function Te(t, e, n) {
          switch (n.length) {
            case 0:
              return t.call(e);
            case 1:
              return t.call(e, n[0]);
            case 2:
              return t.call(e, n[0], n[1]);
            case 3:
              return t.call(e, n[0], n[1], n[2]);
          }
          return t.apply(e, n);
        }
        function Ne(t, e, n, i) {
          for (var r = -1, s = null == t ? 0 : t.length; ++r < s; ) {
            var a = t[r];
            e(i, a, n(a), t);
          }
          return i;
        }
        function Ae(t, e) {
          for (var n = -1, i = null == t ? 0 : t.length; ++n < i && !1 !== e(t[n], n, t); );
          return t;
        }
        function Ee(t, e) {
          for (var n = null == t ? 0 : t.length; n-- && !1 !== e(t[n], n, t); );
          return t;
        }
        function Ce(t, e) {
          for (var n = -1, i = null == t ? 0 : t.length; ++n < i; ) if (!e(t[n], n, t)) return !1;
          return !0;
        }
        function Pe(t, e) {
          for (var n = -1, i = null == t ? 0 : t.length, r = 0, s = []; ++n < i; ) {
            var a = t[n];
            e(a, n, t) && (s[r++] = a);
          }
          return s;
        }
        function Ie(t, e) {
          return !(null == t || !t.length) && Ve(t, e, 0) > -1;
        }
        function ze(t, e, n) {
          for (var i = -1, r = null == t ? 0 : t.length; ++i < r; ) if (n(e, t[i])) return !0;
          return !1;
        }
        function Re(t, e) {
          for (var n = -1, i = null == t ? 0 : t.length, r = Array(i); ++n < i; ) r[n] = e(t[n], n, t);
          return r;
        }
        function Oe(t, e) {
          for (var n = -1, i = e.length, r = t.length; ++n < i; ) t[r + n] = e[n];
          return t;
        }
        function ke(t, e, n, i) {
          var r = -1,
            s = null == t ? 0 : t.length;
          for (i && s && (n = t[++r]); ++r < s; ) n = e(n, t[r], r, t);
          return n;
        }
        function Le(t, e, n, i) {
          var r = null == t ? 0 : t.length;
          for (i && r && (n = t[--r]); r--; ) n = e(n, t[r], r, t);
          return n;
        }
        function De(t, e) {
          for (var n = -1, i = null == t ? 0 : t.length; ++n < i; ) if (e(t[n], n, t)) return !0;
          return !1;
        }
        var Fe = qe('length');
        function Be(t, e, n) {
          var i;
          return (
            n(t, function (t, n, r) {
              if (e(t, n, r)) return ((i = n), !1);
            }),
            i
          );
        }
        function Ue(t, e, n, i) {
          for (var r = t.length, s = n + (i ? 1 : -1); i ? s-- : ++s < r; ) if (e(t[s], s, t)) return s;
          return -1;
        }
        function Ve(t, e, n) {
          return e == e
            ? (function (t, e, n) {
                for (var i = n - 1, r = t.length; ++i < r; ) if (t[i] === e) return i;
                return -1;
              })(t, e, n)
            : Ue(t, We, n);
        }
        function je(t, e, n, i) {
          for (var r = n - 1, s = t.length; ++r < s; ) if (i(t[r], e)) return r;
          return -1;
        }
        function We(t) {
          return t != t;
        }
        function He(t, e) {
          var n = null == t ? 0 : t.length;
          return n ? Ye(t, e) / n : p;
        }
        function qe(t) {
          return function (e) {
            return null == e ? n : e[t];
          };
        }
        function Ge(t) {
          return function (e) {
            return null == t ? n : t[e];
          };
        }
        function Xe(t, e, n, i, r) {
          return (
            r(t, function (t, r, s) {
              n = i ? ((i = !1), t) : e(n, t, r, s);
            }),
            n
          );
        }
        function Ye(t, e) {
          for (var i, r = -1, s = t.length; ++r < s; ) {
            var a = e(t[r]);
            a !== n && (i = i === n ? a : i + a);
          }
          return i;
        }
        function Ze(t, e) {
          for (var n = -1, i = Array(t); ++n < t; ) i[n] = e(n);
          return i;
        }
        function $e(t) {
          return t ? t.slice(0, fn(t) + 1).replace(rt, '') : t;
        }
        function Qe(t) {
          return function (e) {
            return t(e);
          };
        }
        function Je(t, e) {
          return Re(e, function (e) {
            return t[e];
          });
        }
        function Ke(t, e) {
          return t.has(e);
        }
        function tn(t, e) {
          for (var n = -1, i = t.length; ++n < i && Ve(e, t[n], 0) > -1; );
          return n;
        }
        function en(t, e) {
          for (var n = t.length; n-- && Ve(e, t[n], 0) > -1; );
          return n;
        }
        var nn = Ge({
            À: 'A',
            Á: 'A',
            Â: 'A',
            Ã: 'A',
            Ä: 'A',
            Å: 'A',
            à: 'a',
            á: 'a',
            â: 'a',
            ã: 'a',
            ä: 'a',
            å: 'a',
            Ç: 'C',
            ç: 'c',
            Ð: 'D',
            ð: 'd',
            È: 'E',
            É: 'E',
            Ê: 'E',
            Ë: 'E',
            è: 'e',
            é: 'e',
            ê: 'e',
            ë: 'e',
            Ì: 'I',
            Í: 'I',
            Î: 'I',
            Ï: 'I',
            ì: 'i',
            í: 'i',
            î: 'i',
            ï: 'i',
            Ñ: 'N',
            ñ: 'n',
            Ò: 'O',
            Ó: 'O',
            Ô: 'O',
            Õ: 'O',
            Ö: 'O',
            Ø: 'O',
            ò: 'o',
            ó: 'o',
            ô: 'o',
            õ: 'o',
            ö: 'o',
            ø: 'o',
            Ù: 'U',
            Ú: 'U',
            Û: 'U',
            Ü: 'U',
            ù: 'u',
            ú: 'u',
            û: 'u',
            ü: 'u',
            Ý: 'Y',
            ý: 'y',
            ÿ: 'y',
            Æ: 'Ae',
            æ: 'ae',
            Þ: 'Th',
            þ: 'th',
            ß: 'ss',
            Ā: 'A',
            Ă: 'A',
            Ą: 'A',
            ā: 'a',
            ă: 'a',
            ą: 'a',
            Ć: 'C',
            Ĉ: 'C',
            Ċ: 'C',
            Č: 'C',
            ć: 'c',
            ĉ: 'c',
            ċ: 'c',
            č: 'c',
            Ď: 'D',
            Đ: 'D',
            ď: 'd',
            đ: 'd',
            Ē: 'E',
            Ĕ: 'E',
            Ė: 'E',
            Ę: 'E',
            Ě: 'E',
            ē: 'e',
            ĕ: 'e',
            ė: 'e',
            ę: 'e',
            ě: 'e',
            Ĝ: 'G',
            Ğ: 'G',
            Ġ: 'G',
            Ģ: 'G',
            ĝ: 'g',
            ğ: 'g',
            ġ: 'g',
            ģ: 'g',
            Ĥ: 'H',
            Ħ: 'H',
            ĥ: 'h',
            ħ: 'h',
            Ĩ: 'I',
            Ī: 'I',
            Ĭ: 'I',
            Į: 'I',
            İ: 'I',
            ĩ: 'i',
            ī: 'i',
            ĭ: 'i',
            į: 'i',
            ı: 'i',
            Ĵ: 'J',
            ĵ: 'j',
            Ķ: 'K',
            ķ: 'k',
            ĸ: 'k',
            Ĺ: 'L',
            Ļ: 'L',
            Ľ: 'L',
            Ŀ: 'L',
            Ł: 'L',
            ĺ: 'l',
            ļ: 'l',
            ľ: 'l',
            ŀ: 'l',
            ł: 'l',
            Ń: 'N',
            Ņ: 'N',
            Ň: 'N',
            Ŋ: 'N',
            ń: 'n',
            ņ: 'n',
            ň: 'n',
            ŋ: 'n',
            Ō: 'O',
            Ŏ: 'O',
            Ő: 'O',
            ō: 'o',
            ŏ: 'o',
            ő: 'o',
            Ŕ: 'R',
            Ŗ: 'R',
            Ř: 'R',
            ŕ: 'r',
            ŗ: 'r',
            ř: 'r',
            Ś: 'S',
            Ŝ: 'S',
            Ş: 'S',
            Š: 'S',
            ś: 's',
            ŝ: 's',
            ş: 's',
            š: 's',
            Ţ: 'T',
            Ť: 'T',
            Ŧ: 'T',
            ţ: 't',
            ť: 't',
            ŧ: 't',
            Ũ: 'U',
            Ū: 'U',
            Ŭ: 'U',
            Ů: 'U',
            Ű: 'U',
            Ų: 'U',
            ũ: 'u',
            ū: 'u',
            ŭ: 'u',
            ů: 'u',
            ű: 'u',
            ų: 'u',
            Ŵ: 'W',
            ŵ: 'w',
            Ŷ: 'Y',
            ŷ: 'y',
            Ÿ: 'Y',
            Ź: 'Z',
            Ż: 'Z',
            Ž: 'Z',
            ź: 'z',
            ż: 'z',
            ž: 'z',
            Ĳ: 'IJ',
            ĳ: 'ij',
            Œ: 'Oe',
            œ: 'oe',
            ŉ: "'n",
            ſ: 's',
          }),
          rn = Ge({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' });
        function sn(t) {
          return '\\' + le[t];
        }
        function an(t) {
          return ne.test(t);
        }
        function on(t) {
          var e = -1,
            n = Array(t.size);
          return (
            t.forEach(function (t, i) {
              n[++e] = [i, t];
            }),
            n
          );
        }
        function ln(t, e) {
          return function (n) {
            return t(e(n));
          };
        }
        function un(t, e) {
          for (var n = -1, i = t.length, r = 0, a = []; ++n < i; ) {
            var o = t[n];
            (o !== e && o !== s) || ((t[n] = s), (a[r++] = n));
          }
          return a;
        }
        function hn(t) {
          var e = -1,
            n = Array(t.size);
          return (
            t.forEach(function (t) {
              n[++e] = t;
            }),
            n
          );
        }
        function cn(t) {
          var e = -1,
            n = Array(t.size);
          return (
            t.forEach(function (t) {
              n[++e] = [t, t];
            }),
            n
          );
        }
        function dn(t) {
          return an(t)
            ? (function (t) {
                for (var e = (te.lastIndex = 0); te.test(t); ) ++e;
                return e;
              })(t)
            : Fe(t);
        }
        function pn(t) {
          return an(t)
            ? (function (t) {
                return t.match(te) || [];
              })(t)
            : (function (t) {
                return t.split('');
              })(t);
        }
        function fn(t) {
          for (var e = t.length; e-- && st.test(t.charAt(e)); );
          return e;
        }
        var mn = Ge({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }),
          gn = (function t(e) {
            var st,
              _t = (e = null == e ? pe : gn.defaults(pe.Object(), e, gn.pick(pe, re))).Array,
              Mt = e.Date,
              St = e.Error,
              Tt = e.Function,
              Nt = e.Math,
              At = e.Object,
              Et = e.RegExp,
              Ct = e.String,
              Pt = e.TypeError,
              It = _t.prototype,
              zt = Tt.prototype,
              Rt = At.prototype,
              Ot = e['__core-js_shared__'],
              kt = zt.toString,
              Lt = Rt.hasOwnProperty,
              Dt = 0,
              Ft = (st = /[^.]+$/.exec((Ot && Ot.keys && Ot.keys.IE_PROTO) || '')) ? 'Symbol(src)_1.' + st : '',
              Bt = Rt.toString,
              Ut = kt.call(At),
              Vt = pe._,
              jt = Et(
                '^' +
                  kt
                    .call(Lt)
                    .replace(nt, '\\$&')
                    .replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, '$1.*?') +
                  '$'
              ),
              Wt = ge ? e.Buffer : n,
              Ht = e.Symbol,
              qt = e.Uint8Array,
              Gt = Wt ? Wt.allocUnsafe : n,
              Xt = ln(At.getPrototypeOf, At),
              Yt = At.create,
              Zt = Rt.propertyIsEnumerable,
              $t = It.splice,
              Qt = Ht ? Ht.isConcatSpreadable : n,
              te = Ht ? Ht.iterator : n,
              ne = Ht ? Ht.toStringTag : n,
              le = (function () {
                try {
                  var t = ds(At, 'defineProperty');
                  return (t({}, '', {}), t);
                } catch (t) {}
              })(),
              ce = e.clearTimeout !== pe.clearTimeout && e.clearTimeout,
              de = Mt && Mt.now !== pe.Date.now && Mt.now,
              fe = e.setTimeout !== pe.setTimeout && e.setTimeout,
              me = Nt.ceil,
              ye = Nt.floor,
              ve = At.getOwnPropertySymbols,
              Fe = Wt ? Wt.isBuffer : n,
              Ge = e.isFinite,
              yn = It.join,
              vn = ln(At.keys, At),
              xn = Nt.max,
              bn = Nt.min,
              wn = Mt.now,
              _n = e.parseInt,
              Mn = Nt.random,
              Sn = It.reverse,
              Tn = ds(e, 'DataView'),
              Nn = ds(e, 'Map'),
              An = ds(e, 'Promise'),
              En = ds(e, 'Set'),
              Cn = ds(e, 'WeakMap'),
              Pn = ds(At, 'create'),
              In = Cn && new Cn(),
              zn = {},
              Rn = Fs(Tn),
              On = Fs(Nn),
              kn = Fs(An),
              Ln = Fs(En),
              Dn = Fs(Cn),
              Fn = Ht ? Ht.prototype : n,
              Bn = Fn ? Fn.valueOf : n,
              Un = Fn ? Fn.toString : n;
            function Vn(t) {
              if (eo(t) && !Ha(t) && !(t instanceof qn)) {
                if (t instanceof Hn) return t;
                if (Lt.call(t, '__wrapped__')) return Bs(t);
              }
              return new Hn(t);
            }
            var jn = (function () {
              function t() {}
              return function (e) {
                if (!to(e)) return {};
                if (Yt) return Yt(e);
                t.prototype = e;
                var i = new t();
                return ((t.prototype = n), i);
              };
            })();
            function Wn() {}
            function Hn(t, e) {
              ((this.__wrapped__ = t),
                (this.__actions__ = []),
                (this.__chain__ = !!e),
                (this.__index__ = 0),
                (this.__values__ = n));
            }
            function qn(t) {
              ((this.__wrapped__ = t),
                (this.__actions__ = []),
                (this.__dir__ = 1),
                (this.__filtered__ = !1),
                (this.__iteratees__ = []),
                (this.__takeCount__ = f),
                (this.__views__ = []));
            }
            function Gn(t) {
              var e = -1,
                n = null == t ? 0 : t.length;
              for (this.clear(); ++e < n; ) {
                var i = t[e];
                this.set(i[0], i[1]);
              }
            }
            function Xn(t) {
              var e = -1,
                n = null == t ? 0 : t.length;
              for (this.clear(); ++e < n; ) {
                var i = t[e];
                this.set(i[0], i[1]);
              }
            }
            function Yn(t) {
              var e = -1,
                n = null == t ? 0 : t.length;
              for (this.clear(); ++e < n; ) {
                var i = t[e];
                this.set(i[0], i[1]);
              }
            }
            function Zn(t) {
              var e = -1,
                n = null == t ? 0 : t.length;
              for (this.__data__ = new Yn(); ++e < n; ) this.add(t[e]);
            }
            function $n(t) {
              var e = (this.__data__ = new Xn(t));
              this.size = e.size;
            }
            function Qn(t, e) {
              var n = Ha(t),
                i = !n && Wa(t),
                r = !n && !i && Ya(t),
                s = !n && !i && !r && uo(t),
                a = n || i || r || s,
                o = a ? Ze(t.length, Ct) : [],
                l = o.length;
              for (var u in t)
                (!e && !Lt.call(t, u)) ||
                  (a &&
                    ('length' == u ||
                      (r && ('offset' == u || 'parent' == u)) ||
                      (s && ('buffer' == u || 'byteLength' == u || 'byteOffset' == u)) ||
                      xs(u, l))) ||
                  o.push(u);
              return o;
            }
            function Jn(t) {
              var e = t.length;
              return e ? t[Zi(0, e - 1)] : n;
            }
            function Kn(t, e) {
              return ks(Pr(t), li(e, 0, t.length));
            }
            function ti(t) {
              return ks(Pr(t));
            }
            function ei(t, e, i) {
              ((i !== n && !Ua(t[e], i)) || (i === n && !(e in t))) && ai(t, e, i);
            }
            function ni(t, e, i) {
              var r = t[e];
              (Lt.call(t, e) && Ua(r, i) && (i !== n || e in t)) || ai(t, e, i);
            }
            function ii(t, e) {
              for (var n = t.length; n--; ) if (Ua(t[n][0], e)) return n;
              return -1;
            }
            function ri(t, e, n, i) {
              return (
                pi(t, function (t, r, s) {
                  e(i, t, n(t), s);
                }),
                i
              );
            }
            function si(t, e) {
              return t && Ir(e, zo(e), t);
            }
            function ai(t, e, n) {
              '__proto__' == e && le
                ? le(t, e, { configurable: !0, enumerable: !0, value: n, writable: !0 })
                : (t[e] = n);
            }
            function oi(t, e) {
              for (var i = -1, r = e.length, s = _t(r), a = null == t; ++i < r; ) s[i] = a ? n : Ao(t, e[i]);
              return s;
            }
            function li(t, e, i) {
              return (t == t && (i !== n && (t = t <= i ? t : i), e !== n && (t = t >= e ? t : e)), t);
            }
            function ui(t, e, i, r, s, a) {
              var o,
                l = 1 & e,
                u = 2 & e,
                h = 4 & e;
              if ((i && (o = s ? i(t, r, s, a) : i(t)), o !== n)) return o;
              if (!to(t)) return t;
              var c = Ha(t);
              if (c) {
                if (
                  ((o = (function (t) {
                    var e = t.length,
                      n = new t.constructor(e);
                    return (
                      e && 'string' == typeof t[0] && Lt.call(t, 'index') && ((n.index = t.index), (n.input = t.input)),
                      n
                    );
                  })(t)),
                  !l)
                )
                  return Pr(t, o);
              } else {
                var d = ms(t),
                  p = d == w || d == _;
                if (Ya(t)) return Sr(t, l);
                if (d == T || d == g || (p && !s)) {
                  if (((o = u || p ? {} : ys(t)), !l))
                    return u
                      ? (function (t, e) {
                          return Ir(t, fs(t), e);
                        })(
                          t,
                          (function (t, e) {
                            return t && Ir(e, Ro(e), t);
                          })(o, t)
                        )
                      : (function (t, e) {
                          return Ir(t, ps(t), e);
                        })(t, si(o, t));
                } else {
                  if (!oe[d]) return s ? t : {};
                  o = (function (t, e, n) {
                    var i,
                      r = t.constructor;
                    switch (e) {
                      case z:
                        return Tr(t);
                      case v:
                      case x:
                        return new r(+t);
                      case R:
                        return (function (t, e) {
                          var n = e ? Tr(t.buffer) : t.buffer;
                          return new t.constructor(n, t.byteOffset, t.byteLength);
                        })(t, n);
                      case O:
                      case k:
                      case L:
                      case D:
                      case F:
                      case B:
                      case U:
                      case V:
                      case j:
                        return Nr(t, n);
                      case M:
                        return new r();
                      case S:
                      case C:
                        return new r(t);
                      case A:
                        return (function (t) {
                          var e = new t.constructor(t.source, pt.exec(t));
                          return ((e.lastIndex = t.lastIndex), e);
                        })(t);
                      case E:
                        return new r();
                      case P:
                        return ((i = t), Bn ? At(Bn.call(i)) : {});
                    }
                  })(t, d, l);
                }
              }
              a || (a = new $n());
              var f = a.get(t);
              if (f) return f;
              (a.set(t, o),
                ao(t)
                  ? t.forEach(function (n) {
                      o.add(ui(n, e, i, n, t, a));
                    })
                  : no(t) &&
                    t.forEach(function (n, r) {
                      o.set(r, ui(n, e, i, r, t, a));
                    }));
              var m = c ? n : (h ? (u ? ss : rs) : u ? Ro : zo)(t);
              return (
                Ae(m || t, function (n, r) {
                  (m && (n = t[(r = n)]), ni(o, r, ui(n, e, i, r, t, a)));
                }),
                o
              );
            }
            function hi(t, e, i) {
              var r = i.length;
              if (null == t) return !r;
              for (t = At(t); r--; ) {
                var s = i[r],
                  a = e[s],
                  o = t[s];
                if ((o === n && !(s in t)) || !a(o)) return !1;
              }
              return !0;
            }
            function ci(t, e, r) {
              if ('function' != typeof t) throw new Pt(i);
              return Is(function () {
                t.apply(n, r);
              }, e);
            }
            function di(t, e, n, i) {
              var r = -1,
                s = Ie,
                a = !0,
                o = t.length,
                l = [],
                u = e.length;
              if (!o) return l;
              (n && (e = Re(e, Qe(n))),
                i ? ((s = ze), (a = !1)) : e.length >= 200 && ((s = Ke), (a = !1), (e = new Zn(e))));
              t: for (; ++r < o; ) {
                var h = t[r],
                  c = null == n ? h : n(h);
                if (((h = i || 0 !== h ? h : 0), a && c == c)) {
                  for (var d = u; d--; ) if (e[d] === c) continue t;
                  l.push(h);
                } else s(e, c, i) || l.push(h);
              }
              return l;
            }
            ((Vn.templateSettings = { escape: $, evaluate: Q, interpolate: J, variable: '', imports: { _: Vn } }),
              (Vn.prototype = Wn.prototype),
              (Vn.prototype.constructor = Vn),
              (Hn.prototype = jn(Wn.prototype)),
              (Hn.prototype.constructor = Hn),
              (qn.prototype = jn(Wn.prototype)),
              (qn.prototype.constructor = qn),
              (Gn.prototype.clear = function () {
                ((this.__data__ = Pn ? Pn(null) : {}), (this.size = 0));
              }),
              (Gn.prototype.delete = function (t) {
                var e = this.has(t) && delete this.__data__[t];
                return ((this.size -= e ? 1 : 0), e);
              }),
              (Gn.prototype.get = function (t) {
                var e = this.__data__;
                if (Pn) {
                  var i = e[t];
                  return i === r ? n : i;
                }
                return Lt.call(e, t) ? e[t] : n;
              }),
              (Gn.prototype.has = function (t) {
                var e = this.__data__;
                return Pn ? e[t] !== n : Lt.call(e, t);
              }),
              (Gn.prototype.set = function (t, e) {
                var i = this.__data__;
                return ((this.size += this.has(t) ? 0 : 1), (i[t] = Pn && e === n ? r : e), this);
              }),
              (Xn.prototype.clear = function () {
                ((this.__data__ = []), (this.size = 0));
              }),
              (Xn.prototype.delete = function (t) {
                var e = this.__data__,
                  n = ii(e, t);
                return !(n < 0 || (n == e.length - 1 ? e.pop() : $t.call(e, n, 1), --this.size, 0));
              }),
              (Xn.prototype.get = function (t) {
                var e = this.__data__,
                  i = ii(e, t);
                return i < 0 ? n : e[i][1];
              }),
              (Xn.prototype.has = function (t) {
                return ii(this.__data__, t) > -1;
              }),
              (Xn.prototype.set = function (t, e) {
                var n = this.__data__,
                  i = ii(n, t);
                return (i < 0 ? (++this.size, n.push([t, e])) : (n[i][1] = e), this);
              }),
              (Yn.prototype.clear = function () {
                ((this.size = 0), (this.__data__ = { hash: new Gn(), map: new (Nn || Xn)(), string: new Gn() }));
              }),
              (Yn.prototype.delete = function (t) {
                var e = hs(this, t).delete(t);
                return ((this.size -= e ? 1 : 0), e);
              }),
              (Yn.prototype.get = function (t) {
                return hs(this, t).get(t);
              }),
              (Yn.prototype.has = function (t) {
                return hs(this, t).has(t);
              }),
              (Yn.prototype.set = function (t, e) {
                var n = hs(this, t),
                  i = n.size;
                return (n.set(t, e), (this.size += n.size == i ? 0 : 1), this);
              }),
              (Zn.prototype.add = Zn.prototype.push =
                function (t) {
                  return (this.__data__.set(t, r), this);
                }),
              (Zn.prototype.has = function (t) {
                return this.__data__.has(t);
              }),
              ($n.prototype.clear = function () {
                ((this.__data__ = new Xn()), (this.size = 0));
              }),
              ($n.prototype.delete = function (t) {
                var e = this.__data__,
                  n = e.delete(t);
                return ((this.size = e.size), n);
              }),
              ($n.prototype.get = function (t) {
                return this.__data__.get(t);
              }),
              ($n.prototype.has = function (t) {
                return this.__data__.has(t);
              }),
              ($n.prototype.set = function (t, e) {
                var n = this.__data__;
                if (n instanceof Xn) {
                  var i = n.__data__;
                  if (!Nn || i.length < 199) return (i.push([t, e]), (this.size = ++n.size), this);
                  n = this.__data__ = new Yn(i);
                }
                return (n.set(t, e), (this.size = n.size), this);
              }));
            var pi = Or(wi),
              fi = Or(_i, !0);
            function mi(t, e) {
              var n = !0;
              return (
                pi(t, function (t, i, r) {
                  return (n = !!e(t, i, r));
                }),
                n
              );
            }
            function gi(t, e, i) {
              for (var r = -1, s = t.length; ++r < s; ) {
                var a = t[r],
                  o = e(a);
                if (null != o && (l === n ? o == o && !lo(o) : i(o, l)))
                  var l = o,
                    u = a;
              }
              return u;
            }
            function yi(t, e) {
              var n = [];
              return (
                pi(t, function (t, i, r) {
                  e(t, i, r) && n.push(t);
                }),
                n
              );
            }
            function vi(t, e, n, i, r) {
              var s = -1,
                a = t.length;
              for (n || (n = vs), r || (r = []); ++s < a; ) {
                var o = t[s];
                e > 0 && n(o) ? (e > 1 ? vi(o, e - 1, n, i, r) : Oe(r, o)) : i || (r[r.length] = o);
              }
              return r;
            }
            var xi = kr(),
              bi = kr(!0);
            function wi(t, e) {
              return t && xi(t, e, zo);
            }
            function _i(t, e) {
              return t && bi(t, e, zo);
            }
            function Mi(t, e) {
              return Pe(e, function (e) {
                return Qa(t[e]);
              });
            }
            function Si(t, e) {
              for (var i = 0, r = (e = br(e, t)).length; null != t && i < r; ) t = t[Ds(e[i++])];
              return i && i == r ? t : n;
            }
            function Ti(t, e, n) {
              var i = e(t);
              return Ha(t) ? i : Oe(i, n(t));
            }
            function Ni(t) {
              return null == t
                ? t === n
                  ? '[object Undefined]'
                  : '[object Null]'
                : ne && ne in At(t)
                  ? (function (t) {
                      var e = Lt.call(t, ne),
                        i = t[ne];
                      try {
                        t[ne] = n;
                        var r = !0;
                      } catch (t) {}
                      var s = Bt.call(t);
                      return (r && (e ? (t[ne] = i) : delete t[ne]), s);
                    })(t)
                  : (function (t) {
                      return Bt.call(t);
                    })(t);
            }
            function Ai(t, e) {
              return t > e;
            }
            function Ei(t, e) {
              return null != t && Lt.call(t, e);
            }
            function Ci(t, e) {
              return null != t && e in At(t);
            }
            function Pi(t, e, i) {
              for (var r = i ? ze : Ie, s = t[0].length, a = t.length, o = a, l = _t(a), u = 1 / 0, h = []; o--; ) {
                var c = t[o];
                (o && e && (c = Re(c, Qe(e))),
                  (u = bn(c.length, u)),
                  (l[o] = !i && (e || (s >= 120 && c.length >= 120)) ? new Zn(o && c) : n));
              }
              c = t[0];
              var d = -1,
                p = l[0];
              t: for (; ++d < s && h.length < u; ) {
                var f = c[d],
                  m = e ? e(f) : f;
                if (((f = i || 0 !== f ? f : 0), !(p ? Ke(p, m) : r(h, m, i)))) {
                  for (o = a; --o; ) {
                    var g = l[o];
                    if (!(g ? Ke(g, m) : r(t[o], m, i))) continue t;
                  }
                  (p && p.push(m), h.push(f));
                }
              }
              return h;
            }
            function Ii(t, e, i) {
              var r = null == (t = Es(t, (e = br(e, t)))) ? t : t[Ds($s(e))];
              return null == r ? n : Te(r, t, i);
            }
            function zi(t) {
              return eo(t) && Ni(t) == g;
            }
            function Ri(t, e, i, r, s) {
              return (
                t === e ||
                (null == t || null == e || (!eo(t) && !eo(e))
                  ? t != t && e != e
                  : (function (t, e, i, r, s, a) {
                      var o = Ha(t),
                        l = Ha(e),
                        u = o ? y : ms(t),
                        h = l ? y : ms(e),
                        c = (u = u == g ? T : u) == T,
                        d = (h = h == g ? T : h) == T,
                        p = u == h;
                      if (p && Ya(t)) {
                        if (!Ya(e)) return !1;
                        ((o = !0), (c = !1));
                      }
                      if (p && !c)
                        return (
                          a || (a = new $n()),
                          o || uo(t)
                            ? ns(t, e, i, r, s, a)
                            : (function (t, e, n, i, r, s, a) {
                                switch (n) {
                                  case R:
                                    if (t.byteLength != e.byteLength || t.byteOffset != e.byteOffset) return !1;
                                    ((t = t.buffer), (e = e.buffer));
                                  case z:
                                    return !(t.byteLength != e.byteLength || !s(new qt(t), new qt(e)));
                                  case v:
                                  case x:
                                  case S:
                                    return Ua(+t, +e);
                                  case b:
                                    return t.name == e.name && t.message == e.message;
                                  case A:
                                  case C:
                                    return t == e + '';
                                  case M:
                                    var o = on;
                                  case E:
                                    var l = 1 & i;
                                    if ((o || (o = hn), t.size != e.size && !l)) return !1;
                                    var u = a.get(t);
                                    if (u) return u == e;
                                    ((i |= 2), a.set(t, e));
                                    var h = ns(o(t), o(e), i, r, s, a);
                                    return (a.delete(t), h);
                                  case P:
                                    if (Bn) return Bn.call(t) == Bn.call(e);
                                }
                                return !1;
                              })(t, e, u, i, r, s, a)
                        );
                      if (!(1 & i)) {
                        var f = c && Lt.call(t, '__wrapped__'),
                          m = d && Lt.call(e, '__wrapped__');
                        if (f || m) {
                          var w = f ? t.value() : t,
                            _ = m ? e.value() : e;
                          return (a || (a = new $n()), s(w, _, i, r, a));
                        }
                      }
                      return (
                        !!p &&
                        (a || (a = new $n()),
                        (function (t, e, i, r, s, a) {
                          var o = 1 & i,
                            l = rs(t),
                            u = l.length,
                            h = rs(e),
                            c = h.length;
                          if (u != c && !o) return !1;
                          for (var d = u; d--; ) {
                            var p = l[d];
                            if (!(o ? p in e : Lt.call(e, p))) return !1;
                          }
                          var f = a.get(t),
                            m = a.get(e);
                          if (f && m) return f == e && m == t;
                          var g = !0;
                          (a.set(t, e), a.set(e, t));
                          for (var y = o; ++d < u; ) {
                            var v = t[(p = l[d])],
                              x = e[p];
                            if (r) var b = o ? r(x, v, p, e, t, a) : r(v, x, p, t, e, a);
                            if (!(b === n ? v === x || s(v, x, i, r, a) : b)) {
                              g = !1;
                              break;
                            }
                            y || (y = 'constructor' == p);
                          }
                          if (g && !y) {
                            var w = t.constructor,
                              _ = e.constructor;
                            w == _ ||
                              !('constructor' in t) ||
                              !('constructor' in e) ||
                              ('function' == typeof w && w instanceof w && 'function' == typeof _ && _ instanceof _) ||
                              (g = !1);
                          }
                          return (a.delete(t), a.delete(e), g);
                        })(t, e, i, r, s, a))
                      );
                    })(t, e, i, r, Ri, s))
              );
            }
            function Oi(t, e, i, r) {
              var s = i.length,
                a = s,
                o = !r;
              if (null == t) return !a;
              for (t = At(t); s--; ) {
                var l = i[s];
                if (o && l[2] ? l[1] !== t[l[0]] : !(l[0] in t)) return !1;
              }
              for (; ++s < a; ) {
                var u = (l = i[s])[0],
                  h = t[u],
                  c = l[1];
                if (o && l[2]) {
                  if (h === n && !(u in t)) return !1;
                } else {
                  var d = new $n();
                  if (r) var p = r(h, c, u, t, e, d);
                  if (!(p === n ? Ri(c, h, 3, r, d) : p)) return !1;
                }
              }
              return !0;
            }
            function ki(t) {
              return !(!to(t) || ((e = t), Ft && Ft in e)) && (Qa(t) ? jt : gt).test(Fs(t));
              var e;
            }
            function Li(t) {
              return 'function' == typeof t
                ? t
                : null == t
                  ? rl
                  : 'object' == typeof t
                    ? Ha(t)
                      ? ji(t[0], t[1])
                      : Vi(t)
                    : pl(t);
            }
            function Di(t) {
              if (!Ss(t)) return vn(t);
              var e = [];
              for (var n in At(t)) Lt.call(t, n) && 'constructor' != n && e.push(n);
              return e;
            }
            function Fi(t) {
              if (!to(t))
                return (function (t) {
                  var e = [];
                  if (null != t) for (var n in At(t)) e.push(n);
                  return e;
                })(t);
              var e = Ss(t),
                n = [];
              for (var i in t) ('constructor' != i || (!e && Lt.call(t, i))) && n.push(i);
              return n;
            }
            function Bi(t, e) {
              return t < e;
            }
            function Ui(t, e) {
              var n = -1,
                i = Ga(t) ? _t(t.length) : [];
              return (
                pi(t, function (t, r, s) {
                  i[++n] = e(t, r, s);
                }),
                i
              );
            }
            function Vi(t) {
              var e = cs(t);
              return 1 == e.length && e[0][2]
                ? Ns(e[0][0], e[0][1])
                : function (n) {
                    return n === t || Oi(n, t, e);
                  };
            }
            function ji(t, e) {
              return ws(t) && Ts(e)
                ? Ns(Ds(t), e)
                : function (i) {
                    var r = Ao(i, t);
                    return r === n && r === e ? Eo(i, t) : Ri(e, r, 3);
                  };
            }
            function Wi(t, e, i, r, s) {
              t !== e &&
                xi(
                  e,
                  function (a, o) {
                    if ((s || (s = new $n()), to(a)))
                      !(function (t, e, i, r, s, a, o) {
                        var l = Cs(t, i),
                          u = Cs(e, i),
                          h = o.get(u);
                        if (h) ei(t, i, h);
                        else {
                          var c = a ? a(l, u, i + '', t, e, o) : n,
                            d = c === n;
                          if (d) {
                            var p = Ha(u),
                              f = !p && Ya(u),
                              m = !p && !f && uo(u);
                            ((c = u),
                              p || f || m
                                ? Ha(l)
                                  ? (c = l)
                                  : Xa(l)
                                    ? (c = Pr(l))
                                    : f
                                      ? ((d = !1), (c = Sr(u, !0)))
                                      : m
                                        ? ((d = !1), (c = Nr(u, !0)))
                                        : (c = [])
                                : ro(u) || Wa(u)
                                  ? ((c = l), Wa(l) ? (c = vo(l)) : (to(l) && !Qa(l)) || (c = ys(u)))
                                  : (d = !1));
                          }
                          (d && (o.set(u, c), s(c, u, r, a, o), o.delete(u)), ei(t, i, c));
                        }
                      })(t, e, o, i, Wi, r, s);
                    else {
                      var l = r ? r(Cs(t, o), a, o + '', t, e, s) : n;
                      (l === n && (l = a), ei(t, o, l));
                    }
                  },
                  Ro
                );
            }
            function Hi(t, e) {
              var i = t.length;
              if (i) return xs((e += e < 0 ? i : 0), i) ? t[e] : n;
            }
            function qi(t, e, n) {
              e = e.length
                ? Re(e, function (t) {
                    return Ha(t)
                      ? function (e) {
                          return Si(e, 1 === t.length ? t[0] : t);
                        }
                      : t;
                  })
                : [rl];
              var i = -1;
              e = Re(e, Qe(us()));
              var r = Ui(t, function (t, n, r) {
                var s = Re(e, function (e) {
                  return e(t);
                });
                return { criteria: s, index: ++i, value: t };
              });
              return (function (t, e) {
                var n = t.length;
                for (t.sort(e); n--; ) t[n] = t[n].value;
                return t;
              })(r, function (t, e) {
                return (function (t, e, n) {
                  for (var i = -1, r = t.criteria, s = e.criteria, a = r.length, o = n.length; ++i < a; ) {
                    var l = Ar(r[i], s[i]);
                    if (l) return i >= o ? l : l * ('desc' == n[i] ? -1 : 1);
                  }
                  return t.index - e.index;
                })(t, e, n);
              });
            }
            function Gi(t, e, n) {
              for (var i = -1, r = e.length, s = {}; ++i < r; ) {
                var a = e[i],
                  o = Si(t, a);
                n(o, a) && tr(s, br(a, t), o);
              }
              return s;
            }
            function Xi(t, e, n, i) {
              var r = i ? je : Ve,
                s = -1,
                a = e.length,
                o = t;
              for (t === e && (e = Pr(e)), n && (o = Re(t, Qe(n))); ++s < a; )
                for (var l = 0, u = e[s], h = n ? n(u) : u; (l = r(o, h, l, i)) > -1; )
                  (o !== t && $t.call(o, l, 1), $t.call(t, l, 1));
              return t;
            }
            function Yi(t, e) {
              for (var n = t ? e.length : 0, i = n - 1; n--; ) {
                var r = e[n];
                if (n == i || r !== s) {
                  var s = r;
                  xs(r) ? $t.call(t, r, 1) : dr(t, r);
                }
              }
              return t;
            }
            function Zi(t, e) {
              return t + ye(Mn() * (e - t + 1));
            }
            function $i(t, e) {
              var n = '';
              if (!t || e < 1 || e > d) return n;
              do {
                (e % 2 && (n += t), (e = ye(e / 2)) && (t += t));
              } while (e);
              return n;
            }
            function Qi(t, e) {
              return zs(As(t, e, rl), t + '');
            }
            function Ji(t) {
              return Jn(Vo(t));
            }
            function Ki(t, e) {
              var n = Vo(t);
              return ks(n, li(e, 0, n.length));
            }
            function tr(t, e, i, r) {
              if (!to(t)) return t;
              for (var s = -1, a = (e = br(e, t)).length, o = a - 1, l = t; null != l && ++s < a; ) {
                var u = Ds(e[s]),
                  h = i;
                if ('__proto__' === u || 'constructor' === u || 'prototype' === u) return t;
                if (s != o) {
                  var c = l[u];
                  (h = r ? r(c, u, l) : n) === n && (h = to(c) ? c : xs(e[s + 1]) ? [] : {});
                }
                (ni(l, u, h), (l = l[u]));
              }
              return t;
            }
            var er = In
                ? function (t, e) {
                    return (In.set(t, e), t);
                  }
                : rl,
              nr = le
                ? function (t, e) {
                    return le(t, 'toString', { configurable: !0, enumerable: !1, value: el(e), writable: !0 });
                  }
                : rl;
            function ir(t) {
              return ks(Vo(t));
            }
            function rr(t, e, n) {
              var i = -1,
                r = t.length;
              (e < 0 && (e = -e > r ? 0 : r + e),
                (n = n > r ? r : n) < 0 && (n += r),
                (r = e > n ? 0 : (n - e) >>> 0),
                (e >>>= 0));
              for (var s = _t(r); ++i < r; ) s[i] = t[i + e];
              return s;
            }
            function sr(t, e) {
              var n;
              return (
                pi(t, function (t, i, r) {
                  return !(n = e(t, i, r));
                }),
                !!n
              );
            }
            function ar(t, e, n) {
              var i = 0,
                r = null == t ? i : t.length;
              if ('number' == typeof e && e == e && r <= 2147483647) {
                for (; i < r; ) {
                  var s = (i + r) >>> 1,
                    a = t[s];
                  null !== a && !lo(a) && (n ? a <= e : a < e) ? (i = s + 1) : (r = s);
                }
                return r;
              }
              return or(t, e, rl, n);
            }
            function or(t, e, i, r) {
              var s = 0,
                a = null == t ? 0 : t.length;
              if (0 === a) return 0;
              for (var o = (e = i(e)) != e, l = null === e, u = lo(e), h = e === n; s < a; ) {
                var c = ye((s + a) / 2),
                  d = i(t[c]),
                  p = d !== n,
                  f = null === d,
                  m = d == d,
                  g = lo(d);
                if (o) var y = r || m;
                else
                  y = h
                    ? m && (r || p)
                    : l
                      ? m && p && (r || !f)
                      : u
                        ? m && p && !f && (r || !g)
                        : !f && !g && (r ? d <= e : d < e);
                y ? (s = c + 1) : (a = c);
              }
              return bn(a, 4294967294);
            }
            function lr(t, e) {
              for (var n = -1, i = t.length, r = 0, s = []; ++n < i; ) {
                var a = t[n],
                  o = e ? e(a) : a;
                if (!n || !Ua(o, l)) {
                  var l = o;
                  s[r++] = 0 === a ? 0 : a;
                }
              }
              return s;
            }
            function ur(t) {
              return 'number' == typeof t ? t : lo(t) ? p : +t;
            }
            function hr(t) {
              if ('string' == typeof t) return t;
              if (Ha(t)) return Re(t, hr) + '';
              if (lo(t)) return Un ? Un.call(t) : '';
              var e = t + '';
              return '0' == e && 1 / t == -1 / 0 ? '-0' : e;
            }
            function cr(t, e, n) {
              var i = -1,
                r = Ie,
                s = t.length,
                a = !0,
                o = [],
                l = o;
              if (n) ((a = !1), (r = ze));
              else if (s >= 200) {
                var u = e ? null : $r(t);
                if (u) return hn(u);
                ((a = !1), (r = Ke), (l = new Zn()));
              } else l = e ? [] : o;
              t: for (; ++i < s; ) {
                var h = t[i],
                  c = e ? e(h) : h;
                if (((h = n || 0 !== h ? h : 0), a && c == c)) {
                  for (var d = l.length; d--; ) if (l[d] === c) continue t;
                  (e && l.push(c), o.push(h));
                } else r(l, c, n) || (l !== o && l.push(c), o.push(h));
              }
              return o;
            }
            function dr(t, e) {
              return null == (t = Es(t, (e = br(e, t)))) || delete t[Ds($s(e))];
            }
            function pr(t, e, n, i) {
              return tr(t, e, n(Si(t, e)), i);
            }
            function fr(t, e, n, i) {
              for (var r = t.length, s = i ? r : -1; (i ? s-- : ++s < r) && e(t[s], s, t); );
              return n ? rr(t, i ? 0 : s, i ? s + 1 : r) : rr(t, i ? s + 1 : 0, i ? r : s);
            }
            function mr(t, e) {
              var n = t;
              return (
                n instanceof qn && (n = n.value()),
                ke(
                  e,
                  function (t, e) {
                    return e.func.apply(e.thisArg, Oe([t], e.args));
                  },
                  n
                )
              );
            }
            function gr(t, e, n) {
              var i = t.length;
              if (i < 2) return i ? cr(t[0]) : [];
              for (var r = -1, s = _t(i); ++r < i; )
                for (var a = t[r], o = -1; ++o < i; ) o != r && (s[r] = di(s[r] || a, t[o], e, n));
              return cr(vi(s, 1), e, n);
            }
            function yr(t, e, i) {
              for (var r = -1, s = t.length, a = e.length, o = {}; ++r < s; ) {
                var l = r < a ? e[r] : n;
                i(o, t[r], l);
              }
              return o;
            }
            function vr(t) {
              return Xa(t) ? t : [];
            }
            function xr(t) {
              return 'function' == typeof t ? t : rl;
            }
            function br(t, e) {
              return Ha(t) ? t : ws(t, e) ? [t] : Ls(xo(t));
            }
            var wr = Qi;
            function _r(t, e, i) {
              var r = t.length;
              return ((i = i === n ? r : i), !e && i >= r ? t : rr(t, e, i));
            }
            var Mr =
              ce ||
              function (t) {
                return pe.clearTimeout(t);
              };
            function Sr(t, e) {
              if (e) return t.slice();
              var n = t.length,
                i = Gt ? Gt(n) : new t.constructor(n);
              return (t.copy(i), i);
            }
            function Tr(t) {
              var e = new t.constructor(t.byteLength);
              return (new qt(e).set(new qt(t)), e);
            }
            function Nr(t, e) {
              var n = e ? Tr(t.buffer) : t.buffer;
              return new t.constructor(n, t.byteOffset, t.length);
            }
            function Ar(t, e) {
              if (t !== e) {
                var i = t !== n,
                  r = null === t,
                  s = t == t,
                  a = lo(t),
                  o = e !== n,
                  l = null === e,
                  u = e == e,
                  h = lo(e);
                if ((!l && !h && !a && t > e) || (a && o && u && !l && !h) || (r && o && u) || (!i && u) || !s)
                  return 1;
                if ((!r && !a && !h && t < e) || (h && i && s && !r && !a) || (l && i && s) || (!o && s) || !u)
                  return -1;
              }
              return 0;
            }
            function Er(t, e, n, i) {
              for (
                var r = -1, s = t.length, a = n.length, o = -1, l = e.length, u = xn(s - a, 0), h = _t(l + u), c = !i;
                ++o < l;
              )
                h[o] = e[o];
              for (; ++r < a; ) (c || r < s) && (h[n[r]] = t[r]);
              for (; u--; ) h[o++] = t[r++];
              return h;
            }
            function Cr(t, e, n, i) {
              for (
                var r = -1,
                  s = t.length,
                  a = -1,
                  o = n.length,
                  l = -1,
                  u = e.length,
                  h = xn(s - o, 0),
                  c = _t(h + u),
                  d = !i;
                ++r < h;
              )
                c[r] = t[r];
              for (var p = r; ++l < u; ) c[p + l] = e[l];
              for (; ++a < o; ) (d || r < s) && (c[p + n[a]] = t[r++]);
              return c;
            }
            function Pr(t, e) {
              var n = -1,
                i = t.length;
              for (e || (e = _t(i)); ++n < i; ) e[n] = t[n];
              return e;
            }
            function Ir(t, e, i, r) {
              var s = !i;
              i || (i = {});
              for (var a = -1, o = e.length; ++a < o; ) {
                var l = e[a],
                  u = r ? r(i[l], t[l], l, i, t) : n;
                (u === n && (u = t[l]), s ? ai(i, l, u) : ni(i, l, u));
              }
              return i;
            }
            function zr(t, e) {
              return function (n, i) {
                var r = Ha(n) ? Ne : ri,
                  s = e ? e() : {};
                return r(n, t, us(i, 2), s);
              };
            }
            function Rr(t) {
              return Qi(function (e, i) {
                var r = -1,
                  s = i.length,
                  a = s > 1 ? i[s - 1] : n,
                  o = s > 2 ? i[2] : n;
                for (
                  a = t.length > 3 && 'function' == typeof a ? (s--, a) : n,
                    o && bs(i[0], i[1], o) && ((a = s < 3 ? n : a), (s = 1)),
                    e = At(e);
                  ++r < s;
                ) {
                  var l = i[r];
                  l && t(e, l, r, a);
                }
                return e;
              });
            }
            function Or(t, e) {
              return function (n, i) {
                if (null == n) return n;
                if (!Ga(n)) return t(n, i);
                for (var r = n.length, s = e ? r : -1, a = At(n); (e ? s-- : ++s < r) && !1 !== i(a[s], s, a); );
                return n;
              };
            }
            function kr(t) {
              return function (e, n, i) {
                for (var r = -1, s = At(e), a = i(e), o = a.length; o--; ) {
                  var l = a[t ? o : ++r];
                  if (!1 === n(s[l], l, s)) break;
                }
                return e;
              };
            }
            function Lr(t) {
              return function (e) {
                var i = an((e = xo(e))) ? pn(e) : n,
                  r = i ? i[0] : e.charAt(0),
                  s = i ? _r(i, 1).join('') : e.slice(1);
                return r[t]() + s;
              };
            }
            function Dr(t) {
              return function (e) {
                return ke(Jo(Ho(e).replace(Jt, '')), t, '');
              };
            }
            function Fr(t) {
              return function () {
                var e = arguments;
                switch (e.length) {
                  case 0:
                    return new t();
                  case 1:
                    return new t(e[0]);
                  case 2:
                    return new t(e[0], e[1]);
                  case 3:
                    return new t(e[0], e[1], e[2]);
                  case 4:
                    return new t(e[0], e[1], e[2], e[3]);
                  case 5:
                    return new t(e[0], e[1], e[2], e[3], e[4]);
                  case 6:
                    return new t(e[0], e[1], e[2], e[3], e[4], e[5]);
                  case 7:
                    return new t(e[0], e[1], e[2], e[3], e[4], e[5], e[6]);
                }
                var n = jn(t.prototype),
                  i = t.apply(n, e);
                return to(i) ? i : n;
              };
            }
            function Br(t) {
              return function (e, i, r) {
                var s = At(e);
                if (!Ga(e)) {
                  var a = us(i, 3);
                  ((e = zo(e)),
                    (i = function (t) {
                      return a(s[t], t, s);
                    }));
                }
                var o = t(e, i, r);
                return o > -1 ? s[a ? e[o] : o] : n;
              };
            }
            function Ur(t) {
              return is(function (e) {
                var r = e.length,
                  s = r,
                  a = Hn.prototype.thru;
                for (t && e.reverse(); s--; ) {
                  var o = e[s];
                  if ('function' != typeof o) throw new Pt(i);
                  if (a && !l && 'wrapper' == os(o)) var l = new Hn([], !0);
                }
                for (s = l ? s : r; ++s < r; ) {
                  var u = os((o = e[s])),
                    h = 'wrapper' == u ? as(o) : n;
                  l =
                    h && _s(h[0]) && 424 == h[1] && !h[4].length && 1 == h[9]
                      ? l[os(h[0])].apply(l, h[3])
                      : 1 == o.length && _s(o)
                        ? l[u]()
                        : l.thru(o);
                }
                return function () {
                  var t = arguments,
                    n = t[0];
                  if (l && 1 == t.length && Ha(n)) return l.plant(n).value();
                  for (var i = 0, s = r ? e[i].apply(this, t) : n; ++i < r; ) s = e[i].call(this, s);
                  return s;
                };
              });
            }
            function Vr(t, e, i, r, s, a, o, l, h, c) {
              var d = e & u,
                p = 1 & e,
                f = 2 & e,
                m = 24 & e,
                g = 512 & e,
                y = f ? n : Fr(t);
              return function u() {
                for (var v = arguments.length, x = _t(v), b = v; b--; ) x[b] = arguments[b];
                if (m)
                  var w = ls(u),
                    _ = (function (t, e) {
                      for (var n = t.length, i = 0; n--; ) t[n] === e && ++i;
                      return i;
                    })(x, w);
                if ((r && (x = Er(x, r, s, m)), a && (x = Cr(x, a, o, m)), (v -= _), m && v < c)) {
                  var M = un(x, w);
                  return Yr(t, e, Vr, u.placeholder, i, x, M, l, h, c - v);
                }
                var S = p ? i : this,
                  T = f ? S[t] : t;
                return (
                  (v = x.length),
                  l
                    ? (x = (function (t, e) {
                        for (var i = t.length, r = bn(e.length, i), s = Pr(t); r--; ) {
                          var a = e[r];
                          t[r] = xs(a, i) ? s[a] : n;
                        }
                        return t;
                      })(x, l))
                    : g && v > 1 && x.reverse(),
                  d && h < v && (x.length = h),
                  this && this !== pe && this instanceof u && (T = y || Fr(T)),
                  T.apply(S, x)
                );
              };
            }
            function jr(t, e) {
              return function (n, i) {
                return (function (t, e, n, i) {
                  return (
                    wi(t, function (t, r, s) {
                      e(i, n(t), r, s);
                    }),
                    i
                  );
                })(n, t, e(i), {});
              };
            }
            function Wr(t, e) {
              return function (i, r) {
                var s;
                if (i === n && r === n) return e;
                if ((i !== n && (s = i), r !== n)) {
                  if (s === n) return r;
                  ('string' == typeof i || 'string' == typeof r
                    ? ((i = hr(i)), (r = hr(r)))
                    : ((i = ur(i)), (r = ur(r))),
                    (s = t(i, r)));
                }
                return s;
              };
            }
            function Hr(t) {
              return is(function (e) {
                return (
                  (e = Re(e, Qe(us()))),
                  Qi(function (n) {
                    var i = this;
                    return t(e, function (t) {
                      return Te(t, i, n);
                    });
                  })
                );
              });
            }
            function qr(t, e) {
              var i = (e = e === n ? ' ' : hr(e)).length;
              if (i < 2) return i ? $i(e, t) : e;
              var r = $i(e, me(t / dn(e)));
              return an(e) ? _r(pn(r), 0, t).join('') : r.slice(0, t);
            }
            function Gr(t) {
              return function (e, i, r) {
                return (
                  r && 'number' != typeof r && bs(e, i, r) && (i = r = n),
                  (e = fo(e)),
                  i === n ? ((i = e), (e = 0)) : (i = fo(i)),
                  (function (t, e, n, i) {
                    for (var r = -1, s = xn(me((e - t) / (n || 1)), 0), a = _t(s); s--; )
                      ((a[i ? s : ++r] = t), (t += n));
                    return a;
                  })(e, i, (r = r === n ? (e < i ? 1 : -1) : fo(r)), t)
                );
              };
            }
            function Xr(t) {
              return function (e, n) {
                return (('string' == typeof e && 'string' == typeof n) || ((e = yo(e)), (n = yo(n))), t(e, n));
              };
            }
            function Yr(t, e, i, r, s, a, u, h, c, d) {
              var p = 8 & e;
              ((e |= p ? o : l), 4 & (e &= ~(p ? l : o)) || (e &= -4));
              var f = [t, e, s, p ? a : n, p ? u : n, p ? n : a, p ? n : u, h, c, d],
                m = i.apply(n, f);
              return (_s(t) && Ps(m, f), (m.placeholder = r), Rs(m, t, e));
            }
            function Zr(t) {
              var e = Nt[t];
              return function (t, n) {
                if (((t = yo(t)), (n = null == n ? 0 : bn(mo(n), 292)) && Ge(t))) {
                  var i = (xo(t) + 'e').split('e');
                  return +((i = (xo(e(i[0] + 'e' + (+i[1] + n))) + 'e').split('e'))[0] + 'e' + (+i[1] - n));
                }
                return e(t);
              };
            }
            var $r =
              En && 1 / hn(new En([, -0]))[1] == c
                ? function (t) {
                    return new En(t);
                  }
                : ul;
            function Qr(t) {
              return function (e) {
                var n = ms(e);
                return n == M
                  ? on(e)
                  : n == E
                    ? cn(e)
                    : (function (t, e) {
                        return Re(e, function (e) {
                          return [e, t[e]];
                        });
                      })(e, t(e));
              };
            }
            function Jr(t, e, r, c, d, p, f, m) {
              var g = 2 & e;
              if (!g && 'function' != typeof t) throw new Pt(i);
              var y = c ? c.length : 0;
              if (
                (y || ((e &= -97), (c = d = n)),
                (f = f === n ? f : xn(mo(f), 0)),
                (m = m === n ? m : mo(m)),
                (y -= d ? d.length : 0),
                e & l)
              ) {
                var v = c,
                  x = d;
                c = d = n;
              }
              var b = g ? n : as(t),
                w = [t, e, r, c, d, v, x, p, f, m];
              if (
                (b &&
                  (function (t, e) {
                    var n = t[1],
                      i = e[1],
                      r = n | i,
                      a = r < 131,
                      o =
                        (i == u && 8 == n) ||
                        (i == u && n == h && t[7].length <= e[8]) ||
                        (384 == i && e[7].length <= e[8] && 8 == n);
                    if (!a && !o) return t;
                    1 & i && ((t[2] = e[2]), (r |= 1 & n ? 0 : 4));
                    var l = e[3];
                    if (l) {
                      var c = t[3];
                      ((t[3] = c ? Er(c, l, e[4]) : l), (t[4] = c ? un(t[3], s) : e[4]));
                    }
                    ((l = e[5]) && ((c = t[5]), (t[5] = c ? Cr(c, l, e[6]) : l), (t[6] = c ? un(t[5], s) : e[6])),
                      (l = e[7]) && (t[7] = l),
                      i & u && (t[8] = null == t[8] ? e[8] : bn(t[8], e[8])),
                      null == t[9] && (t[9] = e[9]),
                      (t[0] = e[0]),
                      (t[1] = r));
                  })(w, b),
                (t = w[0]),
                (e = w[1]),
                (r = w[2]),
                (c = w[3]),
                (d = w[4]),
                !(m = w[9] = w[9] === n ? (g ? 0 : t.length) : xn(w[9] - y, 0)) && 24 & e && (e &= -25),
                e && 1 != e)
              )
                _ =
                  8 == e || e == a
                    ? (function (t, e, i) {
                        var r = Fr(t);
                        return function s() {
                          for (var a = arguments.length, o = _t(a), l = a, u = ls(s); l--; ) o[l] = arguments[l];
                          var h = a < 3 && o[0] !== u && o[a - 1] !== u ? [] : un(o, u);
                          return (a -= h.length) < i
                            ? Yr(t, e, Vr, s.placeholder, n, o, h, n, n, i - a)
                            : Te(this && this !== pe && this instanceof s ? r : t, this, o);
                        };
                      })(t, e, m)
                    : (e != o && 33 != e) || d.length
                      ? Vr.apply(n, w)
                      : (function (t, e, n, i) {
                          var r = 1 & e,
                            s = Fr(t);
                          return function e() {
                            for (
                              var a = -1,
                                o = arguments.length,
                                l = -1,
                                u = i.length,
                                h = _t(u + o),
                                c = this && this !== pe && this instanceof e ? s : t;
                              ++l < u;
                            )
                              h[l] = i[l];
                            for (; o--; ) h[l++] = arguments[++a];
                            return Te(c, r ? n : this, h);
                          };
                        })(t, e, r, c);
              else
                var _ = (function (t, e, n) {
                  var i = 1 & e,
                    r = Fr(t);
                  return function e() {
                    return (this && this !== pe && this instanceof e ? r : t).apply(i ? n : this, arguments);
                  };
                })(t, e, r);
              return Rs((b ? er : Ps)(_, w), t, e);
            }
            function Kr(t, e, i, r) {
              return t === n || (Ua(t, Rt[i]) && !Lt.call(r, i)) ? e : t;
            }
            function ts(t, e, i, r, s, a) {
              return (to(t) && to(e) && (a.set(e, t), Wi(t, e, n, ts, a), a.delete(e)), t);
            }
            function es(t) {
              return ro(t) ? n : t;
            }
            function ns(t, e, i, r, s, a) {
              var o = 1 & i,
                l = t.length,
                u = e.length;
              if (l != u && !(o && u > l)) return !1;
              var h = a.get(t),
                c = a.get(e);
              if (h && c) return h == e && c == t;
              var d = -1,
                p = !0,
                f = 2 & i ? new Zn() : n;
              for (a.set(t, e), a.set(e, t); ++d < l; ) {
                var m = t[d],
                  g = e[d];
                if (r) var y = o ? r(g, m, d, e, t, a) : r(m, g, d, t, e, a);
                if (y !== n) {
                  if (y) continue;
                  p = !1;
                  break;
                }
                if (f) {
                  if (
                    !De(e, function (t, e) {
                      if (!Ke(f, e) && (m === t || s(m, t, i, r, a))) return f.push(e);
                    })
                  ) {
                    p = !1;
                    break;
                  }
                } else if (m !== g && !s(m, g, i, r, a)) {
                  p = !1;
                  break;
                }
              }
              return (a.delete(t), a.delete(e), p);
            }
            function is(t) {
              return zs(As(t, n, qs), t + '');
            }
            function rs(t) {
              return Ti(t, zo, ps);
            }
            function ss(t) {
              return Ti(t, Ro, fs);
            }
            var as = In
              ? function (t) {
                  return In.get(t);
                }
              : ul;
            function os(t) {
              for (var e = t.name + '', n = zn[e], i = Lt.call(zn, e) ? n.length : 0; i--; ) {
                var r = n[i],
                  s = r.func;
                if (null == s || s == t) return r.name;
              }
              return e;
            }
            function ls(t) {
              return (Lt.call(Vn, 'placeholder') ? Vn : t).placeholder;
            }
            function us() {
              var t = Vn.iteratee || sl;
              return ((t = t === sl ? Li : t), arguments.length ? t(arguments[0], arguments[1]) : t);
            }
            function hs(t, e) {
              var n,
                i,
                r = t.__data__;
              return (
                'string' == (i = typeof (n = e)) || 'number' == i || 'symbol' == i || 'boolean' == i
                  ? '__proto__' !== n
                  : null === n
              )
                ? r['string' == typeof e ? 'string' : 'hash']
                : r.map;
            }
            function cs(t) {
              for (var e = zo(t), n = e.length; n--; ) {
                var i = e[n],
                  r = t[i];
                e[n] = [i, r, Ts(r)];
              }
              return e;
            }
            function ds(t, e) {
              var i = (function (t, e) {
                return null == t ? n : t[e];
              })(t, e);
              return ki(i) ? i : n;
            }
            var ps = ve
                ? function (t) {
                    return null == t
                      ? []
                      : ((t = At(t)),
                        Pe(ve(t), function (e) {
                          return Zt.call(t, e);
                        }));
                  }
                : gl,
              fs = ve
                ? function (t) {
                    for (var e = []; t; ) (Oe(e, ps(t)), (t = Xt(t)));
                    return e;
                  }
                : gl,
              ms = Ni;
            function gs(t, e, n) {
              for (var i = -1, r = (e = br(e, t)).length, s = !1; ++i < r; ) {
                var a = Ds(e[i]);
                if (!(s = null != t && n(t, a))) break;
                t = t[a];
              }
              return s || ++i != r ? s : !!(r = null == t ? 0 : t.length) && Ka(r) && xs(a, r) && (Ha(t) || Wa(t));
            }
            function ys(t) {
              return 'function' != typeof t.constructor || Ss(t) ? {} : jn(Xt(t));
            }
            function vs(t) {
              return Ha(t) || Wa(t) || !!(Qt && t && t[Qt]);
            }
            function xs(t, e) {
              var n = typeof t;
              return (
                !!(e = null == e ? d : e) &&
                ('number' == n || ('symbol' != n && vt.test(t))) &&
                t > -1 &&
                t % 1 == 0 &&
                t < e
              );
            }
            function bs(t, e, n) {
              if (!to(n)) return !1;
              var i = typeof e;
              return !!('number' == i ? Ga(n) && xs(e, n.length) : 'string' == i && e in n) && Ua(n[e], t);
            }
            function ws(t, e) {
              if (Ha(t)) return !1;
              var n = typeof t;
              return (
                !('number' != n && 'symbol' != n && 'boolean' != n && null != t && !lo(t)) ||
                tt.test(t) ||
                !K.test(t) ||
                (null != e && t in At(e))
              );
            }
            function _s(t) {
              var e = os(t),
                n = Vn[e];
              if ('function' != typeof n || !(e in qn.prototype)) return !1;
              if (t === n) return !0;
              var i = as(n);
              return !!i && t === i[0];
            }
            ((Tn && ms(new Tn(new ArrayBuffer(1))) != R) ||
              (Nn && ms(new Nn()) != M) ||
              (An && ms(An.resolve()) != N) ||
              (En && ms(new En()) != E) ||
              (Cn && ms(new Cn()) != I)) &&
              (ms = function (t) {
                var e = Ni(t),
                  i = e == T ? t.constructor : n,
                  r = i ? Fs(i) : '';
                if (r)
                  switch (r) {
                    case Rn:
                      return R;
                    case On:
                      return M;
                    case kn:
                      return N;
                    case Ln:
                      return E;
                    case Dn:
                      return I;
                  }
                return e;
              });
            var Ms = Ot ? Qa : yl;
            function Ss(t) {
              var e = t && t.constructor;
              return t === (('function' == typeof e && e.prototype) || Rt);
            }
            function Ts(t) {
              return t == t && !to(t);
            }
            function Ns(t, e) {
              return function (i) {
                return null != i && i[t] === e && (e !== n || t in At(i));
              };
            }
            function As(t, e, i) {
              return (
                (e = xn(e === n ? t.length - 1 : e, 0)),
                function () {
                  for (var n = arguments, r = -1, s = xn(n.length - e, 0), a = _t(s); ++r < s; ) a[r] = n[e + r];
                  r = -1;
                  for (var o = _t(e + 1); ++r < e; ) o[r] = n[r];
                  return ((o[e] = i(a)), Te(t, this, o));
                }
              );
            }
            function Es(t, e) {
              return e.length < 2 ? t : Si(t, rr(e, 0, -1));
            }
            function Cs(t, e) {
              if (('constructor' !== e || 'function' != typeof t[e]) && '__proto__' != e) return t[e];
            }
            var Ps = Os(er),
              Is =
                fe ||
                function (t, e) {
                  return pe.setTimeout(t, e);
                },
              zs = Os(nr);
            function Rs(t, e, n) {
              var i = e + '';
              return zs(
                t,
                (function (t, e) {
                  var n = e.length;
                  if (!n) return t;
                  var i = n - 1;
                  return (
                    (e[i] = (n > 1 ? '& ' : '') + e[i]),
                    (e = e.join(n > 2 ? ', ' : ' ')),
                    t.replace(at, '{\n/* [wrapped with ' + e + '] */\n')
                  );
                })(
                  i,
                  (function (t, e) {
                    return (
                      Ae(m, function (n) {
                        var i = '_.' + n[0];
                        e & n[1] && !Ie(t, i) && t.push(i);
                      }),
                      t.sort()
                    );
                  })(
                    (function (t) {
                      var e = t.match(ot);
                      return e ? e[1].split(lt) : [];
                    })(i),
                    n
                  )
                )
              );
            }
            function Os(t) {
              var e = 0,
                i = 0;
              return function () {
                var r = wn(),
                  s = 16 - (r - i);
                if (((i = r), s > 0)) {
                  if (++e >= 800) return arguments[0];
                } else e = 0;
                return t.apply(n, arguments);
              };
            }
            function ks(t, e) {
              var i = -1,
                r = t.length,
                s = r - 1;
              for (e = e === n ? r : e; ++i < e; ) {
                var a = Zi(i, s),
                  o = t[a];
                ((t[a] = t[i]), (t[i] = o));
              }
              return ((t.length = e), t);
            }
            var Ls = (function (t) {
              var e = Oa(t, function (t) {
                  return (500 === n.size && n.clear(), t);
                }),
                n = e.cache;
              return e;
            })(function (t) {
              var e = [];
              return (
                46 === t.charCodeAt(0) && e.push(''),
                t.replace(et, function (t, n, i, r) {
                  e.push(i ? r.replace(ct, '$1') : n || t);
                }),
                e
              );
            });
            function Ds(t) {
              if ('string' == typeof t || lo(t)) return t;
              var e = t + '';
              return '0' == e && 1 / t == -1 / 0 ? '-0' : e;
            }
            function Fs(t) {
              if (null != t) {
                try {
                  return kt.call(t);
                } catch (t) {}
                try {
                  return t + '';
                } catch (t) {}
              }
              return '';
            }
            function Bs(t) {
              if (t instanceof qn) return t.clone();
              var e = new Hn(t.__wrapped__, t.__chain__);
              return (
                (e.__actions__ = Pr(t.__actions__)),
                (e.__index__ = t.__index__),
                (e.__values__ = t.__values__),
                e
              );
            }
            var Us = Qi(function (t, e) {
                return Xa(t) ? di(t, vi(e, 1, Xa, !0)) : [];
              }),
              Vs = Qi(function (t, e) {
                var i = $s(e);
                return (Xa(i) && (i = n), Xa(t) ? di(t, vi(e, 1, Xa, !0), us(i, 2)) : []);
              }),
              js = Qi(function (t, e) {
                var i = $s(e);
                return (Xa(i) && (i = n), Xa(t) ? di(t, vi(e, 1, Xa, !0), n, i) : []);
              });
            function Ws(t, e, n) {
              var i = null == t ? 0 : t.length;
              if (!i) return -1;
              var r = null == n ? 0 : mo(n);
              return (r < 0 && (r = xn(i + r, 0)), Ue(t, us(e, 3), r));
            }
            function Hs(t, e, i) {
              var r = null == t ? 0 : t.length;
              if (!r) return -1;
              var s = r - 1;
              return (i !== n && ((s = mo(i)), (s = i < 0 ? xn(r + s, 0) : bn(s, r - 1))), Ue(t, us(e, 3), s, !0));
            }
            function qs(t) {
              return null != t && t.length ? vi(t, 1) : [];
            }
            function Gs(t) {
              return t && t.length ? t[0] : n;
            }
            var Xs = Qi(function (t) {
                var e = Re(t, vr);
                return e.length && e[0] === t[0] ? Pi(e) : [];
              }),
              Ys = Qi(function (t) {
                var e = $s(t),
                  i = Re(t, vr);
                return (e === $s(i) ? (e = n) : i.pop(), i.length && i[0] === t[0] ? Pi(i, us(e, 2)) : []);
              }),
              Zs = Qi(function (t) {
                var e = $s(t),
                  i = Re(t, vr);
                return ((e = 'function' == typeof e ? e : n) && i.pop(), i.length && i[0] === t[0] ? Pi(i, n, e) : []);
              });
            function $s(t) {
              var e = null == t ? 0 : t.length;
              return e ? t[e - 1] : n;
            }
            var Qs = Qi(Js);
            function Js(t, e) {
              return t && t.length && e && e.length ? Xi(t, e) : t;
            }
            var Ks = is(function (t, e) {
              var n = null == t ? 0 : t.length,
                i = oi(t, e);
              return (
                Yi(
                  t,
                  Re(e, function (t) {
                    return xs(t, n) ? +t : t;
                  }).sort(Ar)
                ),
                i
              );
            });
            function ta(t) {
              return null == t ? t : Sn.call(t);
            }
            var ea = Qi(function (t) {
                return cr(vi(t, 1, Xa, !0));
              }),
              na = Qi(function (t) {
                var e = $s(t);
                return (Xa(e) && (e = n), cr(vi(t, 1, Xa, !0), us(e, 2)));
              }),
              ia = Qi(function (t) {
                var e = $s(t);
                return ((e = 'function' == typeof e ? e : n), cr(vi(t, 1, Xa, !0), n, e));
              });
            function ra(t) {
              if (!t || !t.length) return [];
              var e = 0;
              return (
                (t = Pe(t, function (t) {
                  if (Xa(t)) return ((e = xn(t.length, e)), !0);
                })),
                Ze(e, function (e) {
                  return Re(t, qe(e));
                })
              );
            }
            function sa(t, e) {
              if (!t || !t.length) return [];
              var i = ra(t);
              return null == e
                ? i
                : Re(i, function (t) {
                    return Te(e, n, t);
                  });
            }
            var aa = Qi(function (t, e) {
                return Xa(t) ? di(t, e) : [];
              }),
              oa = Qi(function (t) {
                return gr(Pe(t, Xa));
              }),
              la = Qi(function (t) {
                var e = $s(t);
                return (Xa(e) && (e = n), gr(Pe(t, Xa), us(e, 2)));
              }),
              ua = Qi(function (t) {
                var e = $s(t);
                return ((e = 'function' == typeof e ? e : n), gr(Pe(t, Xa), n, e));
              }),
              ha = Qi(ra),
              ca = Qi(function (t) {
                var e = t.length,
                  i = e > 1 ? t[e - 1] : n;
                return ((i = 'function' == typeof i ? (t.pop(), i) : n), sa(t, i));
              });
            function da(t) {
              var e = Vn(t);
              return ((e.__chain__ = !0), e);
            }
            function pa(t, e) {
              return e(t);
            }
            var fa = is(function (t) {
                var e = t.length,
                  i = e ? t[0] : 0,
                  r = this.__wrapped__,
                  s = function (e) {
                    return oi(e, t);
                  };
                return !(e > 1 || this.__actions__.length) && r instanceof qn && xs(i)
                  ? ((r = r.slice(i, +i + (e ? 1 : 0))).__actions__.push({ func: pa, args: [s], thisArg: n }),
                    new Hn(r, this.__chain__).thru(function (t) {
                      return (e && !t.length && t.push(n), t);
                    }))
                  : this.thru(s);
              }),
              ma = zr(function (t, e, n) {
                Lt.call(t, n) ? ++t[n] : ai(t, n, 1);
              }),
              ga = Br(Ws),
              ya = Br(Hs);
            function va(t, e) {
              return (Ha(t) ? Ae : pi)(t, us(e, 3));
            }
            function xa(t, e) {
              return (Ha(t) ? Ee : fi)(t, us(e, 3));
            }
            var ba = zr(function (t, e, n) {
                Lt.call(t, n) ? t[n].push(e) : ai(t, n, [e]);
              }),
              wa = Qi(function (t, e, n) {
                var i = -1,
                  r = 'function' == typeof e,
                  s = Ga(t) ? _t(t.length) : [];
                return (
                  pi(t, function (t) {
                    s[++i] = r ? Te(e, t, n) : Ii(t, e, n);
                  }),
                  s
                );
              }),
              _a = zr(function (t, e, n) {
                ai(t, n, e);
              });
            function Ma(t, e) {
              return (Ha(t) ? Re : Ui)(t, us(e, 3));
            }
            var Sa = zr(
                function (t, e, n) {
                  t[n ? 0 : 1].push(e);
                },
                function () {
                  return [[], []];
                }
              ),
              Ta = Qi(function (t, e) {
                if (null == t) return [];
                var n = e.length;
                return (
                  n > 1 && bs(t, e[0], e[1]) ? (e = []) : n > 2 && bs(e[0], e[1], e[2]) && (e = [e[0]]),
                  qi(t, vi(e, 1), [])
                );
              }),
              Na =
                de ||
                function () {
                  return pe.Date.now();
                };
            function Aa(t, e, i) {
              return ((e = i ? n : e), (e = t && null == e ? t.length : e), Jr(t, u, n, n, n, n, e));
            }
            function Ea(t, e) {
              var r;
              if ('function' != typeof e) throw new Pt(i);
              return (
                (t = mo(t)),
                function () {
                  return (--t > 0 && (r = e.apply(this, arguments)), t <= 1 && (e = n), r);
                }
              );
            }
            var Ca = Qi(function (t, e, n) {
                var i = 1;
                if (n.length) {
                  var r = un(n, ls(Ca));
                  i |= o;
                }
                return Jr(t, i, e, n, r);
              }),
              Pa = Qi(function (t, e, n) {
                var i = 3;
                if (n.length) {
                  var r = un(n, ls(Pa));
                  i |= o;
                }
                return Jr(e, i, t, n, r);
              });
            function Ia(t, e, r) {
              var s,
                a,
                o,
                l,
                u,
                h,
                c = 0,
                d = !1,
                p = !1,
                f = !0;
              if ('function' != typeof t) throw new Pt(i);
              function m(e) {
                var i = s,
                  r = a;
                return ((s = a = n), (c = e), (l = t.apply(r, i)));
              }
              function g(t) {
                var i = t - h;
                return h === n || i >= e || i < 0 || (p && t - c >= o);
              }
              function y() {
                var t = Na();
                if (g(t)) return v(t);
                u = Is(
                  y,
                  (function (t) {
                    var n = e - (t - h);
                    return p ? bn(n, o - (t - c)) : n;
                  })(t)
                );
              }
              function v(t) {
                return ((u = n), f && s ? m(t) : ((s = a = n), l));
              }
              function x() {
                var t = Na(),
                  i = g(t);
                if (((s = arguments), (a = this), (h = t), i)) {
                  if (u === n)
                    return (function (t) {
                      return ((c = t), (u = Is(y, e)), d ? m(t) : l);
                    })(h);
                  if (p) return (Mr(u), (u = Is(y, e)), m(h));
                }
                return (u === n && (u = Is(y, e)), l);
              }
              return (
                (e = yo(e) || 0),
                to(r) &&
                  ((d = !!r.leading),
                  (o = (p = 'maxWait' in r) ? xn(yo(r.maxWait) || 0, e) : o),
                  (f = 'trailing' in r ? !!r.trailing : f)),
                (x.cancel = function () {
                  (u !== n && Mr(u), (c = 0), (s = h = a = u = n));
                }),
                (x.flush = function () {
                  return u === n ? l : v(Na());
                }),
                x
              );
            }
            var za = Qi(function (t, e) {
                return ci(t, 1, e);
              }),
              Ra = Qi(function (t, e, n) {
                return ci(t, yo(e) || 0, n);
              });
            function Oa(t, e) {
              if ('function' != typeof t || (null != e && 'function' != typeof e)) throw new Pt(i);
              var n = function () {
                var i = arguments,
                  r = e ? e.apply(this, i) : i[0],
                  s = n.cache;
                if (s.has(r)) return s.get(r);
                var a = t.apply(this, i);
                return ((n.cache = s.set(r, a) || s), a);
              };
              return ((n.cache = new (Oa.Cache || Yn)()), n);
            }
            function ka(t) {
              if ('function' != typeof t) throw new Pt(i);
              return function () {
                var e = arguments;
                switch (e.length) {
                  case 0:
                    return !t.call(this);
                  case 1:
                    return !t.call(this, e[0]);
                  case 2:
                    return !t.call(this, e[0], e[1]);
                  case 3:
                    return !t.call(this, e[0], e[1], e[2]);
                }
                return !t.apply(this, e);
              };
            }
            Oa.Cache = Yn;
            var La = wr(function (t, e) {
                var n = (e = 1 == e.length && Ha(e[0]) ? Re(e[0], Qe(us())) : Re(vi(e, 1), Qe(us()))).length;
                return Qi(function (i) {
                  for (var r = -1, s = bn(i.length, n); ++r < s; ) i[r] = e[r].call(this, i[r]);
                  return Te(t, this, i);
                });
              }),
              Da = Qi(function (t, e) {
                var i = un(e, ls(Da));
                return Jr(t, o, n, e, i);
              }),
              Fa = Qi(function (t, e) {
                var i = un(e, ls(Fa));
                return Jr(t, l, n, e, i);
              }),
              Ba = is(function (t, e) {
                return Jr(t, h, n, n, n, e);
              });
            function Ua(t, e) {
              return t === e || (t != t && e != e);
            }
            var Va = Xr(Ai),
              ja = Xr(function (t, e) {
                return t >= e;
              }),
              Wa = zi(
                (function () {
                  return arguments;
                })()
              )
                ? zi
                : function (t) {
                    return eo(t) && Lt.call(t, 'callee') && !Zt.call(t, 'callee');
                  },
              Ha = _t.isArray,
              qa = xe
                ? Qe(xe)
                : function (t) {
                    return eo(t) && Ni(t) == z;
                  };
            function Ga(t) {
              return null != t && Ka(t.length) && !Qa(t);
            }
            function Xa(t) {
              return eo(t) && Ga(t);
            }
            var Ya = Fe || yl,
              Za = be
                ? Qe(be)
                : function (t) {
                    return eo(t) && Ni(t) == x;
                  };
            function $a(t) {
              if (!eo(t)) return !1;
              var e = Ni(t);
              return (
                e == b ||
                '[object DOMException]' == e ||
                ('string' == typeof t.message && 'string' == typeof t.name && !ro(t))
              );
            }
            function Qa(t) {
              if (!to(t)) return !1;
              var e = Ni(t);
              return e == w || e == _ || '[object AsyncFunction]' == e || '[object Proxy]' == e;
            }
            function Ja(t) {
              return 'number' == typeof t && t == mo(t);
            }
            function Ka(t) {
              return 'number' == typeof t && t > -1 && t % 1 == 0 && t <= d;
            }
            function to(t) {
              var e = typeof t;
              return null != t && ('object' == e || 'function' == e);
            }
            function eo(t) {
              return null != t && 'object' == typeof t;
            }
            var no = we
              ? Qe(we)
              : function (t) {
                  return eo(t) && ms(t) == M;
                };
            function io(t) {
              return 'number' == typeof t || (eo(t) && Ni(t) == S);
            }
            function ro(t) {
              if (!eo(t) || Ni(t) != T) return !1;
              var e = Xt(t);
              if (null === e) return !0;
              var n = Lt.call(e, 'constructor') && e.constructor;
              return 'function' == typeof n && n instanceof n && kt.call(n) == Ut;
            }
            var so = _e
                ? Qe(_e)
                : function (t) {
                    return eo(t) && Ni(t) == A;
                  },
              ao = Me
                ? Qe(Me)
                : function (t) {
                    return eo(t) && ms(t) == E;
                  };
            function oo(t) {
              return 'string' == typeof t || (!Ha(t) && eo(t) && Ni(t) == C);
            }
            function lo(t) {
              return 'symbol' == typeof t || (eo(t) && Ni(t) == P);
            }
            var uo = Se
                ? Qe(Se)
                : function (t) {
                    return eo(t) && Ka(t.length) && !!ae[Ni(t)];
                  },
              ho = Xr(Bi),
              co = Xr(function (t, e) {
                return t <= e;
              });
            function po(t) {
              if (!t) return [];
              if (Ga(t)) return oo(t) ? pn(t) : Pr(t);
              if (te && t[te])
                return (function (t) {
                  for (var e, n = []; !(e = t.next()).done; ) n.push(e.value);
                  return n;
                })(t[te]());
              var e = ms(t);
              return (e == M ? on : e == E ? hn : Vo)(t);
            }
            function fo(t) {
              return t
                ? (t = yo(t)) === c || t === -1 / 0
                  ? 17976931348623157e292 * (t < 0 ? -1 : 1)
                  : t == t
                    ? t
                    : 0
                : 0 === t
                  ? t
                  : 0;
            }
            function mo(t) {
              var e = fo(t),
                n = e % 1;
              return e == e ? (n ? e - n : e) : 0;
            }
            function go(t) {
              return t ? li(mo(t), 0, f) : 0;
            }
            function yo(t) {
              if ('number' == typeof t) return t;
              if (lo(t)) return p;
              if (to(t)) {
                var e = 'function' == typeof t.valueOf ? t.valueOf() : t;
                t = to(e) ? e + '' : e;
              }
              if ('string' != typeof t) return 0 === t ? t : +t;
              t = $e(t);
              var n = mt.test(t);
              return n || yt.test(t) ? he(t.slice(2), n ? 2 : 8) : ft.test(t) ? p : +t;
            }
            function vo(t) {
              return Ir(t, Ro(t));
            }
            function xo(t) {
              return null == t ? '' : hr(t);
            }
            var bo = Rr(function (t, e) {
                if (Ss(e) || Ga(e)) Ir(e, zo(e), t);
                else for (var n in e) Lt.call(e, n) && ni(t, n, e[n]);
              }),
              wo = Rr(function (t, e) {
                Ir(e, Ro(e), t);
              }),
              _o = Rr(function (t, e, n, i) {
                Ir(e, Ro(e), t, i);
              }),
              Mo = Rr(function (t, e, n, i) {
                Ir(e, zo(e), t, i);
              }),
              So = is(oi),
              To = Qi(function (t, e) {
                t = At(t);
                var i = -1,
                  r = e.length,
                  s = r > 2 ? e[2] : n;
                for (s && bs(e[0], e[1], s) && (r = 1); ++i < r; )
                  for (var a = e[i], o = Ro(a), l = -1, u = o.length; ++l < u; ) {
                    var h = o[l],
                      c = t[h];
                    (c === n || (Ua(c, Rt[h]) && !Lt.call(t, h))) && (t[h] = a[h]);
                  }
                return t;
              }),
              No = Qi(function (t) {
                return (t.push(n, ts), Te(ko, n, t));
              });
            function Ao(t, e, i) {
              var r = null == t ? n : Si(t, e);
              return r === n ? i : r;
            }
            function Eo(t, e) {
              return null != t && gs(t, e, Ci);
            }
            var Co = jr(function (t, e, n) {
                (null != e && 'function' != typeof e.toString && (e = Bt.call(e)), (t[e] = n));
              }, el(rl)),
              Po = jr(function (t, e, n) {
                (null != e && 'function' != typeof e.toString && (e = Bt.call(e)),
                  Lt.call(t, e) ? t[e].push(n) : (t[e] = [n]));
              }, us),
              Io = Qi(Ii);
            function zo(t) {
              return Ga(t) ? Qn(t) : Di(t);
            }
            function Ro(t) {
              return Ga(t) ? Qn(t, !0) : Fi(t);
            }
            var Oo = Rr(function (t, e, n) {
                Wi(t, e, n);
              }),
              ko = Rr(function (t, e, n, i) {
                Wi(t, e, n, i);
              }),
              Lo = is(function (t, e) {
                var n = {};
                if (null == t) return n;
                var i = !1;
                ((e = Re(e, function (e) {
                  return ((e = br(e, t)), i || (i = e.length > 1), e);
                })),
                  Ir(t, ss(t), n),
                  i && (n = ui(n, 7, es)));
                for (var r = e.length; r--; ) dr(n, e[r]);
                return n;
              }),
              Do = is(function (t, e) {
                return null == t
                  ? {}
                  : (function (t, e) {
                      return Gi(t, e, function (e, n) {
                        return Eo(t, n);
                      });
                    })(t, e);
              });
            function Fo(t, e) {
              if (null == t) return {};
              var n = Re(ss(t), function (t) {
                return [t];
              });
              return (
                (e = us(e)),
                Gi(t, n, function (t, n) {
                  return e(t, n[0]);
                })
              );
            }
            var Bo = Qr(zo),
              Uo = Qr(Ro);
            function Vo(t) {
              return null == t ? [] : Je(t, zo(t));
            }
            var jo = Dr(function (t, e, n) {
              return ((e = e.toLowerCase()), t + (n ? Wo(e) : e));
            });
            function Wo(t) {
              return Qo(xo(t).toLowerCase());
            }
            function Ho(t) {
              return (t = xo(t)) && t.replace(xt, nn).replace(Kt, '');
            }
            var qo = Dr(function (t, e, n) {
                return t + (n ? '-' : '') + e.toLowerCase();
              }),
              Go = Dr(function (t, e, n) {
                return t + (n ? ' ' : '') + e.toLowerCase();
              }),
              Xo = Lr('toLowerCase'),
              Yo = Dr(function (t, e, n) {
                return t + (n ? '_' : '') + e.toLowerCase();
              }),
              Zo = Dr(function (t, e, n) {
                return t + (n ? ' ' : '') + Qo(e);
              }),
              $o = Dr(function (t, e, n) {
                return t + (n ? ' ' : '') + e.toUpperCase();
              }),
              Qo = Lr('toUpperCase');
            function Jo(t, e, i) {
              return (
                (t = xo(t)),
                (e = i ? n : e) === n
                  ? (function (t) {
                      return ie.test(t);
                    })(t)
                    ? (function (t) {
                        return t.match(ee) || [];
                      })(t)
                    : (function (t) {
                        return t.match(ut) || [];
                      })(t)
                  : t.match(e) || []
              );
            }
            var Ko = Qi(function (t, e) {
                try {
                  return Te(t, n, e);
                } catch (t) {
                  return $a(t) ? t : new St(t);
                }
              }),
              tl = is(function (t, e) {
                return (
                  Ae(e, function (e) {
                    ((e = Ds(e)), ai(t, e, Ca(t[e], t)));
                  }),
                  t
                );
              });
            function el(t) {
              return function () {
                return t;
              };
            }
            var nl = Ur(),
              il = Ur(!0);
            function rl(t) {
              return t;
            }
            function sl(t) {
              return Li('function' == typeof t ? t : ui(t, 1));
            }
            var al = Qi(function (t, e) {
                return function (n) {
                  return Ii(n, t, e);
                };
              }),
              ol = Qi(function (t, e) {
                return function (n) {
                  return Ii(t, n, e);
                };
              });
            function ll(t, e, n) {
              var i = zo(e),
                r = Mi(e, i);
              null != n || (to(e) && (r.length || !i.length)) || ((n = e), (e = t), (t = this), (r = Mi(e, zo(e))));
              var s = !(to(n) && 'chain' in n && !n.chain),
                a = Qa(t);
              return (
                Ae(r, function (n) {
                  var i = e[n];
                  ((t[n] = i),
                    a &&
                      (t.prototype[n] = function () {
                        var e = this.__chain__;
                        if (s || e) {
                          var n = t(this.__wrapped__);
                          return (
                            (n.__actions__ = Pr(this.__actions__)).push({ func: i, args: arguments, thisArg: t }),
                            (n.__chain__ = e),
                            n
                          );
                        }
                        return i.apply(t, Oe([this.value()], arguments));
                      }));
                }),
                t
              );
            }
            function ul() {}
            var hl = Hr(Re),
              cl = Hr(Ce),
              dl = Hr(De);
            function pl(t) {
              return ws(t)
                ? qe(Ds(t))
                : (function (t) {
                    return function (e) {
                      return Si(e, t);
                    };
                  })(t);
            }
            var fl = Gr(),
              ml = Gr(!0);
            function gl() {
              return [];
            }
            function yl() {
              return !1;
            }
            var vl,
              xl = Wr(function (t, e) {
                return t + e;
              }, 0),
              bl = Zr('ceil'),
              wl = Wr(function (t, e) {
                return t / e;
              }, 1),
              _l = Zr('floor'),
              Ml = Wr(function (t, e) {
                return t * e;
              }, 1),
              Sl = Zr('round'),
              Tl = Wr(function (t, e) {
                return t - e;
              }, 0);
            return (
              (Vn.after = function (t, e) {
                if ('function' != typeof e) throw new Pt(i);
                return (
                  (t = mo(t)),
                  function () {
                    if (--t < 1) return e.apply(this, arguments);
                  }
                );
              }),
              (Vn.ary = Aa),
              (Vn.assign = bo),
              (Vn.assignIn = wo),
              (Vn.assignInWith = _o),
              (Vn.assignWith = Mo),
              (Vn.at = So),
              (Vn.before = Ea),
              (Vn.bind = Ca),
              (Vn.bindAll = tl),
              (Vn.bindKey = Pa),
              (Vn.castArray = function () {
                if (!arguments.length) return [];
                var t = arguments[0];
                return Ha(t) ? t : [t];
              }),
              (Vn.chain = da),
              (Vn.chunk = function (t, e, i) {
                e = (i ? bs(t, e, i) : e === n) ? 1 : xn(mo(e), 0);
                var r = null == t ? 0 : t.length;
                if (!r || e < 1) return [];
                for (var s = 0, a = 0, o = _t(me(r / e)); s < r; ) o[a++] = rr(t, s, (s += e));
                return o;
              }),
              (Vn.compact = function (t) {
                for (var e = -1, n = null == t ? 0 : t.length, i = 0, r = []; ++e < n; ) {
                  var s = t[e];
                  s && (r[i++] = s);
                }
                return r;
              }),
              (Vn.concat = function () {
                var t = arguments.length;
                if (!t) return [];
                for (var e = _t(t - 1), n = arguments[0], i = t; i--; ) e[i - 1] = arguments[i];
                return Oe(Ha(n) ? Pr(n) : [n], vi(e, 1));
              }),
              (Vn.cond = function (t) {
                var e = null == t ? 0 : t.length,
                  n = us();
                return (
                  (t = e
                    ? Re(t, function (t) {
                        if ('function' != typeof t[1]) throw new Pt(i);
                        return [n(t[0]), t[1]];
                      })
                    : []),
                  Qi(function (n) {
                    for (var i = -1; ++i < e; ) {
                      var r = t[i];
                      if (Te(r[0], this, n)) return Te(r[1], this, n);
                    }
                  })
                );
              }),
              (Vn.conforms = function (t) {
                return (function (t) {
                  var e = zo(t);
                  return function (n) {
                    return hi(n, t, e);
                  };
                })(ui(t, 1));
              }),
              (Vn.constant = el),
              (Vn.countBy = ma),
              (Vn.create = function (t, e) {
                var n = jn(t);
                return null == e ? n : si(n, e);
              }),
              (Vn.curry = function t(e, i, r) {
                var s = Jr(e, 8, n, n, n, n, n, (i = r ? n : i));
                return ((s.placeholder = t.placeholder), s);
              }),
              (Vn.curryRight = function t(e, i, r) {
                var s = Jr(e, a, n, n, n, n, n, (i = r ? n : i));
                return ((s.placeholder = t.placeholder), s);
              }),
              (Vn.debounce = Ia),
              (Vn.defaults = To),
              (Vn.defaultsDeep = No),
              (Vn.defer = za),
              (Vn.delay = Ra),
              (Vn.difference = Us),
              (Vn.differenceBy = Vs),
              (Vn.differenceWith = js),
              (Vn.drop = function (t, e, i) {
                var r = null == t ? 0 : t.length;
                return r ? rr(t, (e = i || e === n ? 1 : mo(e)) < 0 ? 0 : e, r) : [];
              }),
              (Vn.dropRight = function (t, e, i) {
                var r = null == t ? 0 : t.length;
                return r ? rr(t, 0, (e = r - (e = i || e === n ? 1 : mo(e))) < 0 ? 0 : e) : [];
              }),
              (Vn.dropRightWhile = function (t, e) {
                return t && t.length ? fr(t, us(e, 3), !0, !0) : [];
              }),
              (Vn.dropWhile = function (t, e) {
                return t && t.length ? fr(t, us(e, 3), !0) : [];
              }),
              (Vn.fill = function (t, e, i, r) {
                var s = null == t ? 0 : t.length;
                return s
                  ? (i && 'number' != typeof i && bs(t, e, i) && ((i = 0), (r = s)),
                    (function (t, e, i, r) {
                      var s = t.length;
                      for (
                        (i = mo(i)) < 0 && (i = -i > s ? 0 : s + i),
                          (r = r === n || r > s ? s : mo(r)) < 0 && (r += s),
                          r = i > r ? 0 : go(r);
                        i < r;
                      )
                        t[i++] = e;
                      return t;
                    })(t, e, i, r))
                  : [];
              }),
              (Vn.filter = function (t, e) {
                return (Ha(t) ? Pe : yi)(t, us(e, 3));
              }),
              (Vn.flatMap = function (t, e) {
                return vi(Ma(t, e), 1);
              }),
              (Vn.flatMapDeep = function (t, e) {
                return vi(Ma(t, e), c);
              }),
              (Vn.flatMapDepth = function (t, e, i) {
                return ((i = i === n ? 1 : mo(i)), vi(Ma(t, e), i));
              }),
              (Vn.flatten = qs),
              (Vn.flattenDeep = function (t) {
                return null != t && t.length ? vi(t, c) : [];
              }),
              (Vn.flattenDepth = function (t, e) {
                return null != t && t.length ? vi(t, (e = e === n ? 1 : mo(e))) : [];
              }),
              (Vn.flip = function (t) {
                return Jr(t, 512);
              }),
              (Vn.flow = nl),
              (Vn.flowRight = il),
              (Vn.fromPairs = function (t) {
                for (var e = -1, n = null == t ? 0 : t.length, i = {}; ++e < n; ) {
                  var r = t[e];
                  i[r[0]] = r[1];
                }
                return i;
              }),
              (Vn.functions = function (t) {
                return null == t ? [] : Mi(t, zo(t));
              }),
              (Vn.functionsIn = function (t) {
                return null == t ? [] : Mi(t, Ro(t));
              }),
              (Vn.groupBy = ba),
              (Vn.initial = function (t) {
                return null != t && t.length ? rr(t, 0, -1) : [];
              }),
              (Vn.intersection = Xs),
              (Vn.intersectionBy = Ys),
              (Vn.intersectionWith = Zs),
              (Vn.invert = Co),
              (Vn.invertBy = Po),
              (Vn.invokeMap = wa),
              (Vn.iteratee = sl),
              (Vn.keyBy = _a),
              (Vn.keys = zo),
              (Vn.keysIn = Ro),
              (Vn.map = Ma),
              (Vn.mapKeys = function (t, e) {
                var n = {};
                return (
                  (e = us(e, 3)),
                  wi(t, function (t, i, r) {
                    ai(n, e(t, i, r), t);
                  }),
                  n
                );
              }),
              (Vn.mapValues = function (t, e) {
                var n = {};
                return (
                  (e = us(e, 3)),
                  wi(t, function (t, i, r) {
                    ai(n, i, e(t, i, r));
                  }),
                  n
                );
              }),
              (Vn.matches = function (t) {
                return Vi(ui(t, 1));
              }),
              (Vn.matchesProperty = function (t, e) {
                return ji(t, ui(e, 1));
              }),
              (Vn.memoize = Oa),
              (Vn.merge = Oo),
              (Vn.mergeWith = ko),
              (Vn.method = al),
              (Vn.methodOf = ol),
              (Vn.mixin = ll),
              (Vn.negate = ka),
              (Vn.nthArg = function (t) {
                return (
                  (t = mo(t)),
                  Qi(function (e) {
                    return Hi(e, t);
                  })
                );
              }),
              (Vn.omit = Lo),
              (Vn.omitBy = function (t, e) {
                return Fo(t, ka(us(e)));
              }),
              (Vn.once = function (t) {
                return Ea(2, t);
              }),
              (Vn.orderBy = function (t, e, i, r) {
                return null == t
                  ? []
                  : (Ha(e) || (e = null == e ? [] : [e]),
                    Ha((i = r ? n : i)) || (i = null == i ? [] : [i]),
                    qi(t, e, i));
              }),
              (Vn.over = hl),
              (Vn.overArgs = La),
              (Vn.overEvery = cl),
              (Vn.overSome = dl),
              (Vn.partial = Da),
              (Vn.partialRight = Fa),
              (Vn.partition = Sa),
              (Vn.pick = Do),
              (Vn.pickBy = Fo),
              (Vn.property = pl),
              (Vn.propertyOf = function (t) {
                return function (e) {
                  return null == t ? n : Si(t, e);
                };
              }),
              (Vn.pull = Qs),
              (Vn.pullAll = Js),
              (Vn.pullAllBy = function (t, e, n) {
                return t && t.length && e && e.length ? Xi(t, e, us(n, 2)) : t;
              }),
              (Vn.pullAllWith = function (t, e, i) {
                return t && t.length && e && e.length ? Xi(t, e, n, i) : t;
              }),
              (Vn.pullAt = Ks),
              (Vn.range = fl),
              (Vn.rangeRight = ml),
              (Vn.rearg = Ba),
              (Vn.reject = function (t, e) {
                return (Ha(t) ? Pe : yi)(t, ka(us(e, 3)));
              }),
              (Vn.remove = function (t, e) {
                var n = [];
                if (!t || !t.length) return n;
                var i = -1,
                  r = [],
                  s = t.length;
                for (e = us(e, 3); ++i < s; ) {
                  var a = t[i];
                  e(a, i, t) && (n.push(a), r.push(i));
                }
                return (Yi(t, r), n);
              }),
              (Vn.rest = function (t, e) {
                if ('function' != typeof t) throw new Pt(i);
                return Qi(t, (e = e === n ? e : mo(e)));
              }),
              (Vn.reverse = ta),
              (Vn.sampleSize = function (t, e, i) {
                return ((e = (i ? bs(t, e, i) : e === n) ? 1 : mo(e)), (Ha(t) ? Kn : Ki)(t, e));
              }),
              (Vn.set = function (t, e, n) {
                return null == t ? t : tr(t, e, n);
              }),
              (Vn.setWith = function (t, e, i, r) {
                return ((r = 'function' == typeof r ? r : n), null == t ? t : tr(t, e, i, r));
              }),
              (Vn.shuffle = function (t) {
                return (Ha(t) ? ti : ir)(t);
              }),
              (Vn.slice = function (t, e, i) {
                var r = null == t ? 0 : t.length;
                return r
                  ? (i && 'number' != typeof i && bs(t, e, i)
                      ? ((e = 0), (i = r))
                      : ((e = null == e ? 0 : mo(e)), (i = i === n ? r : mo(i))),
                    rr(t, e, i))
                  : [];
              }),
              (Vn.sortBy = Ta),
              (Vn.sortedUniq = function (t) {
                return t && t.length ? lr(t) : [];
              }),
              (Vn.sortedUniqBy = function (t, e) {
                return t && t.length ? lr(t, us(e, 2)) : [];
              }),
              (Vn.split = function (t, e, i) {
                return (
                  i && 'number' != typeof i && bs(t, e, i) && (e = i = n),
                  (i = i === n ? f : i >>> 0)
                    ? (t = xo(t)) && ('string' == typeof e || (null != e && !so(e))) && !(e = hr(e)) && an(t)
                      ? _r(pn(t), 0, i)
                      : t.split(e, i)
                    : []
                );
              }),
              (Vn.spread = function (t, e) {
                if ('function' != typeof t) throw new Pt(i);
                return (
                  (e = null == e ? 0 : xn(mo(e), 0)),
                  Qi(function (n) {
                    var i = n[e],
                      r = _r(n, 0, e);
                    return (i && Oe(r, i), Te(t, this, r));
                  })
                );
              }),
              (Vn.tail = function (t) {
                var e = null == t ? 0 : t.length;
                return e ? rr(t, 1, e) : [];
              }),
              (Vn.take = function (t, e, i) {
                return t && t.length ? rr(t, 0, (e = i || e === n ? 1 : mo(e)) < 0 ? 0 : e) : [];
              }),
              (Vn.takeRight = function (t, e, i) {
                var r = null == t ? 0 : t.length;
                return r ? rr(t, (e = r - (e = i || e === n ? 1 : mo(e))) < 0 ? 0 : e, r) : [];
              }),
              (Vn.takeRightWhile = function (t, e) {
                return t && t.length ? fr(t, us(e, 3), !1, !0) : [];
              }),
              (Vn.takeWhile = function (t, e) {
                return t && t.length ? fr(t, us(e, 3)) : [];
              }),
              (Vn.tap = function (t, e) {
                return (e(t), t);
              }),
              (Vn.throttle = function (t, e, n) {
                var r = !0,
                  s = !0;
                if ('function' != typeof t) throw new Pt(i);
                return (
                  to(n) && ((r = 'leading' in n ? !!n.leading : r), (s = 'trailing' in n ? !!n.trailing : s)),
                  Ia(t, e, { leading: r, maxWait: e, trailing: s })
                );
              }),
              (Vn.thru = pa),
              (Vn.toArray = po),
              (Vn.toPairs = Bo),
              (Vn.toPairsIn = Uo),
              (Vn.toPath = function (t) {
                return Ha(t) ? Re(t, Ds) : lo(t) ? [t] : Pr(Ls(xo(t)));
              }),
              (Vn.toPlainObject = vo),
              (Vn.transform = function (t, e, n) {
                var i = Ha(t),
                  r = i || Ya(t) || uo(t);
                if (((e = us(e, 4)), null == n)) {
                  var s = t && t.constructor;
                  n = r ? (i ? new s() : []) : to(t) && Qa(s) ? jn(Xt(t)) : {};
                }
                return (
                  (r ? Ae : wi)(t, function (t, i, r) {
                    return e(n, t, i, r);
                  }),
                  n
                );
              }),
              (Vn.unary = function (t) {
                return Aa(t, 1);
              }),
              (Vn.union = ea),
              (Vn.unionBy = na),
              (Vn.unionWith = ia),
              (Vn.uniq = function (t) {
                return t && t.length ? cr(t) : [];
              }),
              (Vn.uniqBy = function (t, e) {
                return t && t.length ? cr(t, us(e, 2)) : [];
              }),
              (Vn.uniqWith = function (t, e) {
                return ((e = 'function' == typeof e ? e : n), t && t.length ? cr(t, n, e) : []);
              }),
              (Vn.unset = function (t, e) {
                return null == t || dr(t, e);
              }),
              (Vn.unzip = ra),
              (Vn.unzipWith = sa),
              (Vn.update = function (t, e, n) {
                return null == t ? t : pr(t, e, xr(n));
              }),
              (Vn.updateWith = function (t, e, i, r) {
                return ((r = 'function' == typeof r ? r : n), null == t ? t : pr(t, e, xr(i), r));
              }),
              (Vn.values = Vo),
              (Vn.valuesIn = function (t) {
                return null == t ? [] : Je(t, Ro(t));
              }),
              (Vn.without = aa),
              (Vn.words = Jo),
              (Vn.wrap = function (t, e) {
                return Da(xr(e), t);
              }),
              (Vn.xor = oa),
              (Vn.xorBy = la),
              (Vn.xorWith = ua),
              (Vn.zip = ha),
              (Vn.zipObject = function (t, e) {
                return yr(t || [], e || [], ni);
              }),
              (Vn.zipObjectDeep = function (t, e) {
                return yr(t || [], e || [], tr);
              }),
              (Vn.zipWith = ca),
              (Vn.entries = Bo),
              (Vn.entriesIn = Uo),
              (Vn.extend = wo),
              (Vn.extendWith = _o),
              ll(Vn, Vn),
              (Vn.add = xl),
              (Vn.attempt = Ko),
              (Vn.camelCase = jo),
              (Vn.capitalize = Wo),
              (Vn.ceil = bl),
              (Vn.clamp = function (t, e, i) {
                return (
                  i === n && ((i = e), (e = n)),
                  i !== n && (i = (i = yo(i)) == i ? i : 0),
                  e !== n && (e = (e = yo(e)) == e ? e : 0),
                  li(yo(t), e, i)
                );
              }),
              (Vn.clone = function (t) {
                return ui(t, 4);
              }),
              (Vn.cloneDeep = function (t) {
                return ui(t, 5);
              }),
              (Vn.cloneDeepWith = function (t, e) {
                return ui(t, 5, (e = 'function' == typeof e ? e : n));
              }),
              (Vn.cloneWith = function (t, e) {
                return ui(t, 4, (e = 'function' == typeof e ? e : n));
              }),
              (Vn.conformsTo = function (t, e) {
                return null == e || hi(t, e, zo(e));
              }),
              (Vn.deburr = Ho),
              (Vn.defaultTo = function (t, e) {
                return null == t || t != t ? e : t;
              }),
              (Vn.divide = wl),
              (Vn.endsWith = function (t, e, i) {
                ((t = xo(t)), (e = hr(e)));
                var r = t.length,
                  s = (i = i === n ? r : li(mo(i), 0, r));
                return (i -= e.length) >= 0 && t.slice(i, s) == e;
              }),
              (Vn.eq = Ua),
              (Vn.escape = function (t) {
                return (t = xo(t)) && Z.test(t) ? t.replace(X, rn) : t;
              }),
              (Vn.escapeRegExp = function (t) {
                return (t = xo(t)) && it.test(t) ? t.replace(nt, '\\$&') : t;
              }),
              (Vn.every = function (t, e, i) {
                var r = Ha(t) ? Ce : mi;
                return (i && bs(t, e, i) && (e = n), r(t, us(e, 3)));
              }),
              (Vn.find = ga),
              (Vn.findIndex = Ws),
              (Vn.findKey = function (t, e) {
                return Be(t, us(e, 3), wi);
              }),
              (Vn.findLast = ya),
              (Vn.findLastIndex = Hs),
              (Vn.findLastKey = function (t, e) {
                return Be(t, us(e, 3), _i);
              }),
              (Vn.floor = _l),
              (Vn.forEach = va),
              (Vn.forEachRight = xa),
              (Vn.forIn = function (t, e) {
                return null == t ? t : xi(t, us(e, 3), Ro);
              }),
              (Vn.forInRight = function (t, e) {
                return null == t ? t : bi(t, us(e, 3), Ro);
              }),
              (Vn.forOwn = function (t, e) {
                return t && wi(t, us(e, 3));
              }),
              (Vn.forOwnRight = function (t, e) {
                return t && _i(t, us(e, 3));
              }),
              (Vn.get = Ao),
              (Vn.gt = Va),
              (Vn.gte = ja),
              (Vn.has = function (t, e) {
                return null != t && gs(t, e, Ei);
              }),
              (Vn.hasIn = Eo),
              (Vn.head = Gs),
              (Vn.identity = rl),
              (Vn.includes = function (t, e, n, i) {
                ((t = Ga(t) ? t : Vo(t)), (n = n && !i ? mo(n) : 0));
                var r = t.length;
                return (n < 0 && (n = xn(r + n, 0)), oo(t) ? n <= r && t.indexOf(e, n) > -1 : !!r && Ve(t, e, n) > -1);
              }),
              (Vn.indexOf = function (t, e, n) {
                var i = null == t ? 0 : t.length;
                if (!i) return -1;
                var r = null == n ? 0 : mo(n);
                return (r < 0 && (r = xn(i + r, 0)), Ve(t, e, r));
              }),
              (Vn.inRange = function (t, e, i) {
                return (
                  (e = fo(e)),
                  i === n ? ((i = e), (e = 0)) : (i = fo(i)),
                  (function (t, e, n) {
                    return t >= bn(e, n) && t < xn(e, n);
                  })((t = yo(t)), e, i)
                );
              }),
              (Vn.invoke = Io),
              (Vn.isArguments = Wa),
              (Vn.isArray = Ha),
              (Vn.isArrayBuffer = qa),
              (Vn.isArrayLike = Ga),
              (Vn.isArrayLikeObject = Xa),
              (Vn.isBoolean = function (t) {
                return !0 === t || !1 === t || (eo(t) && Ni(t) == v);
              }),
              (Vn.isBuffer = Ya),
              (Vn.isDate = Za),
              (Vn.isElement = function (t) {
                return eo(t) && 1 === t.nodeType && !ro(t);
              }),
              (Vn.isEmpty = function (t) {
                if (null == t) return !0;
                if (
                  Ga(t) &&
                  (Ha(t) || 'string' == typeof t || 'function' == typeof t.splice || Ya(t) || uo(t) || Wa(t))
                )
                  return !t.length;
                var e = ms(t);
                if (e == M || e == E) return !t.size;
                if (Ss(t)) return !Di(t).length;
                for (var n in t) if (Lt.call(t, n)) return !1;
                return !0;
              }),
              (Vn.isEqual = function (t, e) {
                return Ri(t, e);
              }),
              (Vn.isEqualWith = function (t, e, i) {
                var r = (i = 'function' == typeof i ? i : n) ? i(t, e) : n;
                return r === n ? Ri(t, e, n, i) : !!r;
              }),
              (Vn.isError = $a),
              (Vn.isFinite = function (t) {
                return 'number' == typeof t && Ge(t);
              }),
              (Vn.isFunction = Qa),
              (Vn.isInteger = Ja),
              (Vn.isLength = Ka),
              (Vn.isMap = no),
              (Vn.isMatch = function (t, e) {
                return t === e || Oi(t, e, cs(e));
              }),
              (Vn.isMatchWith = function (t, e, i) {
                return ((i = 'function' == typeof i ? i : n), Oi(t, e, cs(e), i));
              }),
              (Vn.isNaN = function (t) {
                return io(t) && t != +t;
              }),
              (Vn.isNative = function (t) {
                if (Ms(t)) throw new St('Unsupported core-js use. Try https://npms.io/search?q=ponyfill.');
                return ki(t);
              }),
              (Vn.isNil = function (t) {
                return null == t;
              }),
              (Vn.isNull = function (t) {
                return null === t;
              }),
              (Vn.isNumber = io),
              (Vn.isObject = to),
              (Vn.isObjectLike = eo),
              (Vn.isPlainObject = ro),
              (Vn.isRegExp = so),
              (Vn.isSafeInteger = function (t) {
                return Ja(t) && t >= -9007199254740991 && t <= d;
              }),
              (Vn.isSet = ao),
              (Vn.isString = oo),
              (Vn.isSymbol = lo),
              (Vn.isTypedArray = uo),
              (Vn.isUndefined = function (t) {
                return t === n;
              }),
              (Vn.isWeakMap = function (t) {
                return eo(t) && ms(t) == I;
              }),
              (Vn.isWeakSet = function (t) {
                return eo(t) && '[object WeakSet]' == Ni(t);
              }),
              (Vn.join = function (t, e) {
                return null == t ? '' : yn.call(t, e);
              }),
              (Vn.kebabCase = qo),
              (Vn.last = $s),
              (Vn.lastIndexOf = function (t, e, i) {
                var r = null == t ? 0 : t.length;
                if (!r) return -1;
                var s = r;
                return (
                  i !== n && (s = (s = mo(i)) < 0 ? xn(r + s, 0) : bn(s, r - 1)),
                  e == e
                    ? (function (t, e, n) {
                        for (var i = n + 1; i--; ) if (t[i] === e) return i;
                        return i;
                      })(t, e, s)
                    : Ue(t, We, s, !0)
                );
              }),
              (Vn.lowerCase = Go),
              (Vn.lowerFirst = Xo),
              (Vn.lt = ho),
              (Vn.lte = co),
              (Vn.max = function (t) {
                return t && t.length ? gi(t, rl, Ai) : n;
              }),
              (Vn.maxBy = function (t, e) {
                return t && t.length ? gi(t, us(e, 2), Ai) : n;
              }),
              (Vn.mean = function (t) {
                return He(t, rl);
              }),
              (Vn.meanBy = function (t, e) {
                return He(t, us(e, 2));
              }),
              (Vn.min = function (t) {
                return t && t.length ? gi(t, rl, Bi) : n;
              }),
              (Vn.minBy = function (t, e) {
                return t && t.length ? gi(t, us(e, 2), Bi) : n;
              }),
              (Vn.stubArray = gl),
              (Vn.stubFalse = yl),
              (Vn.stubObject = function () {
                return {};
              }),
              (Vn.stubString = function () {
                return '';
              }),
              (Vn.stubTrue = function () {
                return !0;
              }),
              (Vn.multiply = Ml),
              (Vn.nth = function (t, e) {
                return t && t.length ? Hi(t, mo(e)) : n;
              }),
              (Vn.noConflict = function () {
                return (pe._ === this && (pe._ = Vt), this);
              }),
              (Vn.noop = ul),
              (Vn.now = Na),
              (Vn.pad = function (t, e, n) {
                t = xo(t);
                var i = (e = mo(e)) ? dn(t) : 0;
                if (!e || i >= e) return t;
                var r = (e - i) / 2;
                return qr(ye(r), n) + t + qr(me(r), n);
              }),
              (Vn.padEnd = function (t, e, n) {
                t = xo(t);
                var i = (e = mo(e)) ? dn(t) : 0;
                return e && i < e ? t + qr(e - i, n) : t;
              }),
              (Vn.padStart = function (t, e, n) {
                t = xo(t);
                var i = (e = mo(e)) ? dn(t) : 0;
                return e && i < e ? qr(e - i, n) + t : t;
              }),
              (Vn.parseInt = function (t, e, n) {
                return (n || null == e ? (e = 0) : e && (e = +e), _n(xo(t).replace(rt, ''), e || 0));
              }),
              (Vn.random = function (t, e, i) {
                if (
                  (i && 'boolean' != typeof i && bs(t, e, i) && (e = i = n),
                  i === n && ('boolean' == typeof e ? ((i = e), (e = n)) : 'boolean' == typeof t && ((i = t), (t = n))),
                  t === n && e === n ? ((t = 0), (e = 1)) : ((t = fo(t)), e === n ? ((e = t), (t = 0)) : (e = fo(e))),
                  t > e)
                ) {
                  var r = t;
                  ((t = e), (e = r));
                }
                if (i || t % 1 || e % 1) {
                  var s = Mn();
                  return bn(t + s * (e - t + ue('1e-' + ((s + '').length - 1))), e);
                }
                return Zi(t, e);
              }),
              (Vn.reduce = function (t, e, n) {
                var i = Ha(t) ? ke : Xe,
                  r = arguments.length < 3;
                return i(t, us(e, 4), n, r, pi);
              }),
              (Vn.reduceRight = function (t, e, n) {
                var i = Ha(t) ? Le : Xe,
                  r = arguments.length < 3;
                return i(t, us(e, 4), n, r, fi);
              }),
              (Vn.repeat = function (t, e, i) {
                return ((e = (i ? bs(t, e, i) : e === n) ? 1 : mo(e)), $i(xo(t), e));
              }),
              (Vn.replace = function () {
                var t = arguments,
                  e = xo(t[0]);
                return t.length < 3 ? e : e.replace(t[1], t[2]);
              }),
              (Vn.result = function (t, e, i) {
                var r = -1,
                  s = (e = br(e, t)).length;
                for (s || ((s = 1), (t = n)); ++r < s; ) {
                  var a = null == t ? n : t[Ds(e[r])];
                  (a === n && ((r = s), (a = i)), (t = Qa(a) ? a.call(t) : a));
                }
                return t;
              }),
              (Vn.round = Sl),
              (Vn.runInContext = t),
              (Vn.sample = function (t) {
                return (Ha(t) ? Jn : Ji)(t);
              }),
              (Vn.size = function (t) {
                if (null == t) return 0;
                if (Ga(t)) return oo(t) ? dn(t) : t.length;
                var e = ms(t);
                return e == M || e == E ? t.size : Di(t).length;
              }),
              (Vn.snakeCase = Yo),
              (Vn.some = function (t, e, i) {
                var r = Ha(t) ? De : sr;
                return (i && bs(t, e, i) && (e = n), r(t, us(e, 3)));
              }),
              (Vn.sortedIndex = function (t, e) {
                return ar(t, e);
              }),
              (Vn.sortedIndexBy = function (t, e, n) {
                return or(t, e, us(n, 2));
              }),
              (Vn.sortedIndexOf = function (t, e) {
                var n = null == t ? 0 : t.length;
                if (n) {
                  var i = ar(t, e);
                  if (i < n && Ua(t[i], e)) return i;
                }
                return -1;
              }),
              (Vn.sortedLastIndex = function (t, e) {
                return ar(t, e, !0);
              }),
              (Vn.sortedLastIndexBy = function (t, e, n) {
                return or(t, e, us(n, 2), !0);
              }),
              (Vn.sortedLastIndexOf = function (t, e) {
                if (null != t && t.length) {
                  var n = ar(t, e, !0) - 1;
                  if (Ua(t[n], e)) return n;
                }
                return -1;
              }),
              (Vn.startCase = Zo),
              (Vn.startsWith = function (t, e, n) {
                return (
                  (t = xo(t)),
                  (n = null == n ? 0 : li(mo(n), 0, t.length)),
                  (e = hr(e)),
                  t.slice(n, n + e.length) == e
                );
              }),
              (Vn.subtract = Tl),
              (Vn.sum = function (t) {
                return t && t.length ? Ye(t, rl) : 0;
              }),
              (Vn.sumBy = function (t, e) {
                return t && t.length ? Ye(t, us(e, 2)) : 0;
              }),
              (Vn.template = function (t, e, i) {
                var r = Vn.templateSettings;
                (i && bs(t, e, i) && (e = n), (t = xo(t)), (e = _o({}, e, r, Kr)));
                var s,
                  a,
                  o = _o({}, e.imports, r.imports, Kr),
                  l = zo(o),
                  u = Je(o, l),
                  h = 0,
                  c = e.interpolate || bt,
                  d = "__p += '",
                  p = Et(
                    (e.escape || bt).source +
                      '|' +
                      c.source +
                      '|' +
                      (c === J ? dt : bt).source +
                      '|' +
                      (e.evaluate || bt).source +
                      '|$',
                    'g'
                  ),
                  f =
                    '//# sourceURL=' +
                    (Lt.call(e, 'sourceURL')
                      ? (e.sourceURL + '').replace(/\s/g, ' ')
                      : 'lodash.templateSources[' + ++se + ']') +
                    '\n';
                (t.replace(p, function (e, n, i, r, o, l) {
                  return (
                    i || (i = r),
                    (d += t.slice(h, l).replace(wt, sn)),
                    n && ((s = !0), (d += "' +\n__e(" + n + ") +\n'")),
                    o && ((a = !0), (d += "';\n" + o + ";\n__p += '")),
                    i && (d += "' +\n((__t = (" + i + ")) == null ? '' : __t) +\n'"),
                    (h = l + e.length),
                    e
                  );
                }),
                  (d += "';\n"));
                var m = Lt.call(e, 'variable') && e.variable;
                if (m) {
                  if (ht.test(m)) throw new St('Invalid `variable` option passed into `_.template`');
                } else d = 'with (obj) {\n' + d + '\n}\n';
                ((d = (a ? d.replace(W, '') : d).replace(H, '$1').replace(q, '$1;')),
                  (d =
                    'function(' +
                    (m || 'obj') +
                    ') {\n' +
                    (m ? '' : 'obj || (obj = {});\n') +
                    "var __t, __p = ''" +
                    (s ? ', __e = _.escape' : '') +
                    (a
                      ? ", __j = Array.prototype.join;\nfunction print() { __p += __j.call(arguments, '') }\n"
                      : ';\n') +
                    d +
                    'return __p\n}'));
                var g = Ko(function () {
                  return Tt(l, f + 'return ' + d).apply(n, u);
                });
                if (((g.source = d), $a(g))) throw g;
                return g;
              }),
              (Vn.times = function (t, e) {
                if ((t = mo(t)) < 1 || t > d) return [];
                var n = f,
                  i = bn(t, f);
                ((e = us(e)), (t -= f));
                for (var r = Ze(i, e); ++n < t; ) e(n);
                return r;
              }),
              (Vn.toFinite = fo),
              (Vn.toInteger = mo),
              (Vn.toLength = go),
              (Vn.toLower = function (t) {
                return xo(t).toLowerCase();
              }),
              (Vn.toNumber = yo),
              (Vn.toSafeInteger = function (t) {
                return t ? li(mo(t), -9007199254740991, d) : 0 === t ? t : 0;
              }),
              (Vn.toString = xo),
              (Vn.toUpper = function (t) {
                return xo(t).toUpperCase();
              }),
              (Vn.trim = function (t, e, i) {
                if ((t = xo(t)) && (i || e === n)) return $e(t);
                if (!t || !(e = hr(e))) return t;
                var r = pn(t),
                  s = pn(e);
                return _r(r, tn(r, s), en(r, s) + 1).join('');
              }),
              (Vn.trimEnd = function (t, e, i) {
                if ((t = xo(t)) && (i || e === n)) return t.slice(0, fn(t) + 1);
                if (!t || !(e = hr(e))) return t;
                var r = pn(t);
                return _r(r, 0, en(r, pn(e)) + 1).join('');
              }),
              (Vn.trimStart = function (t, e, i) {
                if ((t = xo(t)) && (i || e === n)) return t.replace(rt, '');
                if (!t || !(e = hr(e))) return t;
                var r = pn(t);
                return _r(r, tn(r, pn(e))).join('');
              }),
              (Vn.truncate = function (t, e) {
                var i = 30,
                  r = '...';
                if (to(e)) {
                  var s = 'separator' in e ? e.separator : s;
                  ((i = 'length' in e ? mo(e.length) : i), (r = 'omission' in e ? hr(e.omission) : r));
                }
                var a = (t = xo(t)).length;
                if (an(t)) {
                  var o = pn(t);
                  a = o.length;
                }
                if (i >= a) return t;
                var l = i - dn(r);
                if (l < 1) return r;
                var u = o ? _r(o, 0, l).join('') : t.slice(0, l);
                if (s === n) return u + r;
                if ((o && (l += u.length - l), so(s))) {
                  if (t.slice(l).search(s)) {
                    var h,
                      c = u;
                    for (s.global || (s = Et(s.source, xo(pt.exec(s)) + 'g')), s.lastIndex = 0; (h = s.exec(c)); )
                      var d = h.index;
                    u = u.slice(0, d === n ? l : d);
                  }
                } else if (t.indexOf(hr(s), l) != l) {
                  var p = u.lastIndexOf(s);
                  p > -1 && (u = u.slice(0, p));
                }
                return u + r;
              }),
              (Vn.unescape = function (t) {
                return (t = xo(t)) && Y.test(t) ? t.replace(G, mn) : t;
              }),
              (Vn.uniqueId = function (t) {
                var e = ++Dt;
                return xo(t) + e;
              }),
              (Vn.upperCase = $o),
              (Vn.upperFirst = Qo),
              (Vn.each = va),
              (Vn.eachRight = xa),
              (Vn.first = Gs),
              ll(
                Vn,
                ((vl = {}),
                wi(Vn, function (t, e) {
                  Lt.call(Vn.prototype, e) || (vl[e] = t);
                }),
                vl),
                { chain: !1 }
              ),
              (Vn.VERSION = '4.17.21'),
              Ae(['bind', 'bindKey', 'curry', 'curryRight', 'partial', 'partialRight'], function (t) {
                Vn[t].placeholder = Vn;
              }),
              Ae(['drop', 'take'], function (t, e) {
                ((qn.prototype[t] = function (i) {
                  i = i === n ? 1 : xn(mo(i), 0);
                  var r = this.__filtered__ && !e ? new qn(this) : this.clone();
                  return (
                    r.__filtered__
                      ? (r.__takeCount__ = bn(i, r.__takeCount__))
                      : r.__views__.push({ size: bn(i, f), type: t + (r.__dir__ < 0 ? 'Right' : '') }),
                    r
                  );
                }),
                  (qn.prototype[t + 'Right'] = function (e) {
                    return this.reverse()[t](e).reverse();
                  }));
              }),
              Ae(['filter', 'map', 'takeWhile'], function (t, e) {
                var n = e + 1,
                  i = 1 == n || 3 == n;
                qn.prototype[t] = function (t) {
                  var e = this.clone();
                  return (
                    e.__iteratees__.push({ iteratee: us(t, 3), type: n }),
                    (e.__filtered__ = e.__filtered__ || i),
                    e
                  );
                };
              }),
              Ae(['head', 'last'], function (t, e) {
                var n = 'take' + (e ? 'Right' : '');
                qn.prototype[t] = function () {
                  return this[n](1).value()[0];
                };
              }),
              Ae(['initial', 'tail'], function (t, e) {
                var n = 'drop' + (e ? '' : 'Right');
                qn.prototype[t] = function () {
                  return this.__filtered__ ? new qn(this) : this[n](1);
                };
              }),
              (qn.prototype.compact = function () {
                return this.filter(rl);
              }),
              (qn.prototype.find = function (t) {
                return this.filter(t).head();
              }),
              (qn.prototype.findLast = function (t) {
                return this.reverse().find(t);
              }),
              (qn.prototype.invokeMap = Qi(function (t, e) {
                return 'function' == typeof t
                  ? new qn(this)
                  : this.map(function (n) {
                      return Ii(n, t, e);
                    });
              })),
              (qn.prototype.reject = function (t) {
                return this.filter(ka(us(t)));
              }),
              (qn.prototype.slice = function (t, e) {
                t = mo(t);
                var i = this;
                return i.__filtered__ && (t > 0 || e < 0)
                  ? new qn(i)
                  : (t < 0 ? (i = i.takeRight(-t)) : t && (i = i.drop(t)),
                    e !== n && (i = (e = mo(e)) < 0 ? i.dropRight(-e) : i.take(e - t)),
                    i);
              }),
              (qn.prototype.takeRightWhile = function (t) {
                return this.reverse().takeWhile(t).reverse();
              }),
              (qn.prototype.toArray = function () {
                return this.take(f);
              }),
              wi(qn.prototype, function (t, e) {
                var i = /^(?:filter|find|map|reject)|While$/.test(e),
                  r = /^(?:head|last)$/.test(e),
                  s = Vn[r ? 'take' + ('last' == e ? 'Right' : '') : e],
                  a = r || /^find/.test(e);
                s &&
                  (Vn.prototype[e] = function () {
                    var e = this.__wrapped__,
                      o = r ? [1] : arguments,
                      l = e instanceof qn,
                      u = o[0],
                      h = l || Ha(e),
                      c = function (t) {
                        var e = s.apply(Vn, Oe([t], o));
                        return r && d ? e[0] : e;
                      };
                    h && i && 'function' == typeof u && 1 != u.length && (l = h = !1);
                    var d = this.__chain__,
                      p = !!this.__actions__.length,
                      f = a && !d,
                      m = l && !p;
                    if (!a && h) {
                      e = m ? e : new qn(this);
                      var g = t.apply(e, o);
                      return (g.__actions__.push({ func: pa, args: [c], thisArg: n }), new Hn(g, d));
                    }
                    return f && m ? t.apply(this, o) : ((g = this.thru(c)), f ? (r ? g.value()[0] : g.value()) : g);
                  });
              }),
              Ae(['pop', 'push', 'shift', 'sort', 'splice', 'unshift'], function (t) {
                var e = It[t],
                  n = /^(?:push|sort|unshift)$/.test(t) ? 'tap' : 'thru',
                  i = /^(?:pop|shift)$/.test(t);
                Vn.prototype[t] = function () {
                  var t = arguments;
                  if (i && !this.__chain__) {
                    var r = this.value();
                    return e.apply(Ha(r) ? r : [], t);
                  }
                  return this[n](function (n) {
                    return e.apply(Ha(n) ? n : [], t);
                  });
                };
              }),
              wi(qn.prototype, function (t, e) {
                var n = Vn[e];
                if (n) {
                  var i = n.name + '';
                  (Lt.call(zn, i) || (zn[i] = []), zn[i].push({ name: e, func: n }));
                }
              }),
              (zn[Vr(n, 2).name] = [{ name: 'wrapper', func: n }]),
              (qn.prototype.clone = function () {
                var t = new qn(this.__wrapped__);
                return (
                  (t.__actions__ = Pr(this.__actions__)),
                  (t.__dir__ = this.__dir__),
                  (t.__filtered__ = this.__filtered__),
                  (t.__iteratees__ = Pr(this.__iteratees__)),
                  (t.__takeCount__ = this.__takeCount__),
                  (t.__views__ = Pr(this.__views__)),
                  t
                );
              }),
              (qn.prototype.reverse = function () {
                if (this.__filtered__) {
                  var t = new qn(this);
                  ((t.__dir__ = -1), (t.__filtered__ = !0));
                } else (t = this.clone()).__dir__ *= -1;
                return t;
              }),
              (qn.prototype.value = function () {
                var t = this.__wrapped__.value(),
                  e = this.__dir__,
                  n = Ha(t),
                  i = e < 0,
                  r = n ? t.length : 0,
                  s = (function (t, e, n) {
                    for (var i = -1, r = n.length; ++i < r; ) {
                      var s = n[i],
                        a = s.size;
                      switch (s.type) {
                        case 'drop':
                          t += a;
                          break;
                        case 'dropRight':
                          e -= a;
                          break;
                        case 'take':
                          e = bn(e, t + a);
                          break;
                        case 'takeRight':
                          t = xn(t, e - a);
                      }
                    }
                    return { start: t, end: e };
                  })(0, r, this.__views__),
                  a = s.start,
                  o = s.end,
                  l = o - a,
                  u = i ? o : a - 1,
                  h = this.__iteratees__,
                  c = h.length,
                  d = 0,
                  p = bn(l, this.__takeCount__);
                if (!n || (!i && r == l && p == l)) return mr(t, this.__actions__);
                var f = [];
                t: for (; l-- && d < p; ) {
                  for (var m = -1, g = t[(u += e)]; ++m < c; ) {
                    var y = h[m],
                      v = y.iteratee,
                      x = y.type,
                      b = v(g);
                    if (2 == x) g = b;
                    else if (!b) {
                      if (1 == x) continue t;
                      break t;
                    }
                  }
                  f[d++] = g;
                }
                return f;
              }),
              (Vn.prototype.at = fa),
              (Vn.prototype.chain = function () {
                return da(this);
              }),
              (Vn.prototype.commit = function () {
                return new Hn(this.value(), this.__chain__);
              }),
              (Vn.prototype.next = function () {
                this.__values__ === n && (this.__values__ = po(this.value()));
                var t = this.__index__ >= this.__values__.length;
                return { done: t, value: t ? n : this.__values__[this.__index__++] };
              }),
              (Vn.prototype.plant = function (t) {
                for (var e, i = this; i instanceof Wn; ) {
                  var r = Bs(i);
                  ((r.__index__ = 0), (r.__values__ = n), e ? (s.__wrapped__ = r) : (e = r));
                  var s = r;
                  i = i.__wrapped__;
                }
                return ((s.__wrapped__ = t), e);
              }),
              (Vn.prototype.reverse = function () {
                var t = this.__wrapped__;
                if (t instanceof qn) {
                  var e = t;
                  return (
                    this.__actions__.length && (e = new qn(this)),
                    (e = e.reverse()).__actions__.push({ func: pa, args: [ta], thisArg: n }),
                    new Hn(e, this.__chain__)
                  );
                }
                return this.thru(ta);
              }),
              (Vn.prototype.toJSON =
                Vn.prototype.valueOf =
                Vn.prototype.value =
                  function () {
                    return mr(this.__wrapped__, this.__actions__);
                  }),
              (Vn.prototype.first = Vn.prototype.head),
              te &&
                (Vn.prototype[te] = function () {
                  return this;
                }),
              Vn
            );
          })();
        me ? (((me.exports = gn)._ = gn), (fe._ = gn)) : (pe._ = gn);
      }).call(xp);
    })(vp, vp.exports)),
  vp.exports);
const wp = [n.AlignmentCurve, n.GraphicsContainer];
var _p;
(!(function (t) {
  ((t.Inactive = 'inactive'), (t.Picking = 'picking'), (t.Navigating = 'navigating'));
})(_p || (_p = {})),
  n.None,
  n.BRep,
  n.TriangleMesh,
  n.TriangleMesh8,
  n.SweptDiskSolid,
  n.GraphicsContainer,
  n.BRepWithUV,
  n.BRepWithNormals,
  n.AlignmentCurve,
  n.GridLineContainer,
  n.TexturedTriangleMesh,
  n.TexturedTriangleMesh8,
  n.CoordinateGeometryPoint,
  n.BillboardText,
  n.Billboard,
  n.TexturedBillboard,
  n.Bolt);
class Mp extends lp {
  _api;
  _subscribedToCursor3D = !1;
  _subscribedItselfToCursor3D = !1;
  _originalSubscriberSnapTypes = [];
  _pointerMoveObservable;
  _pointerMoveHandle;
  _tapObservable;
  _tapHandle;
  static _alignmentEntityIdCache = new Map();
  static _nonSelectableEntityIdsCache = new Map();
  #t = void 0;
  _forwardOnAlignment = new m();
  #e = 1;
  _clipBoxPlanes = [];
  static get Name() {
    return 'alignmentNavigation';
  }
  _model;
  _entityId;
  _alignmentName = '';
  _enabled = !1;
  _navigationHandle;
  keys;
  _keyHandle;
  _keyObservable;
  _mouseScrollObservable;
  _moveHandle;
  _moveObservable;
  _dir = new m();
  acceleration = 5e-6;
  _acceleration = this.acceleration;
  _maxSpeed = 0;
  _minSpeed = 0.002;
  _speed = this._minSpeed;
  _tools;
  get name() {
    return Mp.Name;
  }
  _intersection = null;
  intersectionChangedCallback = null;
  onMove = () => {
    if (
      this._api.cursor.intersection?.point &&
      ((this._intersection = this._api.cursor.intersection),
      (async () => {
        if (this._api.cursor.intersection?.model && this._api.cursor.intersection.model instanceof jt) {
          const t = await this.getAlignmentEntityId(
              this._api.cursor.intersection?.model,
              this._api.cursor.intersection?.id || 0
            ),
            e =
              (await this.getAlignmentName(this._api.cursor.intersection?.model, t)) ||
              this._api.cursor.intersection.model.modelId,
            n = (t, n) => (1 === n ? e : '');
          this._api.cursor.tooltipFormatter = n;
        }
      })().catch((t) => {}),
      this.intersectionChangedCallback)
    )
      try {
        this.intersectionChangedCallback(this._intersection);
      } catch (t) {
        console.debug('Error in intersectionChangedCallback:', t);
      }
  };
  constructor(t) {
    var e, n, i, r, s, a;
    (super(t),
      (this._api = t),
      this.createClipBoxPlanes(),
      (this._tools = {
        orbit: new Yt(this._api),
        fly: new Zt(this._api.inputHandler, this._api.camera),
        pan: new $t(this._api),
        zoom: new Xt(this._api),
      }),
      this._setPickingModeNavigationToolsEnabled(!1),
      (this.keys = new Map([
        [mp.Key.ArrowUp, { axis: 'y', sign: 1 }],
        [mp.Key.ArrowDown, { axis: 'y', sign: -1 }],
        [mp.Key.ArrowLeft, { axis: 'x', sign: -1 }],
        [mp.Key.ArrowRight, { axis: 'x', sign: 1 }],
      ])),
      (this._keyObservable = jd(t.inputHandler.keyDown$, t.inputHandler.keyUp$).pipe(Wd((t) => this.processKey(t)))),
      (this._pointerMoveObservable = t.inputHandler.pointerMove$.pipe(
        Wd((t) => {
          !this._subscribedToCursor3D &&
          this.enabled &&
          t.originalEvent instanceof MouseEvent &&
          (t.originalEvent.ctrlKey || t.originalEvent.metaKey)
            ? ((this._subscribedToCursor3D = !0),
              this._api.eventDispatcher.dragStart(this),
              this._setPickingModeNavigationToolsEnabled(!1),
              (this._originalSubscriberSnapTypes = [...this._api.cursor.snapTypes]),
              this._api.cursor.isSubscribed()
                ? (this._api.cursor.snapTypes.includes(1) || this._api.cursor.snapTypes.push(1),
                  (this._subscribedItselfToCursor3D = !1))
                : (this._api.cursor.subscribe(this.onMove),
                  (this._api.cursor.snapTypes = [1]),
                  (this._subscribedItselfToCursor3D = !0)),
              (async () => {
                await Promise.all(
                  this._api.models.getModels(jt).map(async (t) => {
                    const {
                      selectableEntityIds: e,
                      nonSelectableEntityIds: n,
                      selectableParentEntityIds: i,
                    } = await this.getModelEntities(t);
                    (e.length > 0 && (await t.setPickPriority(e, 1)),
                      i.length > 0 && (await t.setPickPriority(i, 0)),
                      n.length > 0 && (await t.setPickPriority(n, 2)));
                  })
                );
              })())
            : this._subscribedToCursor3D &&
              t.originalEvent instanceof MouseEvent &&
              !t.originalEvent.ctrlKey &&
              !t.originalEvent.metaKey &&
              ((this._subscribedToCursor3D = !1),
              this._subscribedItselfToCursor3D && this._api.cursor.unsubscribe(),
              this._api.eventDispatcher.dragEnd(this),
              this.status === _p.Picking && this._setPickingModeNavigationToolsEnabled(!0),
              (this._api.cursor.snapTypes = [...this._originalSubscriberSnapTypes]),
              (async () => {
                await Promise.all(
                  this._api.models.getModels(jt).map(async (t) => {
                    const {
                      nonSelectableEntityIds: e,
                      selectableEntityIds: n,
                      selectableParentEntityIds: i,
                    } = await this.getModelEntities(t);
                    (n.length > 0 && (await t.undo()),
                      i.length > 0 && (await t.undo()),
                      e.length > 0 && (await t.undo()));
                  })
                );
              })());
        })
      )),
      (this._tapObservable = this._api.inputHandler.createTapObservable({ button: 0, touchCount: 1 }).pipe(
        ((i = this.#n),
        ad(function (t, e) {
          var n = 0;
          t.subscribe(
            od(e, function (t) {
              return i.call(r, t, n++) && e.next(t);
            })
          );
        })),
        Ud(
          ((e = this._api.inputHandler.picker), async (t) => ((t.intersection = await e.pick(new d(t.x, t.y), n)), t))
        ),
        Wd((t) => this.handleIntersection(t.intersection))
      )),
      (this._mouseScrollObservable = t.inputHandler.zoom$.pipe(
        Wd((t) => {
          if (t.originalEvent.ctrlKey || t.originalEvent.metaKey) {
            this._api.camera.lookAt(this._centerMarker.position);
            const e = Math.max(10, this.zoom) * -t.speed * 0.05;
            if (1 === Math.round(this.zoom) && t.speed < 0) return void (this.zoom = 1);
            if (this._crossSectionEnabled) {
              this._api.camera.lookAt(this._centerMarker.position);
              const e = 0.1 * t.speed,
                n = Math.max(this._api.camera.orthoSize * (1 + e), 0.1),
                i = this._api.camera.position
                  .clone()
                  .sub(this._centerMarker.position)
                  .multiplyScalar(1 + e);
              (this._api.camera.position.copy(this._centerMarker.position.clone().add(i)),
                (this._api.camera.orthoSize = n),
                this._api.camera.callListeners());
            } else
              this._api.camera.isPerspectiveCamera &&
                (this._api.camera.position.add(this._api.camera.getWorldDirection(new m()).multiplyScalar(e)),
                this._api.camera.callListeners());
          } else this._navigateAlongAlignment(this.lookingBackwards ? -t.speed : t.speed);
          return t;
        }),
        ((s = 200),
        void 0 === a && (a = gd),
        ad(function (t, e) {
          var n = null,
            i = null,
            r = null,
            o = function () {
              if (n) {
                (n.unsubscribe(), (n = null));
                var t = i;
                ((i = null), e.next(t));
              }
            };
          function l() {
            var t = r + s,
              i = a.now();
            if (i < t) return ((n = this.schedule(void 0, t - i)), void e.add(n));
            o();
          }
          t.subscribe(
            od(
              e,
              function (t) {
                ((i = t), (r = a.now()), n || ((n = a.schedule(l, s)), e.add(n)));
              },
              function () {
                (o(), e.complete());
              },
              void 0,
              function () {
                i = n = null;
              }
            )
          );
        }))
      )),
      (this._moveObservable = up(xd).pipe(
        ad(function (t, e) {
          var n,
            i = !1;
          t.subscribe(
            od(e, function (t) {
              var r = n;
              ((n = t), i && e.next([r, t]), (i = !0));
            })
          );
        }),
        Wd((t) => this.refreshMove(t[1] - t[0]))
      )),
      this.initializeAlignmentMarker(),
      this.initializeCenterMarker(),
      (function (t, e, n) {
        let i;
        ((t.renderOrder = 1),
          t.traverse((t) => {
            t instanceof g && (i = t);
          }),
          (i.onBeforeRender = () => {
            let i = e.camera.getProjectionCompensatingScale(
              t.getWorldPosition(oe).distanceTo(e.camera.getWorldPosition(le))
            );
            (n && (i = n(i)), t.scale.set(i, i, i), t.updateMatrixWorld(!0));
          }));
      })(this._centerMarker, this._api),
      (this._centerMarker.renderOrder = 1));
  }
  #n = (t) => t.originalEvent.ctrlKey || t.originalEvent.metaKey;
  get alignmentName() {
    return this._alignmentName;
  }
  get status() {
    return '' === this._alignmentName ? (this.enabled ? _p.Picking : _p.Inactive) : _p.Navigating;
  }
  get currentAlignmentPoint() {
    return this._currentAlignmentPoint;
  }
  get currentAlignmentDirection() {
    return this._currentAlignmentDirection;
  }
  set autoPilot(t) {
    t && !this.#t
      ? (this.#t = setInterval(() => this._navigateAlongAlignment(this.#e * (this.lookingBackwards ? 1 : -1)), 50))
      : !t && this.#t && (clearInterval(this.#t), (this.#t = void 0));
  }
  get autoPilot() {
    return !!this.#t;
  }
  set autoPilotSpeed(t) {
    t > 0 && t <= 200 && (this.#e = t / 100);
  }
  get autoPilotSpeed() {
    return 100 * this.#e;
  }
  get zoom() {
    return this._api.camera.position.distanceTo(this._centerMarker.position);
  }
  set zoom(t) {
    0 !== t &&
      (this._api.camera.position.copy(
        this._centerMarker.position.clone().add(this._api.camera.getWorldDirection(new m()).multiplyScalar(-t))
      ),
      this._api.camera.callListeners());
  }
  _setPickingModeNavigationToolsEnabled(t) {
    ((this._tools.fly.enabled = t),
      (this._tools.orbit.enabled = t),
      (this._tools.pan.enabled = t),
      (this._tools.zoom.enabled = t));
  }
  enterNavigation() {
    (this._setPickingModeNavigationToolsEnabled(!1),
      this._startNavigationInputs(),
      this._api.scene.add(this._alignmentMarker),
      this._api.scene.add(this._centerMarker));
  }
  _exitNavigation() {
    this.enabled &&
      (this._crossSectionEnabled &&
        this.exitCrossSectionView().then(() => {
          this._api.camera.callListeners();
        }),
      this._stopNavigationInputs(),
      this._setPickingModeNavigationToolsEnabled(!0),
      this._alignmentMarker?.removeFromParent(),
      this._centerMarker?.removeFromParent(),
      (this._model = void 0),
      (this.autoPilot = !1),
      this._api.renderingManager.redraw(),
      (this._alignmentName = ''),
      this.dispatch(gp.AlignmentNameChanged));
  }
  exitNavigation() {
    this.enabled && (this._exitNavigation(), this.dispatch(gp.AlignmentNavigationStatusChanged));
  }
  _stopInputs(t) {
    t.forEach((t) => {
      this[t] && (this[t].unsubscribe(), (this[t] = void 0));
    });
  }
  _stopNavigationInputs() {
    this._stopInputs([
      '_navigationHandle',
      '_verticalPanDragHandle',
      '_panDragHandle',
      '_orbitDragHandle',
      '_keyHandle',
      '_moveHandle',
    ]);
  }
  _stopPickingInputs() {
    this._stopInputs(['_pointerMoveHandle', '_tapHandle']);
  }
  _exitTool() {
    (this._stopPickingInputs(),
      this._exitNavigation(),
      this._setPickingModeNavigationToolsEnabled(!1),
      this._clearCache());
  }
  _clearCache() {
    (Mp._alignmentEntityIdCache.clear(), Mp._nonSelectableEntityIdsCache.clear());
  }
  _startPickingInputs() {
    ((this._pointerMoveHandle = this._pointerMoveObservable.subscribe()),
      (this._tapHandle = this._tapObservable.subscribe()));
  }
  _startNavigationInputs() {
    ((this._navigationHandle = this._mouseScrollObservable.subscribe()),
      (this._verticalPanDragHandle = this._verticalPanDragObservable.subscribe()),
      (this._panDragHandle = this._panDragObservable.subscribe()),
      (this._orbitDragHandle = this._orbitDragObservable.subscribe()),
      (this._keyHandle = this._keyObservable.subscribe()),
      (this._moveHandle = this._moveObservable.subscribe()));
  }
  set inputsEnabled(t) {
    this.inputsEnabled !== t &&
      (t
        ? (this._startPickingInputs(),
          '' !== this._alignmentName ? this._startNavigationInputs() : this._setPickingModeNavigationToolsEnabled(!0))
        : (this._stopPickingInputs(),
          '' !== this._alignmentName ? this._stopNavigationInputs() : this._setPickingModeNavigationToolsEnabled(!1)));
  }
  get inputsEnabled() {
    return !!this._pointerMoveHandle;
  }
  set enabled(t) {
    this._enabled !== t &&
      (t ? (this._startPickingInputs(), this._setPickingModeNavigationToolsEnabled(!0)) : this._exitTool(),
      (this._enabled = t),
      this.dispatch(gp.AlignmentNavigationStatusChanged));
  }
  async enterCrossSectionView() {
    (await this._api.camera.setProjectionType('ortho'),
      this.snapAlongAlignment(),
      (this.verticalPanOnly = !1),
      (this._api.renderingManager.renderer.localClippingEnabled = !0),
      this.updateClipPlanes());
  }
  async exitCrossSectionView() {
    (this.snapToAlignment(),
      await this._api.camera.setProjectionType('perspective'),
      this.removeClipBoxPlanes(),
      (this._api.renderingManager.renderer.localClippingEnabled = !1));
  }
  get enabled() {
    return this._enabled;
  }
  set crossSectionEnabled(t) {
    this._crossSectionEnabled !== t &&
      ((this._crossSectionEnabled = t),
      this.status === _p.Navigating &&
        (async () => {
          t ? await this.enterCrossSectionView() : await this.exitCrossSectionView();
        })().then(() => {
          this.dispatch(gp.AlignmentNavigationStatusChanged);
        }));
  }
  get crossSectionEnabled() {
    return this._crossSectionEnabled;
  }
  createClipBoxPlanes() {
    const t = new m(0, 0, 1);
    (this._clipBoxPlanes.push(new rt(t.clone().negate(), 0)), this._clipBoxPlanes.push(new rt(t, 0)));
  }
  updateClipBoxPlanes() {
    const t = new m(1, 0, 0),
      e = new m(0, 1, 0),
      n = new m(0, 0, 1),
      i = new m(),
      r = new m(),
      s = new m();
    (new S().compose(this.currentAlignmentPoint, this.currentAlignmentDirection, new m(1, 1, 1)).extractBasis(t, e, n),
      this._clipBoxPlanes[1].setFromNormalAndCoplanarPoint(
        n,
        r.copy(this.currentAlignmentPoint).add(s.copy(n).multiplyScalar(-0.3))
      ),
      this._clipBoxPlanes[0].setFromNormalAndCoplanarPoint(
        i.copy(n).negate(),
        r.copy(this.currentAlignmentPoint).add(s.copy(n).multiplyScalar(0))
      ));
  }
  addClipBoxPlanes() {
    this.removeClipBoxPlanes();
    for (const t of this._clipBoxPlanes) this._api.renderingManager.clippingPlanes.push(t);
    this._api.renderingManager.renderer.localClippingEnabled = !0;
  }
  removeClipBoxPlanes() {
    for (let t = this._api.renderingManager.clippingPlanes.length - 1; t > -1; t--)
      this._clipBoxPlanes.includes(this._api.renderingManager.clippingPlanes[t]) &&
        this._api.renderingManager.clippingPlanes.splice(t, 1);
    0 === this._api.renderingManager.clippingPlanes.length &&
      (this._api.renderingManager.renderer.localClippingEnabled = !1);
  }
  updateClipPlanes() {
    (this.updateClipBoxPlanes(), this.addClipBoxPlanes());
  }
  removeModel(t) {
    this._model && this._model.modelId === t && this.enabled && this.exitNavigation();
  }
  async _setCurrentAlignment(t) {
    ((this._currentAlignmentPoint = t.point.clone()),
      this._currentAlignmentDirection.setFromRotationMatrix(new S().lookAt(t.snapLineStart, t.snapLineEnd, Vt.up)),
      this._forwardOnAlignment.copy(Vt.threejsCameraForward.clone().applyQuaternion(this._currentAlignmentDirection)),
      (this._currentLineSegmentId = t.id));
  }
  handleIntersection = async (t) => {
    if (t?.model && t.model instanceof jt && t?.point) {
      if (
        ((this._model = t.model),
        (this._entityId = await this.getAlignmentEntityId(this._model, t?.id || 0)),
        (await this.getModelEntities(this._model)).selectableEntityIds.includes(this._entityId))
      ) {
        const e = await this._model.pickFollowLine(this._entityId, new T(t.point.clone(), Vt.up.clone()));
        if (e) {
          this.status === _p.Picking && this.enterNavigation();
          const t = this._alignmentName;
          ((this._alignmentName = (await this.getAlignmentName(this._model, this._entityId)) || this._model.modelId),
            this._setCurrentAlignment(e),
            this._centerMarker.position.copy(this._currentAlignmentPoint),
            this._alignmentMarker.position.copy(this._currentAlignmentPoint),
            this._alignmentMarker.setRotationFromQuaternion(this._currentAlignmentDirection),
            this._crossSectionEnabled
              ? await this.enterCrossSectionView()
              : (this._api.camera.position
                  .copy(this._currentAlignmentPoint)
                  .add(this._forwardOnAlignment.clone().multiplyScalar(10 * (this.lookingBackwards ? 1 : -1)))
                  .add(Vt.up.clone().multiplyScalar(4)),
                this._api.camera.lookAt(this._centerMarker.position)),
            this._api.camera.callListeners(),
            this._alignmentName !== t && this.dispatch(gp.AlignmentNameChanged),
            this.dispatch(gp.AlignmentNavigationStatusChanged),
            this.dispatch(gp.AlignmentMarkerMoved));
        }
      } else
        (this.dispatch(gp.AlignmentPickingError),
          console.debug('Entity type not supported for alignment navigation:', this._entityId));
    }
  };
  async _navigateAlongAlignment(t) {
    const e = t,
      n = this._currentAlignmentPoint.clone().add(this._forwardOnAlignment.clone().multiplyScalar(-e)),
      i = await this._model.pickFollowLine(this._entityId, new T(n, Vt.up.clone()), this._currentLineSegmentId);
    i?.point && this._navigateToSnapLine(i);
  }
  previousTargetPosition = new m();
  previousSnapLine = null;
  async navigateToPosition(t, e) {
    if (this.status === _p.Navigating) {
      let n = t.equals(this.previousTargetPosition) ? this.previousSnapLine : void 0;
      if (!n?.point) {
        let e = 0;
        do {
          ((n = await this._model.pickFollowLine(this._entityId, new T(t, Vt.up.clone()))), e++);
        } while (!n?.point && e < 5);
      }
      n?.point && (this._navigateToSnapLine(n, e), this.previousTargetPosition.copy(t), (this.previousSnapLine = n));
    }
  }
  _navigateToSnapLine(t, e) {
    const n = new X().copy(e ? this._api.camera.quaternion : this._currentAlignmentDirection),
      i = this._currentAlignmentPoint.clone();
    this._setCurrentAlignment(t);
    const r = new X().multiplyQuaternions(e || this._currentAlignmentDirection, n.invert());
    e ? this._api.camera.quaternion.copy(e) : this._api.camera.quaternion.premultiply(r);
    const s = new m().subVectors(this._api.camera.position, i).applyQuaternion(r);
    (this._api.camera.position.copy(this._currentAlignmentPoint).add(s),
      this._alignmentMarker.position.copy(this._currentAlignmentPoint),
      this._alignmentMarker.setRotationFromQuaternion(this._currentAlignmentDirection));
    const a = new m().subVectors(this._centerMarker.position, i).applyQuaternion(r);
    (this._centerMarker.position.copy(this._currentAlignmentPoint).add(a),
      this.dispatch(gp.AlignmentMarkerMoved),
      this._api.camera.callListeners());
  }
  snapToAlignment(t = 0) {
    if (this.enabled) {
      const e = new m().copy(Vt.forward).applyQuaternion(this._currentAlignmentDirection).multiplyScalar(t),
        n = this._currentAlignmentPoint.clone().add(e).sub(this._centerMarker.position);
      (this._centerMarker.position.add(n),
        this._api.camera.position
          .copy(this._centerMarker.position)
          .add(this._forwardOnAlignment.clone().multiplyScalar(10 * (this.lookingBackwards ? 1 : -1)))
          .add(Vt.up.clone().multiplyScalar(4)),
        this._api.camera.lookAt(this._centerMarker.position),
        this._api.camera.callListeners());
    }
  }
  snapAlongAlignment() {
    if (this.enabled) {
      const t = new m().copy(Vt.forward).applyQuaternion(this._currentAlignmentDirection).multiplyScalar(0),
        e = this._currentAlignmentPoint.clone().add(t).sub(this._centerMarker.position);
      (this._centerMarker.position.add(e),
        this._api.camera.position
          .copy(this._centerMarker.position)
          .add(this._forwardOnAlignment.clone().multiplyScalar(-10)),
        this._api.camera.lookAt(this._centerMarker.position),
        (this._api.camera.orthoSize = 8),
        this._api.camera.callListeners());
    }
  }
  processKey(t) {
    const e = (t) => {
      ((this._maxSpeed = t ? 4e3 * this.acceleration * 5 : 4e3 * this.acceleration),
        (this._acceleration = t ? 20 * this.acceleration : this.acceleration));
    };
    if (this.keys.has(t.code)) {
      const n = this.keys.get(t.code);
      if ('keydown' === t.type) {
        if (this.verticalPanOnly && 'x' === n.axis) return;
        this._dir[n.axis] = n.sign;
      } else this._dir[n.axis] === n.sign && (this._dir[n.axis] = 0);
      (e(t.shiftKey), this._dir.equals(Vt.zero) && (this._speed = this._minSpeed));
    } else 'ShiftLeft' === t.code && e('keydown' === t.type);
  }
  refreshMove(t) {
    if (0 === this._dir.lengthSq()) return;
    this._speed = Math.min(this._speed + t * this._acceleration, this._maxSpeed);
    const e = 0 !== this._dir.x && this.lookingBackwards ? -this._speed : this._speed,
      n = this._dir
        .clone()
        .applyQuaternion(this._currentAlignmentDirection)
        .multiplyScalar(t * e);
    (this._api.camera.position.add(n), this._centerMarker.position.add(n), this._api.camera.callListeners());
  }
  initializeAlignmentMarker() {
    const t = new Se();
    t.setPositions(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0, 0, 0, 0, 0.5, 0]));
    const e = new he(
        { color: 16777215, linewidth: 6, depthTest: !0, depthWrite: !0 },
        this._api.renderingManager.uniforms
      ),
      n = new he({ color: 0, linewidth: 2, depthTest: !1, depthWrite: !0 }, this._api.renderingManager.uniforms);
    ((this._alignmentMarker = new ve(t, e)), this._alignmentMarker.add(new ve(t, n)));
  }
  initializeCenterMarker() {
    const t = new tt(0.5, 10, 10),
      e = new v({ color: 16711680, depthTest: !0, depthWrite: !0 });
    this._centerMarker = new g(t, e);
  }
  getModelEntities = async (t) => {
    const e = t.modelId;
    if (Mp._nonSelectableEntityIdsCache.has(e)) return Mp._nonSelectableEntityIdsCache.get(e);
    const n = await t.getEntitiesLength(),
      i = Array.from({ length: n }, (t, e) => e),
      r = bp.flatten(await Promise.all(wp.map(async (e) => await t.findEntitiesByGeometryType(e)))),
      s = await t.getHierarchyParents(r, void 0, !0),
      a = i.filter((t) => !r.includes(t) && !s.includes(t));
    return (
      Mp._nonSelectableEntityIdsCache.set(e, {
        nonSelectableEntityIds: a,
        selectableEntityIds: r,
        selectableParentEntityIds: s,
      }),
      { selectableEntityIds: r, nonSelectableEntityIds: a, selectableParentEntityIds: s }
    );
  };
  getAlignmentEntityId = async (t, e) => {
    const n = t.modelId;
    if (Mp._alignmentEntityIdCache.has(n)) return Mp._alignmentEntityIdCache.get(n);
    const i = (await this.getProperties(t)).filter(
      (t) => 'AlignmentProperties' === t.group && 'Type' === t.name && t.value.toLowerCase().includes('center')
    );
    return i.length ? (Mp._alignmentEntityIdCache.set(n, i[0].entityId), i[0].entityId) : e;
  };
  async setRunMaterial(t, e, n) {
    const i = await t.getEntities();
    for (let r = 0; r < i.length; r++) {
      const s = i[r],
        a = (await t.getProperties(s.id)).find((t) => 'AlignmentProperties' === t.name),
        o = a?.properties.find((t) => 'Tag' === t.name);
      if (o?.value === e) {
        await t.setCustomMaterial([s.id], n);
        break;
      }
    }
  }
  getAlignmentName = async (t, e) => {
    const n = await this.getProperties(t),
      i = [
        ...n.filter(
          (t) => 'AlignmentProperties' === t.group && 'Tag' === t.name && 'unscanned' !== t.value && t.entityId === e
        ),
        ...n.filter((t) => 'AlignmentProperties' === t.group && 'Name' === t.name && t.entityId === e),
      ];
    return i.length ? i[0].value : '';
  };
  async getProperties(t) {
    if (!t) return [];
    const e = await t.getEntities(),
      n = await Promise.all(
        e.map(async (e) => {
          const n = await t.getProperties(e.id);
          return { ...e, properties: n };
        })
      ),
      i = n.flatMap((t) =>
        t.properties.flatMap((e) =>
          e.properties.map((n) => ({ entityId: t.id, group: e.name, name: n.name, value: n.value.toString() }))
        )
      );
    return i;
  }
  dispatch(t) {
    switch (t) {
      case gp.AlignmentMarkerMoved:
        (this._crossSectionEnabled && this.updateClipPlanes(),
          this._api.eventDispatcher.dispatch(
            new CustomEvent(t, {
              detail: {
                position: this._alignmentMarker.position.clone(),
                quaternion: this._alignmentMarker.quaternion.clone(),
              },
            })
          ));
        break;
      case gp.AlignmentNameChanged:
        this._api.eventDispatcher.dispatch(new CustomEvent(t, { detail: { name: this._alignmentName } }));
        break;
      case gp.AlignmentNavigationStatusChanged:
        this._api.eventDispatcher.dispatch(
          new CustomEvent(t, {
            detail: {
              status: this.status,
              verticalPanOnly: this.verticalPanOnly,
              crossSectionEnabled: this._crossSectionEnabled,
            },
          })
        );
        break;
      case gp.AlignmentPickingError:
        this._api.eventDispatcher.dispatch(
          new CustomEvent(t, { detail: { message: 'No navigable object detected.' } })
        );
    }
  }
}
class Sp extends Hd {
  #i;
  #r;
  #s;
  #a;
  #o;
  get name() {
    return 'trimbim';
  }
  get settings() {
    return this.#o.settings;
  }
  constructor(t) {
    (super(),
      (this.#o = new Jd(
        Object.assign({ clipPlaneColor: new c('#6A6977'), lodSetting: 1, surfaceSmoothing: !0 }, t || {})
      )));
  }
  #l = !1;
  set api(t) {
    ((this.#r = t),
      (this.#s = new sd(
        this.#r.selectionEffectPass,
        this.#r.settingsDispatcher,
        this.#r.renderingManager,
        this.#r.camera,
        this.#r.picker,
        this.#r.textureGenerator,
        this.#r.settingsDispatcher.settings.useWebgpu
      )),
      (this.#i = this.#s.models),
      this.#r.settingsDispatcher.subscribe('intersectingClipPlanes', () => this.#u()),
      this.#o.subscribe(
        'clipPlaneColor',
        () => (t.settingsDispatcher.settings.clipPlaneColor = this.#o.settings.clipPlaneColor)
      ),
      this.#r.renderingManager.addBeforeRenderListener(() => {
        this.#r.renderingManager.clippingPlanes.length > 0 && !this.#l
          ? ((this.#l = !0), this.#s.enableClipPlaneCuts())
          : 0 === this.#r.renderingManager.clippingPlanes.length &&
            this.#l &&
            ((this.#l = !1), this.#s.disableClipPlaneCuts());
      }));
    const e = new Mp(t);
    (t.toolManager.addTool(new Qd(t)), t.toolManager.addTool(e));
    const n = t.models,
      i = n.remove.bind(n);
    var r;
    ((n.remove = function (t) {
      const n = i(t);
      return (e.removeModel(t), n);
    }),
      t.camera.subscribe(() => this.#h()),
      this.#c(),
      this.#d(),
      this.#p(
        (r = this.settings) && r.workerUrl ? r.workerUrl : (import.meta.url.split('dist')[0] || '/') + 'dist/workers/'
      ));
  }
  #u() {
    this.#s.intersectingClipPlanes = this.#r.settingsDispatcher.settings.intersectingClipPlanes;
  }
  applyQualityPreset(t) {
    ((this.settings.lodSetting = 1 === t ? 0.5 : -1 === t || -2 === t ? 2 : 1), this.#h());
  }
  #c() {
    this.#r.inputHandler.keyDown$.subscribe(async (t) => {
      if ('KeyH' === t.code)
        for (const [t, e] of this.#r.selection) {
          const n = this.#i.get(t);
          n && n.setVisibility(e, !(await n.getVisibility([e[0]]))[0]);
        }
    });
  }
  #d() {
    (this.#r.registry.register(this.#f, (t, e) => this.#m(t, e)),
      this.#r.registry.register(this.#g, (t, e) => this.#y(t, e)),
      this.#r.registry.register(this.#v, (t, e) => this.loadBuffer(t, e)));
  }
  async #p(t) {
    this.#a = new Gd(this.#x(t + 'TrimbimWorker.js'), (t) => this.#b(t));
  }
  async #x(t) {
    if (this.#r.settingsDispatcher.settings.sandbox) {
      const e = await (await fetch(t)).text();
      t = `data:application/javascript,${encodeURIComponent(e)}`;
    }
    return t;
  }
  async #b(t) {
    const e = this.#i.get(t.modelId);
    e && (await e.processMessage(t));
  }
  #f = (t, e) => t instanceof Blob && this.#w(t.name, e);
  #v = (t, e) =>
    (t instanceof ArrayBuffer || (window.SharedArrayBuffer && t instanceof SharedArrayBuffer)) && this.#w(void 0, e);
  #g = (t, e) => 'string' == typeof t && this.#w(t, e);
  #w(t, e) {
    return this.#_(t) || (e && this.#_(e.modelId));
  }
  #_(t) {
    return /.*\.trb.*/.test(t);
  }
  async #h() {
    for (const t of this.#i.values()) await t.updateCamera();
  }
  async #m(t, e) {
    void 0 === e.modelId && (e.modelId = t.name);
    const n = await (function (t) {
      return new Promise((e, n) => {
        const i = new FileReader();
        ((i.onload = (t) => {
          const n = t.target;
          e(n.result);
        }),
          (i.onerror = (t) => (console.error(t), n(t))),
          i.readAsArrayBuffer(t));
      });
    })(t);
    return this.loadBuffer(n, e);
  }
  async #y(t, e) {
    void 0 === e.modelId && (e.modelId = t);
    const n = await this.#M(t);
    return this.loadBuffer(n, e);
  }
  async createFromBuffer(t, e) {
    !(function (t, e = 8) {
      if (window.SharedArrayBuffer && t instanceof SharedArrayBuffer) return;
      if (t.byteLength < 10) throw new Error('File size is too small to be a TrimBIM');
      const n = new Uint8Array(t, 4, 6),
        i = new TextDecoder().decode(n);
      if (!i.includes('TRB')) throw new Error('The file is not a TrimBIM file');
      const r = /\d+/.exec(i)[0];
      if (!r || Number(r) < e)
        throw new Error(`The TrimBIM plugin only supports TrimBIM ${e} or newer, it received TrimBIM ${r}.`);
    })(t);
    const n = new jt(e.modelId, this.#r, this.#s, this.settings, this.#a, this.#i);
    return ((n.pauseGeometryUpdate = e.pauseGeometryUpdate), await this.#S(n, t, e), this.#h(), n);
  }
  async loadBuffer(t, e) {
    const n = await this.createFromBuffer(t, e);
    return (this.#r.models.add(n), n);
  }
  getModels() {
    return Array.from(this.#i.values());
  }
  async #M(t) {
    return (await fetch(t, { credentials: 'same-origin' })).arrayBuffer();
  }
  async #S(t, e, n) {
    try {
      (this.#i.set(t.modelId, t), await t.load(e, n));
    } catch (e) {
      throw (this.#i.delete(t.modelId), e);
    }
  }
}
export {
  _p as AlignmentNavigationStatus,
  Mp as AlignmentNavigationTool,
  gp as AlignmentNavigationToolEvent,
  Qd as EntityTransformTool,
  e as LineStyle,
  t as Sidedness,
  n as TrimbimGeometryType,
  jt as TrimbimModel,
  Sp as TrimbimPlugin,
};
//# sourceMappingURL=index.js.map
