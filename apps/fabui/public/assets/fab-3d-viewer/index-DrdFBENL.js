import { r as L, S as b, c as F, a as X, I as Z, b as B, d as g, e as w, $ as U, C as G, H as z, o as W, f as $, O as K, g as Q, h as j, P, i as v, j as A, k as x, l as C, m as N, q as H, n as Y, V as M, p as E, J as q, s as J, Q as k, t as R, u as tt } from "./index-BIuHaCVz.js";
import { E as Bt, _ as Ut, L as Gt, M as zt, F as Wt, A as $t, G as Kt, T as Qt, K as jt, W as Ht, w as qt, v as Jt, D as kt, B as te, z as ee, x as ie, N as se, Y as oe, U as ne, R as re, Z as ae, X as le, y as de } from "./index-BIuHaCVz.js";
const et = 1e-6, I = (i, t) => Math.abs(i - t) < et;
function it(i, t) {
  return i == null && t == null ? !0 : i !== null && t !== null && i.length === t.length && i.every(
    (e, s) => I(e, t[s])
  );
}
function st(i, t) {
  return !i || !t ? !1 : "z" in i ? I(i.x, t.x) && I(i.y, t.y) && I(i.z, t.z) : I(i.x, t.x) && I(i.y, t.y);
}
function ot(i) {
  if (i < 2)
    return [];
  const t = [];
  for (let p = 0; p < i; p++) {
    const r = Math.floor(p / (i - 1) * 255), u = 0, d = r, a = 255 - r;
    t.push(L({ r: u, g: d, b: a }));
  }
  const e = [];
  for (let p = 0; p < i; p++) {
    const r = Math.floor(p / (i - 1) * 255), u = r, d = 255 - r;
    e.push(L({ r: u, g: d, b: 0 }));
  }
  const s = L({ r: 0, g: 0, b: 0 }), o = 0.01, n = 0.5, l = n - o / 2, c = n + o / 2, h = n / t.length, f = [];
  return t.forEach((p, r) => {
    const u = r * h, d = r === t.length - 1 ? l : (r + 1) * h;
    f.push([u, p], [d, p]);
  }), f.push([l, s], [c, s]), e.forEach((p, r) => {
    const u = r === 0 ? c : n + r * h, d = n + (r + 1) * h;
    f.push([u, p], [Math.min(1, d), p]);
  }), f;
}
const D = (i) => [
  "measure",
  // Point measurement
  "measure_with_pick",
  // Line measurement
  "angle"
  // Angle measurement
].includes(i.type);
class Ct extends b {
  constructor(t, e, s, o, n, l) {
    super(), this.measurementsProvider = e, this.markupsProvider = s, this.loadExclusiveModels = o, this.loadExclusivePointClouds = n, this.scanDataApi = l, this.idKey = "id";
    const [c, h] = F(null);
    this.positionData = c, this.setPositionData = h, this.setItems(t);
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
  async loadView(t, e) {
    this.handleModels(t), await this.handlePointClouds(t, e), this.handleMarkups(t), this.handleCamera(t);
  }
  handleModels(t) {
    if (this.loadExclusiveModels) {
      const e = (t.files || []).filter(
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- array can contain null/undefined values that need filtering
        (s) => s != null && s !== ""
      );
      this.loadExclusiveModels(e);
    }
  }
  handleCamera(t) {
    const { position: e, quaternion: s, fieldOfView: o } = X(t.camera, !1);
    if (!e || !s) {
      console.error("Cannot set camera position: missing data");
      return;
    }
    const n = {
      cameraPosition: e,
      targetPosition: null,
      quaternion: [s.x, s.y, s.z, s.w],
      fov: o ?? null
    };
    this.updatePosition(n);
  }
  handleMarkups(t) {
    if (this.measurementsProvider.removeAllMeasurements(), this.markupsProvider.removeAllMarkups(), !t.markups || t.markups.length === 0)
      return;
    const e = t.markups.filter(D), s = t.markups.filter((o) => !D(o));
    this.measurementsProvider.loadMeasurementsForConnectView(e), this.markupsProvider.loadMarkupsForConnectView(s);
  }
  async handlePointClouds(t, e) {
    var s;
    if (!(!this.loadExclusivePointClouds || !this.scanDataApi || !t.projectId))
      try {
        const n = (s = (await this.scanDataApi.getSetting(
          e,
          t.projectId,
          `view_${t.id}`
        )).data) == null ? void 0 : s.scans;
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
const nt = 100, _ = 1e3, It = (i) => i.type === "point", Tt = (i) => i.type === "line", wt = (i) => i.type === "angle", St = (i) => i.type === "alignment", Mt = (i) => i.type === "polyline";
function Et(i, t) {
  return `-${(nt * i / t).toFixed(1)} %`;
}
function bt(i, t) {
  let e = t / i;
  return isNaN(e) ? "invalid" : i === 0 ? "1:∞" : (e = Math.round(e * _) / _, `1 : ${e.toString()}`);
}
const O = 1e3, V = 2, T = { r: 255, g: 0, b: 255 };
function rt(i, t) {
  return t.tools.get(Z).add(
    {
      point: g(
        i.positionX,
        i.positionY,
        i.positionZ
      ),
      normal: B(
        i.planeA,
        i.planeB,
        i.planeC
      )
    },
    i.width / O / V,
    // Convert diameter (mm) to radius (meters)
    i.height / O / V,
    // Convert diameter (mm) to radius (meters)
    w(i.color ?? T)
  );
}
function at(i, t, e) {
  const s = [];
  for (const o of i.lines)
    s.push(
      g(
        o.positionX,
        o.positionY,
        o.positionZ
      )
    ), s.push(
      g(
        o.position2X,
        o.position2Y,
        o.position2Z
      )
    );
  return t.tools.get(U).add(s, w(i.color ?? T), e);
}
function lt(i, t, e) {
  return t.tools.get(G).add(
    {
      point: g(
        i.positionX,
        i.positionY,
        i.positionZ
      )
    },
    {
      point: g(
        i.position2X,
        i.position2Y,
        i.position2Z
      )
    },
    w(i.color ?? T),
    e
  );
}
function dt(i, t, e) {
  return t.tools.get(z).add(
    {
      point: g(
        i.positionX,
        i.positionY,
        i.positionZ
      )
    },
    {
      point: g(
        i.position2X,
        i.position2Y,
        i.position2Z
      )
    },
    w(i.color ?? T),
    e
  );
}
function ut(i, t, e) {
  return t.tools.get(W).add(
    {
      point: g(
        i.position2X,
        i.position2Y,
        i.position2Z
      )
    },
    {
      point: g(
        i.positionX,
        i.positionY,
        i.positionZ
      )
    },
    w(i.color ?? T),
    i.text,
    e
  );
}
function ct(i) {
  switch (i.type) {
    case "cloud":
      return i;
    case "text":
      return i;
    case "line":
      return i;
    case "arrow":
      return i;
    case "redlines":
      return i;
    default:
      return console.warn(`Markup type '${i.type}' is not supported`), null;
  }
}
function pt(i) {
  if (!i.markupId)
    return null;
  const e = {
    id: i.markupId,
    viewerMarkups: [],
    color: i.color ? {
      r: i.color.r,
      g: i.color.g,
      b: i.color.b
    } : { ...T }
  };
  switch (i.type) {
    case "cloud":
      return {
        ...e,
        type: "cloud",
        positionX: i.positionX,
        positionY: i.positionY,
        positionZ: i.positionZ,
        planeA: i.planeA,
        planeB: i.planeB,
        planeC: i.planeC,
        planeD: i.planeD,
        width: i.width,
        height: i.height
      };
    case "text":
      return {
        ...e,
        type: "text",
        positionX: i.positionX,
        positionY: i.positionY,
        positionZ: i.positionZ,
        position2X: i.position2X,
        position2Y: i.position2Y,
        position2Z: i.position2Z,
        text: i.text,
        screenSpaceDistance: i.screenSpaceDistance,
        width: i.width
      };
    case "line":
      return {
        ...e,
        type: "line",
        positionX: i.positionX,
        positionY: i.positionY,
        positionZ: i.positionZ,
        position2X: i.position2X,
        position2Y: i.position2Y,
        position2Z: i.position2Z
      };
    case "arrow":
      return {
        ...e,
        type: "arrow",
        positionX: i.positionX,
        positionY: i.positionY,
        positionZ: i.positionZ,
        position2X: i.position2X,
        position2Y: i.position2Y,
        position2Z: i.position2Z
      };
    case "redlines":
      return !i.lines || i.lines.length === 0 ? null : {
        ...e,
        type: "redlines",
        lines: i.lines,
        camera: i.camera
      };
    default:
      return null;
  }
}
class Lt extends b {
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
    const e = [];
    for (const s of t) {
      const o = ct(s);
      if (o) {
        const n = pt(o);
        n && e.push(n);
      }
    }
    for (const s of this.viewers())
      for (const o of e)
        try {
          switch (o.type) {
            case "cloud":
              o.viewerMarkups.push(
                rt(o, s)
              );
              break;
            case "line":
              o.viewerMarkups.push(
                lt(o, s)
              );
              break;
            case "arrow":
              o.viewerMarkups.push(
                dt(o, s)
              );
              break;
            case "text":
              o.viewerMarkups.push(ut(o, s));
              break;
            case "redlines":
              o.viewerMarkups.push(
                at(o, s)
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
    this.setItems(e);
  }
  /**
   * Remove all markups from viewers and clear internal state.
   */
  removeAllMarkups() {
    const t = this.items().flatMap(
      (e) => e.viewerMarkups.map((s) => s.id)
    );
    this.setItems([]);
    for (const e of this.viewers()) {
      const s = e.plugins.get(K);
      s && t.length > 0 && s.removeById(t);
    }
  }
}
const ht = (i, t) => {
  let e;
  const s = () => clearTimeout(e);
  return Q() && j(s), Object.assign((...n) => {
    e !== void 0 && s(), e = setTimeout(() => i(...n), t);
  }, { clear: s });
};
class ft {
  constructor(t) {
    this.potreeManager = t, this.stylingTypeMap = {
      [v.Classification]: P.CLASSIFICATION,
      [v.Clearance]: P.CLEARANCE,
      [v.Elevation]: P.ELEVATION,
      [v.Intensity]: P.INTENSITY,
      [v.Rgb]: P.RGB
    }, this.pointShapeMap = {
      [x.Circle]: A.CIRCLE,
      [x.Square]: A.SQUARE,
      [x.Paraboloide]: A.PARABOLOID
    };
  }
  /**
   * Applies point cloud styling to a specific model.
   * @param model - The PotreeManagerModel to apply styling to
   * @param styling - The point cloud styling configuration
   */
  applyModelStyling(t, e) {
    this.applyStylingType(t, e), this.applyClassification(t, e.classification), this.applyClearance(t, e.clearance), this.applyElevation(t, e.elevation), this.applyIntensity(t, e.intensity), this.applyPoint(t, e.point);
  }
  /**
   * Applies global styling settings to the PotreeManager plugin.
   * @param styling - The point cloud styling configuration
   */
  applyGlobalStyling(t) {
    this.applyEyeDomeLighting(this.potreeManager, t.eyeDomeLighting);
  }
  applyStylingType(t, e) {
    var o, n;
    const s = e.stylingType ?? v.Rgb;
    if (s === v.Classification && ((o = e.intensity) != null && o.blendIntensity)) {
      t.pointColorType = P.INTENSITY_CLASSIFICATION;
      return;
    }
    if (s === v.Rgb && ((n = e.intensity) != null && n.blendIntensity)) {
      t.pointColorType = P.INTENSITY;
      return;
    }
    t.pointColorType = this.stylingTypeMap[s];
  }
  applyClassification(t, e) {
    e != null && e.classDefinitions && (t.setClassificationColors(
      e.classDefinitions.map((s) => C(s.color))
    ), t.setClassificationVisibility(
      e.classDefinitions.map((s) => s.visibility)
    ));
  }
  applyClearance(t, e) {
    if (e) {
      if (e.bands) {
        const s = e.bands.map((n) => n.start), o = e.bands.slice(0, -1).map((n) => C(n.color));
        t.setClearanceBands(s, o);
      }
      e.defaultColor !== void 0 && (t.defaultClearanceColor = C(e.defaultColor)), e.defaultTransparent !== void 0 && (t.defaultClearanceTransparent = e.defaultTransparent);
    }
  }
  applyElevation(t, e) {
    if (!e) return;
    const s = e.reference ?? 0, o = e.offset ?? 0, n = e.bandCount ?? 1, c = (e.tolerance ?? 1) / n * (n + 1);
    t.elevationRange.x = s + o - c, t.elevationRange.y = s + o + c;
    const h = ot(n + 1);
    t.setElevationColors(
      h.map(([f, p]) => [f, C(p)])
    );
  }
  applyEyeDomeLighting(t, e) {
    e && (e.enabled !== void 0 && (t.eyeDomeLightingEnabled = e.enabled), e.radius !== void 0 && (t.eyeDomeLightingRadius = e.radius), e.strength !== void 0 && (t.eyeDomeLightingStrength = e.strength));
  }
  applyIntensity(t, e) {
    if (e && e.gradient) {
      const s = [];
      s.push([0, C(e.gradient.startColor)]), s.push([
        e.gradient.offset,
        C(e.gradient.endColor)
      ]), t.setIntensityColors(s);
    }
  }
  applyPoint(t, e) {
    e && (e.budget !== void 0 && (t.pointBudget = e.budget), e.densityBias !== void 0 && (t.pointDensityBias = e.densityBias), e.size !== void 0 && (t.pointSize = e.size), e.shape !== void 0 && (t.pointShape = this.pointShapeMap[e.shape]), e.sizeAttenuation !== void 0 && (t.sizeAttenuation = e.sizeAttenuation));
  }
}
const mt = 16;
class At extends N {
  constructor(t, e) {
    super(t), this.stylingProvider = e, this.idKey = "modelId", this.debouncedApplyStyling = ht(
      (o) => {
        const n = this.viewer.getModels(M);
        for (const l of n)
          this.stylingRenderer.applyModelStyling(l, o);
        this.stylingRenderer.applyGlobalStyling(o);
      },
      mt
    );
    const s = this.viewer.plugins.get(H);
    if (!s)
      throw new Error("PotreeManagerPlugin is not available on the viewer");
    this.potreeManager = s, this.stylingRenderer = new ft(s), this.stylingProvider && Y(() => {
      const o = this.stylingProvider.pointCloudStyling();
      this.debouncedApplyStyling(o);
    });
  }
  cleanup() {
    return Promise.resolve(void 0);
  }
  async loadPointCloud(t, e, s, o) {
    if (this.isItemLoaded(e)())
      return this.viewer.getModel(
        e,
        M
      );
    if (this.isItemLoading(e)())
      return null;
    this.addToLoadingSet(e);
    try {
      const l = await this.potreeManager.load(t, {
        modelId: e,
        fitToView: !1
      }), c = l;
      return c.csib = o, this.addItem(l) ? (this.stylingProvider && this.stylingRenderer.applyModelStyling(
        l,
        this.stylingProvider.pointCloudStyling()
      ), s && await this.viewer.camera.fitToView(l.modelId), l) : Promise.resolve(null);
    } finally {
      this.removeFromLoadingSet(e);
    }
  }
  async unloadPointCloud(t) {
    const e = this.viewer.getModel(t, M);
    e != null && (await this.viewer.unload(t, {
      fitToView: !1
    }), this.removeItem(e), this.removeFromLoadingSet(t));
  }
  async unloadPointClouds() {
    const t = this.viewer.getModels(M).map((e) => this.unloadPointCloud(e.modelId));
    await Promise.all(t);
  }
}
function xt(i, t) {
  return !i || !t ? !1 : st(i.targetPosition, t.targetPosition) && it(i.quaternion, t.quaternion) && i.fov === t.fov;
}
const gt = 100;
class Nt extends b {
  constructor() {
    super(), this.idKey = "cameraName", this.stationsInfo = E(() => {
      var o;
      const t = this.items();
      if (!t.length)
        return [];
      const e = [], s = t[0].stationList.length;
      for (let n = 0; n < s; n++) {
        const l = t.map((h) => n < h.stationList.length ? h.stationList[n] : null).filter((h) => h !== null), c = yt(
          l
        );
        if (c) {
          const h = ((o = l[0]) == null ? void 0 : o.runId) ?? null;
          e.push({
            position: c,
            runId: h
          });
        }
      }
      return e;
    }), this.stationCount = E(() => {
      const t = this.items();
      return t.length ? t[0].stationList.length : 0;
    });
  }
  addCameraStations(t, e, s) {
    if (s.length === 0)
      return;
    const o = (r) => {
      const u = r.kind === "panorama" ? r.station.captureUtc : r.captureUtc, d = new Date(u).getTime();
      return isNaN(d) ? (/* @__PURE__ */ new Date()).getTime() : d;
    }, n = (r, u) => Math.abs(r - u) < gt;
    s.sort((r, u) => o(r) - o(u));
    const l = this.items(), c = l.findIndex(
      (r) => r.cameraName === t
    ), h = c !== -1 ? (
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
        { cameraName: t, kind: e, stationList: [] }
      ]
    );
    if (c !== -1) {
      const r = l[c];
      if (r.kind === "panorama" && e === "panorama") {
        const u = new Set(
          r.stationList.filter((a) => a !== null).map((a) => a.station.id)
        ), d = s.filter(
          (a) => !u.has(a.station.id)
        );
        if (d.length === 0)
          return;
        s = d;
      } else if (r.kind === "planar" && e === "planar") {
        const u = new Set(
          r.stationList.filter((a) => a !== null).map((a) => `${String(a.runId)}_${String(a.captureUtc)}`)
        ), d = s.filter(
          (a) => !u.has(
            `${String(a.runId)}_${String(a.captureUtc)}`
          )
        );
        if (d.length === 0)
          return;
        s = d;
      } else if (r.kind !== e)
        return;
    }
    const f = (() => {
      const r = l.map((d) => ({
        ...d,
        stationList: d.stationList.filter((a) => a != null)
      })), u = e === "panorama" ? {
        cameraName: t,
        kind: e,
        stationList: s.slice().map((d) => d)
      } : {
        cameraName: t,
        kind: e,
        stationList: s.slice().map((d) => d)
      };
      if (c !== -1) {
        const d = r[c];
        return d.kind === "panorama" && e === "panorama" ? r[c] = {
          ...d,
          stationList: [
            ...d.stationList,
            ...u.stationList
          ]
        } : d.kind === "planar" && e === "planar" && (r[c] = {
          ...d,
          stationList: [
            ...d.stationList,
            ...u.stationList
          ]
        }), r;
      } else
        return [...r, u];
    })(), p = {};
    for (const r of f)
      p[r.cameraName] = 0;
    for (; ; ) {
      let r = null, u = null;
      for (const a of f) {
        const m = p[a.cameraName];
        if (m < a.stationList.length) {
          const y = a.stationList[m];
          if (y) {
            const S = o(y);
            (r === null || S < r) && (r = S, u = a);
          }
        }
      }
      if (r === null || u === null)
        break;
      const d = [];
      for (const a of f) {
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
        const y = a.stationList[m];
        if (y) {
          const S = o(y);
          n(S, r) && (d.push({
            camera: a.cameraName,
            station: y
          }), p[a.cameraName]++);
        }
      }
      for (const a of h) {
        const m = d.find(
          (y) => y.camera === a.cameraName
        );
        m ? (a.kind, a.stationList.push(
          m.station
        )) : (a.kind, a.stationList.push(null));
      }
    }
    this.setItems(h);
  }
  removeStations(t) {
    const e = this.getById(t);
    e && this.removeItem(e);
  }
  removeAllStationsForRuns(t) {
    const s = this.items().map((o) => o.kind === "panorama" ? {
      ...o,
      stationList: o.stationList.filter((n) => n === null ? !1 : !t.includes(n.runId))
    } : {
      ...o,
      stationList: o.stationList.filter((n) => n === null ? !1 : !t.includes(n.runId))
    });
    s.every((o) => o.stationList.length === 0) ? this.removeAllStations() : this.setItems(s);
  }
  removeAllStations() {
    this.setItems([]);
  }
  cleanup() {
    return this.removeAllStations(), Promise.resolve(void 0);
  }
}
function yt(i) {
  const t = i.filter((l) => l !== null).map((l) => l);
  if (t.length === 0)
    return null;
  let e = 0, s = 0, o = 0, n = 0;
  for (const l of t)
    l.station.position.x !== void 0 && l.station.position.y !== void 0 && l.station.position.z !== void 0 && (e += l.station.position.x, s += l.station.position.y, o += l.station.position.z, n++);
  return n === 0 ? null : new q(e / n, s / n, o / n);
}
class Rt extends N {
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
    const e = this.viewer.getModel(this.getGltfModelName(t.id));
    if (e)
      return Promise.resolve(e);
    const s = await this.viewer.load(t.glb, {
      modelId: this.getGltfModelName(t.id),
      transform: t.transform
    });
    if (!this.addItem(s))
      throw new Error("GLTF/GLB model already added!");
    return t.fitToView && await this.viewer.camera.fitToView(s.modelId), s;
  }
  async unloadModel(t) {
    const e = this.getGltfModelName(t), s = this.viewer.getModel(e);
    s != null && (await this.viewer.unload(s.modelId, {
      fitToView: !1
    }), this.removeItem(s));
  }
}
class Dt extends N {
  constructor(t, e) {
    super(t), this.idKey = "modelId", this.isReady = null, this.isReady = new Promise((s) => {
      J(e.csib, e.geoDataFiles).then(
        (o) => {
          this.setSceneProjection({
            ...o,
            geoDataFiles: e.geoDataFiles
          }), s();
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
    const e = this.viewer.getModel(t.modelId);
    if (e)
      return Promise.resolve(e);
    const s = this.plugin.load(t);
    if (!this.addItem(s))
      throw new Error("Quantized Mesh model already added!");
    return s;
  }
  getTileCoordsFromLatLon(t, e, s) {
    return this.plugin.getTileCoordinateFromCartographic(
      { x: e, y: t },
      s,
      !0
    );
  }
  async unloadModel(t) {
    const e = this.viewer.getModel(t);
    e != null && (await this.viewer.unload(e.modelId, {
      fitToView: !1
    }), this.removeItem(e));
  }
}
function _t(i) {
  return (i == null ? void 0 : i.entityType) === "compoundCurve";
}
function Ot(i) {
  return (i == null ? void 0 : i.entityType) === "polyline";
}
function Vt(i) {
  return (i == null ? void 0 : i.entityType) === "point";
}
function Yt(i) {
  return (i == null ? void 0 : i.entityType) === "surface";
}
const vt = 6;
class Ft extends b {
  constructor(t) {
    super(), this.idKey = "stylingType", this.classifications = E(() => ((t == null ? void 0 : t()) ?? []).map((s) => ({
      ...s,
      color: "#" + this.removeAlpha(s.color)
    }))), this.pointCloudStyling = E(() => {
      const e = this.items();
      return e.length === 0 ? R : e[0];
    }), Y(
      tt(this.classifications, (e) => {
        const s = e.map((n) => ({
          color: n.color,
          visibility: n.visible
        })), o = this.pointCloudStyling();
        this.setPointCloudStyling({
          ...o,
          classification: {
            classDefinitions: s
          }
        });
      })
    ), this.setPointCloudStyling(R);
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
  Bt as DEFAULT_WEB3D_TOOL,
  Ut as DesignPackageProvider,
  Rt as GltfProvider,
  Gt as MapIconsProvider,
  Lt as MarkupsProvider,
  zt as MeasurementsProvider,
  At as PointCloudProvider,
  Ft as PointCloudStylingProvider,
  Wt as ProviderBase,
  Dt as QuantizedMeshProvider,
  b as SharedProviderBase,
  N as SingleProviderBase,
  $t as SnapType,
  Nt as StationsProvider,
  Kt as TileMapProvider,
  Qt as TrimBimProvider,
  Ct as ViewsProvider,
  jt as WEBMERCATOR_PROJECTION,
  Ht as Web3dTool,
  dt as addConnectArrowMarkupToViewer,
  rt as addConnectCloudMarkupToViewer,
  at as addConnectFreelineMarkupToViewer,
  lt as addConnectLineMarkupToViewer,
  ut as addTextMarkupToViewer,
  yt as calculateAverageStationPosition,
  qt as convertMarkupToMeasurement,
  Et as formatSlopeAngleAsPercentage,
  bt as formatSlopeAngleAsRatio,
  Jt as getLabelFromMarkup,
  kt as getTrbModelId,
  te as getTrbModelName,
  St as isAlignmentMeasurement,
  wt as isAngleMeasurement,
  _t as isCompoundCurveEntity,
  Tt as isLineMeasurement,
  Vt as isPointEntity,
  It as isPointMeasurement,
  Ot as isPolylineEntity,
  Mt as isPolylineMeasurement,
  xt as isPositioningDataInSync,
  Yt as isSurfaceEntity,
  ee as pointPositionFormatter,
  ct as processConnectMarkup,
  ie as processMarkup,
  se as renderedDesignPackageLayers,
  oe as selectedProperties,
  ne as selectedTrbLayers,
  re as setRenderedDesignPackageLayers,
  ae as setSelectedProperties,
  le as setSelectedTrbLayers,
  pt as transformConnectMarkupToMarkup,
  de as transformTcMarkupToMeasurement
};
