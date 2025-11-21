import { r as A, S as L, c as Y, a as B, I as X, b as Z, d as y, e as w, $ as U, C as G, H as z, o as W, f as $, O as K, g as Q, h as j, i as I, j as R, q, k as V, V as E, l as M, J as H, m as J, Q as k, n as tt } from "./index-DUGERSWd.js";
import { D as Zt, R as Ut, B as Gt, M as zt, P as Wt, w as $t, z as Kt, T as Qt, A as jt, W as qt, s as Ht, p as Jt, y as kt, x as te, v as ee, t as se, E as ie, L as oe, G as ne, F as re, N as ae, K as le, u as de } from "./index-DUGERSWd.js";
var g = /* @__PURE__ */ ((e) => (e.Rgb = "Rgb", e.Classification = "Classification", e.Clearance = "Clearance", e.Elevation = "Elevation", e.Intensity = "Intensity", e))(g || {}), b = /* @__PURE__ */ ((e) => (e.Square = "Square", e.Circle = "Circle", e.Paraboloide = "Paraboloide", e))(b || {});
const C = {
  RGB: 0,
  ELEVATION: 3,
  INTENSITY: 4,
  CLASSIFICATION: 8,
  INTENSITY_CLASSIFICATION: 14,
  CLEARANCE: 15
}, N = {
  SQUARE: 0,
  CIRCLE: 1,
  PARABOLOID: 2
}, x = {
  point: {
    budget: 3e7,
    size: 2
  },
  eyeDomeLighting: {
    enabled: !0
  },
  stylingType: "Rgb",
  clearance: {
    bands: [
      { start: -0.4, color: "#ff0000" },
      { start: 0, color: "#ff7f00" },
      { start: 0.1, color: "#ffff00" },
      { start: 0.2, color: "#00ff00" },
      { start: 0.3, color: "#0000ff" },
      { start: 0.4, color: "#000000" }
      // Last color value is ignored
    ],
    defaultColor: "#C8A2C8",
    defaultTransparent: !1
  },
  elevation: {
    reference: void 0,
    tolerance: 1,
    offset: 0,
    bandCount: 1
  },
  intensity: {
    gradient: {
      startColor: "#000000",
      endColor: "#ffffff",
      offset: 0.5
    }
  }
}, et = 1e-6, P = (e, t) => Math.abs(e - t) < et;
function st(e, t) {
  return e == null && t == null ? !0 : e !== null && t !== null && e.length === t.length && e.every(
    (s, i) => P(s, t[i])
  );
}
function it(e, t) {
  return !e || !t ? !1 : "z" in e ? P(e.x, t.x) && P(e.y, t.y) && P(e.z, t.z) : P(e.x, t.x) && P(e.y, t.y);
}
function ot(e) {
  if (e < 2)
    return [];
  const t = [];
  for (let p = 0; p < e; p++) {
    const r = Math.floor(p / (e - 1) * 255), u = 0, d = r, a = 255 - r;
    t.push(A({ r: u, g: d, b: a }));
  }
  const s = [];
  for (let p = 0; p < e; p++) {
    const r = Math.floor(p / (e - 1) * 255), u = r, d = 255 - r;
    s.push(A({ r: u, g: d, b: 0 }));
  }
  const i = A({ r: 0, g: 0, b: 0 }), o = 0.01, n = 0.5, l = n - o / 2, c = n + o / 2, f = n / t.length, h = [];
  return t.forEach((p, r) => {
    const u = r * f, d = r === t.length - 1 ? l : (r + 1) * f;
    h.push([u, p], [d, p]);
  }), h.push([l, i], [c, i]), s.forEach((p, r) => {
    const u = r === 0 ? c : n + r * f, d = n + (r + 1) * f;
    h.push([u, p], [Math.min(1, d), p]);
  }), h;
}
const O = (e) => [
  "measure",
  // Point measurement
  "measure_with_pick",
  // Line measurement
  "angle"
  // Angle measurement
].includes(e.type);
class It extends L {
  constructor(t, s, i, o, n, l) {
    super(), this.measurementsProvider = s, this.markupsProvider = i, this.loadExclusiveModels = o, this.loadExclusivePointClouds = n, this.scanDataApi = l, this.idKey = "id";
    const [c, f] = Y(null);
    this.positionData = c, this.setPositionData = f, this.setItems(t);
  }
  updatePosition(t) {
    this.setPositionData(t);
  }
  updateViews(t) {
    this.setItems(t);
  }
  getPositionData() {
    return this.positionData();
  }
  async loadView(t, s) {
    this.handleModels(t), await this.handlePointClouds(t, s), this.handleMarkups(t), this.handleCamera(t);
  }
  handleModels(t) {
    if (this.loadExclusiveModels) {
      const s = (t.files || []).filter(
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- array can contain null/undefined values that need filtering
        (i) => i != null && i !== ""
      );
      this.loadExclusiveModels(s);
    }
  }
  handleCamera(t) {
    const { position: s, quaternion: i, fieldOfView: o } = B(t.camera, !1);
    if (!s || !i) {
      console.error("Cannot set camera position: missing data");
      return;
    }
    const n = {
      cameraPosition: s,
      targetPosition: null,
      quaternion: [i.x, i.y, i.z, i.w],
      fov: o ?? null
    };
    this.updatePosition(n);
  }
  handleMarkups(t) {
    if (this.measurementsProvider.removeAllMeasurements(), this.markupsProvider.removeAllMarkups(), !t.markups || t.markups.length === 0)
      return;
    const s = t.markups.filter(O), i = t.markups.filter((o) => !O(o));
    this.measurementsProvider.loadMeasurementsForConnectView(s), this.markupsProvider.loadMarkupsForConnectView(i);
  }
  async handlePointClouds(t, s) {
    var i;
    if (!(!this.loadExclusivePointClouds || !this.scanDataApi || !t.projectId))
      try {
        const n = (i = (await this.scanDataApi.getSetting(
          s,
          t.projectId,
          `view_${t.id}`
        )).data) == null ? void 0 : i.scans;
        if (!n || n.length === 0) {
          this.loadExclusivePointClouds([]);
          return;
        }
        const l = n.map((c) => c.id).filter((c) => typeof c == "string" && c !== "");
        this.loadExclusivePointClouds(l);
      } catch (o) {
        console.error("Failed to load pointclouds from view:", o);
      }
  }
  cleanup() {
    return this.setPositionData(null), this.loadExclusiveModels && this.loadExclusiveModels([]), this.loadExclusivePointClouds && this.loadExclusivePointClouds([]), this.markupsProvider.removeAllMarkups(), this.measurementsProvider.removeAllMeasurements(), Promise.resolve();
  }
}
const nt = 100, D = 1e3, Pt = (e) => e.type === "point", Tt = (e) => e.type === "line", wt = (e) => e.type === "angle", St = (e) => e.type === "alignment", Et = (e) => e.type === "polyline";
function bt(e, t) {
  return `-${(nt * e / t).toFixed(1)} %`;
}
function Mt(e, t) {
  let s = t / e;
  return isNaN(s) ? "invalid" : e === 0 ? "1:∞" : (s = Math.round(s * D) / D, `1 : ${s.toString()}`);
}
const _ = 1e3, F = 2, T = { r: 255, g: 0, b: 255 };
function rt(e, t) {
  return t.tools.get(X).add(
    {
      point: y(
        e.positionX,
        e.positionY,
        e.positionZ
      ),
      normal: Z(
        e.planeA,
        e.planeB,
        e.planeC
      )
    },
    e.width / _ / F,
    // Convert diameter (mm) to radius (meters)
    e.height / _ / F,
    // Convert diameter (mm) to radius (meters)
    w(e.color ?? T)
  );
}
function at(e, t, s) {
  const i = [];
  for (const o of e.lines)
    i.push(
      y(
        o.positionX,
        o.positionY,
        o.positionZ
      )
    ), i.push(
      y(
        o.position2X,
        o.position2Y,
        o.position2Z
      )
    );
  return t.tools.get(U).add(i, w(e.color ?? T), s);
}
function lt(e, t, s) {
  return t.tools.get(G).add(
    {
      point: y(
        e.positionX,
        e.positionY,
        e.positionZ
      )
    },
    {
      point: y(
        e.position2X,
        e.position2Y,
        e.position2Z
      )
    },
    w(e.color ?? T),
    s
  );
}
function dt(e, t, s) {
  return t.tools.get(z).add(
    {
      point: y(
        e.positionX,
        e.positionY,
        e.positionZ
      )
    },
    {
      point: y(
        e.position2X,
        e.position2Y,
        e.position2Z
      )
    },
    w(e.color ?? T),
    s
  );
}
function ut(e, t, s) {
  return t.tools.get(W).add(
    {
      point: y(
        e.position2X,
        e.position2Y,
        e.position2Z
      )
    },
    {
      point: y(
        e.positionX,
        e.positionY,
        e.positionZ
      )
    },
    w(e.color ?? T),
    e.text,
    s
  );
}
function ct(e) {
  switch (e.type) {
    case "cloud":
      return e;
    case "text":
      return e;
    case "line":
      return e;
    case "arrow":
      return e;
    case "redlines":
      return e;
    default:
      return console.warn(`Markup type '${e.type}' is not supported`), null;
  }
}
function pt(e) {
  if (!e.markupId)
    return null;
  const s = {
    id: e.markupId,
    viewerMarkups: [],
    color: e.color ? {
      r: e.color.r,
      g: e.color.g,
      b: e.color.b
    } : { ...T }
  };
  switch (e.type) {
    case "cloud":
      return {
        ...s,
        type: "cloud",
        positionX: e.positionX,
        positionY: e.positionY,
        positionZ: e.positionZ,
        planeA: e.planeA,
        planeB: e.planeB,
        planeC: e.planeC,
        planeD: e.planeD,
        width: e.width,
        height: e.height
      };
    case "text":
      return {
        ...s,
        type: "text",
        positionX: e.positionX,
        positionY: e.positionY,
        positionZ: e.positionZ,
        position2X: e.position2X,
        position2Y: e.position2Y,
        position2Z: e.position2Z,
        text: e.text,
        screenSpaceDistance: e.screenSpaceDistance,
        width: e.width
      };
    case "line":
      return {
        ...s,
        type: "line",
        positionX: e.positionX,
        positionY: e.positionY,
        positionZ: e.positionZ,
        position2X: e.position2X,
        position2Y: e.position2Y,
        position2Z: e.position2Z
      };
    case "arrow":
      return {
        ...s,
        type: "arrow",
        positionX: e.positionX,
        positionY: e.positionY,
        positionZ: e.positionZ,
        position2X: e.position2X,
        position2Y: e.position2Y,
        position2Z: e.position2Z
      };
    case "redlines":
      return !e.lines || e.lines.length === 0 ? null : {
        ...s,
        type: "redlines",
        lines: e.lines,
        camera: e.camera
      };
    default:
      return null;
  }
}
class Lt extends L {
  constructor() {
    super(...arguments), this.idKey = "id";
  }
  cleanup() {
    return this.removeAllMarkups(), Promise.resolve(void 0);
  }
  /**
   * Load markups from Connect view data.
   * Supports: Cloud markups, Line markups, Arrow markups, Text markups, Redlines markups
   */
  loadMarkupsForConnectView(t) {
    this.removeAllMarkups();
    const s = [];
    for (const i of t) {
      const o = ct(i);
      if (o) {
        const n = pt(o);
        n && s.push(n);
      }
    }
    for (const i of this.viewers())
      for (const o of s)
        try {
          switch (o.type) {
            case "cloud":
              o.viewerMarkups.push(
                rt(o, i)
              );
              break;
            case "line":
              o.viewerMarkups.push(
                lt(o, i)
              );
              break;
            case "arrow":
              o.viewerMarkups.push(
                dt(o, i)
              );
              break;
            case "text":
              o.viewerMarkups.push(ut(o, i));
              break;
            case "redlines":
              o.viewerMarkups.push(
                at(o, i)
              );
              break;
            default:
              throw new $.UnreachableCaseError(o);
          }
        } catch (n) {
          console.error(
            `Failed to add ${o.type} markup ${o.id}:`,
            n
          );
        }
    this.setItems(s);
  }
  /**
   * Remove all markups from viewers and clear internal state.
   */
  removeAllMarkups() {
    const t = this.items().flatMap(
      (s) => s.viewerMarkups.map((i) => i.id)
    );
    this.setItems([]);
    for (const s of this.viewers()) {
      const i = s.plugins.get(K);
      i && t.length > 0 && i.removeById(t);
    }
  }
}
const ft = (e, t) => {
  let s;
  const i = () => clearTimeout(s);
  return Q() && j(i), Object.assign((...n) => {
    s !== void 0 && i(), s = setTimeout(() => e(...n), t);
  }, { clear: i });
};
class ht {
  constructor(t) {
    this.potreeManager = t, this.stylingTypeMap = {
      [g.Classification]: C.CLASSIFICATION,
      [g.Clearance]: C.CLEARANCE,
      [g.Elevation]: C.ELEVATION,
      [g.Intensity]: C.INTENSITY,
      [g.Rgb]: C.RGB
    }, this.pointShapeMap = {
      [b.Circle]: N.CIRCLE,
      [b.Square]: N.SQUARE,
      [b.Paraboloide]: N.PARABOLOID
    };
  }
  /**
   * Applies point cloud styling to a specific model.
   * @param model - The PotreeManagerModel to apply styling to
   * @param styling - The point cloud styling configuration
   */
  applyModelStyling(t, s) {
    this.applyStylingType(t, s), this.applyClassification(t, s.classification), this.applyClearance(t, s.clearance), this.applyElevation(t, s.elevation), this.applyIntensity(t, s.intensity), this.applyPoint(t, s.point);
  }
  /**
   * Applies global styling settings to the PotreeManager plugin.
   * @param styling - The point cloud styling configuration
   */
  applyGlobalStyling(t) {
    this.applyEyeDomeLighting(this.potreeManager, t.eyeDomeLighting);
  }
  applyStylingType(t, s) {
    var o, n;
    const i = s.stylingType ?? g.Rgb;
    if (i === g.Classification && ((o = s.intensity) != null && o.blendIntensity)) {
      t.pointColorType = C.INTENSITY_CLASSIFICATION;
      return;
    }
    if (i === g.Rgb && ((n = s.intensity) != null && n.blendIntensity)) {
      t.pointColorType = C.INTENSITY;
      return;
    }
    t.pointColorType = this.stylingTypeMap[i];
  }
  applyClassification(t, s) {
    s != null && s.classDefinitions && (t.setClassificationColors(
      s.classDefinitions.map((i) => I(i.color))
    ), t.setClassificationVisibility(
      s.classDefinitions.map((i) => i.visibility)
    ));
  }
  applyClearance(t, s) {
    if (s) {
      if (s.bands) {
        const i = s.bands.map((n) => n.start), o = s.bands.slice(0, -1).map((n) => I(n.color));
        t.setClearanceBands(i, o);
      }
      s.defaultColor !== void 0 && (t.defaultClearanceColor = I(s.defaultColor)), s.defaultTransparent !== void 0 && (t.defaultClearanceTransparent = s.defaultTransparent);
    }
  }
  applyElevation(t, s) {
    if (!s) return;
    const i = s.reference ?? 0, o = s.offset ?? 0, n = s.bandCount ?? 1, c = (s.tolerance ?? 1) / n * (n + 1);
    t.elevationRange.x = i + o - c, t.elevationRange.y = i + o + c;
    const f = ot(n + 1);
    t.setElevationColors(
      f.map(([h, p]) => [h, I(p)])
    );
  }
  applyEyeDomeLighting(t, s) {
    s && (s.enabled !== void 0 && (t.eyeDomeLightingEnabled = s.enabled), s.radius !== void 0 && (t.eyeDomeLightingRadius = s.radius), s.strength !== void 0 && (t.eyeDomeLightingStrength = s.strength));
  }
  applyIntensity(t, s) {
    if (s && s.gradient) {
      const i = [];
      i.push([0, I(s.gradient.startColor)]), i.push([
        s.gradient.offset,
        I(s.gradient.endColor)
      ]), t.setIntensityColors(i);
    }
  }
  applyPoint(t, s) {
    s && (s.budget !== void 0 && (t.pointBudget = s.budget), s.densityBias !== void 0 && (t.pointDensityBias = s.densityBias), s.size !== void 0 && (t.pointSize = s.size), s.shape !== void 0 && (t.pointShape = this.pointShapeMap[s.shape]), s.sizeAttenuation !== void 0 && (t.sizeAttenuation = s.sizeAttenuation));
  }
}
const mt = 16;
class At extends R {
  constructor(t, s) {
    super(t), this.stylingProvider = s, this.idKey = "modelId", this.debouncedApplyStyling = ft(
      (o) => {
        const n = this.viewer.getModels(E);
        for (const l of n)
          this.stylingRenderer.applyModelStyling(l, o);
        this.stylingRenderer.applyGlobalStyling(o);
      },
      mt
    );
    const i = this.viewer.plugins.get(q);
    if (!i)
      throw new Error("PotreeManagerPlugin is not available on the viewer");
    this.potreeManager = i, this.stylingRenderer = new ht(i), this.stylingProvider && V(() => {
      const o = this.stylingProvider.pointCloudStyling();
      this.debouncedApplyStyling(o);
    });
  }
  cleanup() {
    return Promise.resolve(void 0);
  }
  async loadPointCloud(t, s, i, o) {
    if (this.isItemLoaded(s)())
      return this.viewer.getModel(
        s,
        E
      );
    if (this.isItemLoading(s)())
      return null;
    this.addToLoadingSet(s);
    try {
      const l = await this.potreeManager.load(t, {
        modelId: s,
        fitToView: !1
      }), c = l;
      return c.csib = o, this.addItem(l) ? (this.stylingProvider && this.stylingRenderer.applyModelStyling(
        l,
        this.stylingProvider.pointCloudStyling()
      ), i && await this.viewer.camera.fitToView(l.modelId), l) : Promise.resolve(null);
    } finally {
      this.removeFromLoadingSet(s);
    }
  }
  async unloadPointCloud(t) {
    const s = this.viewer.getModel(t, E);
    s != null && (await this.viewer.unload(t, {
      fitToView: !1
    }), this.removeItem(s), this.removeFromLoadingSet(t));
  }
  async unloadPointClouds() {
    const t = this.viewer.getModels(E).map((s) => this.unloadPointCloud(s.modelId));
    await Promise.all(t);
  }
}
function Nt(e, t) {
  return !e || !t ? !1 : it(e.targetPosition, t.targetPosition) && st(e.quaternion, t.quaternion) && e.fov === t.fov;
}
const gt = 100;
class Rt extends L {
  constructor() {
    super(), this.idKey = "cameraName", this.stationsInfo = M(() => {
      var o;
      const t = this.items();
      if (!t.length)
        return [];
      const s = [], i = t[0].stationList.length;
      for (let n = 0; n < i; n++) {
        const l = t.map((f) => n < f.stationList.length ? f.stationList[n] : null).filter((f) => f !== null), c = yt(
          l
        );
        if (c) {
          const f = ((o = l[0]) == null ? void 0 : o.runId) ?? null;
          s.push({
            position: c,
            runId: f
          });
        }
      }
      return s;
    }), this.stationCount = M(() => {
      const t = this.items();
      return t.length ? t[0].stationList.length : 0;
    });
  }
  addCameraStations(t, s, i) {
    if (i.length === 0)
      return;
    const o = (r) => {
      const u = r.kind === "panorama" ? r.station.captureUtc : r.captureUtc, d = new Date(u).getTime();
      return isNaN(d) ? (/* @__PURE__ */ new Date()).getTime() : d;
    }, n = (r, u) => Math.abs(r - u) < gt;
    i.sort((r, u) => o(r) - o(u));
    const l = this.items(), c = l.findIndex(
      (r) => r.cameraName === t
    ), f = c !== -1 ? (
      // Camera exists, don't add duplicate
      l.map((r) => ({
        cameraName: r.cameraName,
        kind: r.kind,
        stationList: []
      }))
    ) : (
      // Camera doesn't exist, add it
      [
        ...l.map((r) => ({
          cameraName: r.cameraName,
          kind: r.kind,
          stationList: []
        })),
        { cameraName: t, kind: s, stationList: [] }
      ]
    );
    if (c !== -1) {
      const r = l[c];
      if (r.kind === "panorama" && s === "panorama") {
        const u = new Set(
          r.stationList.filter((a) => a !== null).map((a) => a.station.id)
        ), d = i.filter(
          (a) => !u.has(a.station.id)
        );
        if (d.length === 0)
          return;
        i = d;
      } else if (r.kind === "planar" && s === "planar") {
        const u = new Set(
          r.stationList.filter((a) => a !== null).map((a) => `${String(a.runId)}_${String(a.captureUtc)}`)
        ), d = i.filter(
          (a) => !u.has(
            `${String(a.runId)}_${String(a.captureUtc)}`
          )
        );
        if (d.length === 0)
          return;
        i = d;
      } else if (r.kind !== s)
        return;
    }
    const h = (() => {
      const r = l.map((d) => ({
        ...d,
        stationList: d.stationList.filter((a) => a != null)
      })), u = s === "panorama" ? {
        cameraName: t,
        kind: s,
        stationList: i.slice().map((d) => d)
      } : {
        cameraName: t,
        kind: s,
        stationList: i.slice().map((d) => d)
      };
      if (c !== -1) {
        const d = r[c];
        return d.kind === "panorama" && s === "panorama" ? r[c] = {
          ...d,
          stationList: [
            ...d.stationList,
            ...u.stationList
          ]
        } : d.kind === "planar" && s === "planar" && (r[c] = {
          ...d,
          stationList: [
            ...d.stationList,
            ...u.stationList
          ]
        }), r;
      } else
        return [...r, u];
    })(), p = {};
    for (const r of h)
      p[r.cameraName] = 0;
    for (; ; ) {
      let r = null, u = null;
      for (const a of h) {
        const m = p[a.cameraName];
        if (m < a.stationList.length) {
          const v = a.stationList[m];
          if (v) {
            const S = o(v);
            (r === null || S < r) && (r = S, u = a);
          }
        }
      }
      if (r === null || u === null)
        break;
      const d = [];
      for (const a of h) {
        const m = p[a.cameraName];
        if (m >= a.stationList.length)
          continue;
        if (a.cameraName === u.cameraName) {
          d.push({
            camera: u.cameraName,
            station: u.stationList[m]
          }), p[a.cameraName]++;
          continue;
        }
        const v = a.stationList[m];
        if (v) {
          const S = o(v);
          n(S, r) && (d.push({
            camera: a.cameraName,
            station: v
          }), p[a.cameraName]++);
        }
      }
      for (const a of f) {
        const m = d.find(
          (v) => v.camera === a.cameraName
        );
        m ? (a.kind, a.stationList.push(
          m.station
        )) : (a.kind, a.stationList.push(null));
      }
    }
    this.setItems(f);
  }
  removeStations(t) {
    const s = this.getById(t);
    s && this.removeItem(s);
  }
  removeAllStationsForRuns(t) {
    const i = this.items().map((o) => o.kind === "panorama" ? {
      ...o,
      stationList: o.stationList.filter((n) => n === null ? !1 : !t.includes(n.runId))
    } : {
      ...o,
      stationList: o.stationList.filter((n) => n === null ? !1 : !t.includes(n.runId))
    });
    i.every((o) => o.stationList.length === 0) ? this.removeAllStations() : this.setItems(i);
  }
  removeAllStations() {
    this.setItems([]);
  }
  cleanup() {
    return this.removeAllStations(), Promise.resolve(void 0);
  }
}
function yt(e) {
  const t = e.filter((l) => l !== null).map((l) => l);
  if (t.length === 0)
    return null;
  let s = 0, i = 0, o = 0, n = 0;
  for (const l of t)
    l.station.position.x !== void 0 && l.station.position.y !== void 0 && l.station.position.z !== void 0 && (s += l.station.position.x, i += l.station.position.y, o += l.station.position.z, n++);
  return n === 0 ? null : new H(s / n, i / n, o / n);
}
class xt extends R {
  constructor() {
    super(...arguments), this.idKey = "modelId";
  }
  async cleanup() {
    await Promise.all(this.items().map((t) => this.unloadModel(t[this.idKey])));
  }
  /*
   * Returns an appropriate model name for the given id.
   *
   * Internally Web3d checks whether a model name ends with .gltf or .glb
   * to determine what the nature of the provided ArrayBuffer is.
   *
   * This function returns the provided id, ensuring that it ends with .gltf.
   */
  getGltfModelName(t) {
    return t.endsWith(".gltf") || t.endsWith(".glb") ? t : `${t}.gltf`;
  }
  async loadModel(t) {
    const s = this.viewer.getModel(this.getGltfModelName(t.id));
    if (s)
      return Promise.resolve(s);
    const i = await this.viewer.load(t.glb, {
      modelId: this.getGltfModelName(t.id),
      transform: t.transform
    });
    if (!this.addItem(i))
      throw new Error("GLTF/GLB model already added!");
    return t.fitToView && await this.viewer.camera.fitToView(i.modelId), i;
  }
  async unloadModel(t) {
    const s = this.getGltfModelName(t), i = this.viewer.getModel(s);
    i != null && (await this.viewer.unload(i.modelId, {
      fitToView: !1
    }), this.removeItem(i));
  }
}
class Ot extends R {
  constructor(t, s) {
    super(t), this.idKey = "modelId", this.isReady = null, this.isReady = new Promise((i) => {
      J(s.csib, s.geoDataFiles).then(
        (o) => {
          this.setSceneProjection({
            ...o,
            geoDataFiles: s.geoDataFiles
          }), i();
        }
      );
    });
  }
  async cleanup() {
    await Promise.all(this.items().map((t) => this.unloadModel(t[this.idKey])));
  }
  get plugin() {
    const t = this.viewer.plugins.get(k);
    if (!t)
      throw new Error("QuantizedMeshPlugin is not available on the viewer");
    return t;
  }
  setDecodeWorkerUrl(t) {
    this.plugin.setDecodeWorkerUrl(t);
  }
  setSceneProjection(t) {
    t.tglDef && "geoDataFiles" in t && (this.plugin.setSceneProjection(t), this.plugin.initTglTransforms());
  }
  async loadModel(t) {
    await this.isReady;
    const s = this.viewer.getModel(t.modelId);
    if (s)
      return Promise.resolve(s);
    const i = this.plugin.load(t);
    if (!this.addItem(i))
      throw new Error("Quantized Mesh model already added!");
    return i;
  }
  getTileCoordsFromLatLon(t, s, i) {
    return this.plugin.getTileCoordinateFromCartographic(
      { x: s, y: t },
      i,
      !0
    );
  }
  async unloadModel(t) {
    const s = this.viewer.getModel(t);
    s != null && (await this.viewer.unload(s.modelId, {
      fitToView: !1
    }), this.removeItem(s));
  }
}
function Dt(e) {
  return (e == null ? void 0 : e.entityType) === "compoundCurve";
}
function _t(e) {
  return (e == null ? void 0 : e.entityType) === "polyline";
}
function Ft(e) {
  return (e == null ? void 0 : e.entityType) === "point";
}
function Vt(e) {
  return (e == null ? void 0 : e.entityType) === "surface";
}
const vt = 6;
class Yt extends L {
  constructor(t) {
    super(), this.idKey = "stylingType", this.classifications = M(() => ((t == null ? void 0 : t()) ?? []).map((i) => ({
      ...i,
      color: "#" + this.removeAlpha(i.color)
    }))), this.pointCloudStyling = M(() => {
      const s = this.items();
      return s.length === 0 ? x : s[0];
    }), V(
      tt(this.classifications, (s) => {
        const i = s.map((n) => ({
          color: n.color,
          visibility: n.visible
        })), o = this.pointCloudStyling();
        this.setPointCloudStyling({
          ...o,
          classification: {
            classDefinitions: i
          }
        });
      })
    ), this.setPointCloudStyling(x);
  }
  cleanup() {
    return Promise.resolve(void 0);
  }
  setPointCloudStyling(t) {
    this.setItems([{ ...t }]);
  }
  removeAlpha(t) {
    return t.substring(0, vt);
  }
}
export {
  Zt as DEFAULT_WEB3D_TOOL,
  Ut as DesignPackageProvider,
  xt as GltfProvider,
  Gt as MapIconsProvider,
  Lt as MarkupsProvider,
  zt as MeasurementsProvider,
  At as PointCloudProvider,
  Yt as PointCloudStylingProvider,
  Wt as ProviderBase,
  Ot as QuantizedMeshProvider,
  L as SharedProviderBase,
  R as SingleProviderBase,
  $t as SnapType,
  Rt as StationsProvider,
  Kt as TileMapProvider,
  Qt as TrimBimProvider,
  It as ViewsProvider,
  jt as WEBMERCATOR_PROJECTION,
  qt as Web3dTool,
  dt as addConnectArrowMarkupToViewer,
  rt as addConnectCloudMarkupToViewer,
  at as addConnectFreelineMarkupToViewer,
  lt as addConnectLineMarkupToViewer,
  ut as addTextMarkupToViewer,
  yt as calculateAverageStationPosition,
  Ht as convertMarkupToMeasurement,
  bt as formatSlopeAngleAsPercentage,
  Mt as formatSlopeAngleAsRatio,
  Jt as getLabelFromMarkup,
  kt as getTrbModelId,
  te as getTrbModelName,
  St as isAlignmentMeasurement,
  wt as isAngleMeasurement,
  Dt as isCompoundCurveEntity,
  Tt as isLineMeasurement,
  Ft as isPointEntity,
  Pt as isPointMeasurement,
  _t as isPolylineEntity,
  Et as isPolylineMeasurement,
  Nt as isPositioningDataInSync,
  Vt as isSurfaceEntity,
  ee as pointPositionFormatter,
  ct as processConnectMarkup,
  se as processMarkup,
  ie as renderedDesignPackageLayers,
  oe as selectedProperties,
  ne as selectedTrbLayers,
  re as setRenderedDesignPackageLayers,
  ae as setSelectedProperties,
  le as setSelectedTrbLayers,
  pt as transformConnectMarkupToMarkup,
  de as transformTcMarkupToMeasurement
};
