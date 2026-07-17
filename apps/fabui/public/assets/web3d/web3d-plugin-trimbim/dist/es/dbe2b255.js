const e = new Int32Array(2),
  n = new Float32Array(e.buffer),
  t = new Float64Array(e.buffer),
  i = 1 === new Uint16Array(new Uint8Array([1, 0]).buffer)[0];
var a, o, r, l, s, d, u, S, c, g, C, m, B, L, h, I, f, T;
(!(function (e) {
  ((e[(e.UTF8_BYTES = 1)] = 'UTF8_BYTES'), (e[(e.UTF16_STRING = 2)] = 'UTF16_STRING'));
})(a || (a = {})),
  (function (e) {
    ((e[(e.Invalid = 0)] = 'Invalid'),
      (e[(e.BiquadraticParabola = 1)] = 'BiquadraticParabola'),
      (e[(e.BlossCurve = 2)] = 'BlossCurve'),
      (e[(e.ClothoidCurve = 3)] = 'ClothoidCurve'),
      (e[(e.CosineCurve = 4)] = 'CosineCurve'),
      (e[(e.CubicParabola = 5)] = 'CubicParabola'),
      (e[(e.SineCurve = 6)] = 'SineCurve'));
  })(o || (o = {})),
  (function (e) {
    ((e[(e.Invalid = 0)] = 'Invalid'),
      (e[(e.LeftTop = 1)] = 'LeftTop'),
      (e[(e.LeftCenter = 2)] = 'LeftCenter'),
      (e[(e.LeftBottom = 3)] = 'LeftBottom'),
      (e[(e.CenterTop = 4)] = 'CenterTop'),
      (e[(e.CenterCenter = 5)] = 'CenterCenter'),
      (e[(e.CenterBottom = 6)] = 'CenterBottom'),
      (e[(e.RightTop = 7)] = 'RightTop'),
      (e[(e.RightCenter = 8)] = 'RightCenter'),
      (e[(e.RightBottom = 9)] = 'RightBottom'),
      (e[(e.LeftBaseLine = 10)] = 'LeftBaseLine'),
      (e[(e.CenterBaseLine = 11)] = 'CenterBaseLine'),
      (e[(e.RightBaseLine = 12)] = 'RightBaseLine'),
      (e[(e.LeftBottomBaseLine = 13)] = 'LeftBottomBaseLine'),
      (e[(e.CenterBottomBaseLine = 14)] = 'CenterBottomBaseLine'),
      (e[(e.RightBottomBaseLine = 15)] = 'RightBottomBaseLine'));
  })(r || (r = {})),
  (function (e) {
    ((e[(e.None = 0)] = 'None'),
      (e[(e.Normal = 1)] = 'Normal'),
      (e[(e.Round = 2)] = 'Round'),
      (e[(e.Countersunk = 3)] = 'Countersunk'),
      (e[(e.Stud = 4)] = 'Stud'));
  })(l || (l = {})),
  (function (e) {
    ((e[(e.None = 0)] = 'None'),
      (e[(e.BRep = 1)] = 'BRep'),
      (e[(e.TriangleMesh = 2)] = 'TriangleMesh'),
      (e[(e.TriangleMesh8 = 3)] = 'TriangleMesh8'),
      (e[(e.SweptDiskSolid = 4)] = 'SweptDiskSolid'),
      (e[(e.GraphicsContainer = 5)] = 'GraphicsContainer'),
      (e[(e.BRepWithUV = 6)] = 'BRepWithUV'),
      (e[(e.BRepWithNormals = 7)] = 'BRepWithNormals'),
      (e[(e.AlignmentCurve = 8)] = 'AlignmentCurve'),
      (e[(e.GridLineContainer = 9)] = 'GridLineContainer'),
      (e[(e.TexturedTriangleMesh = 10)] = 'TexturedTriangleMesh'),
      (e[(e.TexturedTriangleMesh8 = 11)] = 'TexturedTriangleMesh8'),
      (e[(e.CoordinateGeometryPoint = 12)] = 'CoordinateGeometryPoint'),
      (e[(e.BillboardText = 13)] = 'BillboardText'),
      (e[(e.Billboard = 14)] = 'Billboard'),
      (e[(e.TexturedBillboard = 15)] = 'TexturedBillboard'),
      (e[(e.Bolt = 16)] = 'Bolt'));
  })(s || (s = {})),
  (function (e) {
    ((e[(e.Unknown = 0)] = 'Unknown'),
      (e[(e.SpatialHierarchy = 1)] = 'SpatialHierarchy'),
      (e[(e.SpatialContainment = 2)] = 'SpatialContainment'),
      (e[(e.Containment = 3)] = 'Containment'),
      (e[(e.ElementAssembly = 4)] = 'ElementAssembly'),
      (e[(e.Group = 5)] = 'Group'),
      (e[(e.System = 6)] = 'System'),
      (e[(e.Zone = 7)] = 'Zone'),
      (e[(e.VoidsElement = 8)] = 'VoidsElement'),
      (e[(e.FillsElement = 9)] = 'FillsElement'),
      (e[(e.ConnectsPortToElement = 10)] = 'ConnectsPortToElement'),
      (e[(e.ConnectsPorts = 11)] = 'ConnectsPorts'),
      (e[(e.ServicesBuildings = 12)] = 'ServicesBuildings'),
      (e[(e.Positions = 13)] = 'Positions'));
  })(d || (d = {})),
  (function (e) {
    ((e[(e.Invalid = 0)] = 'Invalid'),
      (e[(e.LineSegment = 1)] = 'LineSegment'),
      (e[(e.CircularArcSegment = 2)] = 'CircularArcSegment'),
      (e[(e.ClothoidalArcSegment = 3)] = 'ClothoidalArcSegment'),
      (e[(e.TransientCurveSegment = 4)] = 'TransientCurveSegment'));
  })(u || (u = {})),
  (function (e) {
    ((e[(e.Guid = 0)] = 'Guid'),
      (e[(e.String = 1)] = 'String'),
      (e[(e.SpatialHash = 2)] = 'SpatialHash'),
      (e[(e.DwgHandle = 3)] = 'DwgHandle'),
      (e[(e.None = 4)] = 'None'));
  })(S || (S = {})),
  (function (e) {
    ((e[(e.Invalid = 0)] = 'Invalid'),
      (e[(e.LeftToRight = 1)] = 'LeftToRight'),
      (e[(e.RightToLeft = 2)] = 'RightToLeft'),
      (e[(e.Vertical = 3)] = 'Vertical'));
  })(c || (c = {})),
  (function (e) {
    ((e[(e.Normal = 0)] = 'Normal'),
      (e[(e.Border = 1)] = 'Border'),
      (e[(e.Center = 2)] = 'Center'),
      (e[(e.DashDot = 3)] = 'DashDot'),
      (e[(e.Dashed = 4)] = 'Dashed'),
      (e[(e.Divide = 5)] = 'Divide'),
      (e[(e.Dot = 6)] = 'Dot'),
      (e[(e.Hidden = 7)] = 'Hidden'),
      (e[(e.ISO02W100 = 8)] = 'ISO02W100'),
      (e[(e.ISO03W100 = 9)] = 'ISO03W100'),
      (e[(e.ISO04W100 = 10)] = 'ISO04W100'),
      (e[(e.ISO05W100 = 11)] = 'ISO05W100'),
      (e[(e.ISO06W100 = 12)] = 'ISO06W100'),
      (e[(e.ISO07W100 = 13)] = 'ISO07W100'),
      (e[(e.ISO08W100 = 14)] = 'ISO08W100'),
      (e[(e.ISO09W100 = 15)] = 'ISO09W100'),
      (e[(e.ISO10W100 = 16)] = 'ISO10W100'),
      (e[(e.ISO11W100 = 17)] = 'ISO11W100'),
      (e[(e.ISO12W100 = 18)] = 'ISO12W100'),
      (e[(e.ISO13W100 = 19)] = 'ISO13W100'),
      (e[(e.ISO14W100 = 20)] = 'ISO14W100'),
      (e[(e.ISO15W100 = 21)] = 'ISO15W100'));
  })(g || (g = {})),
  (function (e) {
    ((e[(e.False = 0)] = 'False'), (e[(e.True = 1)] = 'True'), (e[(e.Unknown = 2)] = 'Unknown'));
  })(C || (C = {})),
  (function (e) {
    ((e[(e.None = 0)] = 'None'), (e[(e.Png = 1)] = 'Png'), (e[(e.JPeg = 2)] = 'JPeg'));
  })(m || (m = {})),
  (function (e) {
    ((e[(e.NoChange = 0)] = 'NoChange'),
      (e[(e.Modified = 1)] = 'Modified'),
      (e[(e.Added = 2)] = 'Added'),
      (e[(e.Deleted = 3)] = 'Deleted'));
  })(B || (B = {})),
  (function (e) {
    ((e[(e.Undefined = 0)] = 'Undefined'),
      (e[(e.ReadWrite = 1)] = 'ReadWrite'),
      (e[(e.ReadOnly = 2)] = 'ReadOnly'),
      (e[(e.Locked = 3)] = 'Locked'),
      (e[(e.ReadWriteLocked = 4)] = 'ReadWriteLocked'),
      (e[(e.ReadOnlyLocked = 5)] = 'ReadOnlyLocked'));
  })(L || (L = {})),
  (function (e) {
    ((e[(e.LengthMeasure = 0)] = 'LengthMeasure'),
      (e[(e.AreaMeasure = 1)] = 'AreaMeasure'),
      (e[(e.VolumeMeasure = 2)] = 'VolumeMeasure'),
      (e[(e.MassMeasure = 3)] = 'MassMeasure'),
      (e[(e.AngleMeasure = 4)] = 'AngleMeasure'),
      (e[(e.StringValue = 5)] = 'StringValue'),
      (e[(e.IntValue = 6)] = 'IntValue'),
      (e[(e.DoubleValue = 7)] = 'DoubleValue'),
      (e[(e.DateTime = 8)] = 'DateTime'),
      (e[(e.Logical = 9)] = 'Logical'),
      (e[(e.Boolean = 10)] = 'Boolean'));
  })(h || (h = {})),
  (function (e) {
    ((e[(e.LineSegment = 0)] = 'LineSegment'), (e[(e.PolyLine = 1)] = 'PolyLine'), (e[(e.Arc = 2)] = 'Arc'));
  })(I || (I = {})),
  (function (e) {
    ((e[(e.Single = 0)] = 'Single'),
      (e[(e.Double = 1)] = 'Double'),
      (e[(e.FrontFace = 2)] = 'FrontFace'),
      (e[(e.BackFace = 3)] = 'BackFace'));
  })(f || (f = {})),
  (function (e) {
    ((e[(e.Invalid = 0)] = 'Invalid'),
      (e[(e.LineSegment = 1)] = 'LineSegment'),
      (e[(e.CircularArcSegment = 2)] = 'CircularArcSegment'),
      (e[(e.ParabolicArcSegment = 3)] = 'ParabolicArcSegment'));
  })(T || (T = {})));
export {
  r as A,
  a as E,
  s as G,
  d as H,
  S as I,
  g as L,
  L as O,
  h as P,
  f as S,
  m as T,
  B as a,
  i as b,
  t as c,
  o as d,
  c as e,
  n as f,
  e as i,
};
//# sourceMappingURL=dbe2b255.js.map
