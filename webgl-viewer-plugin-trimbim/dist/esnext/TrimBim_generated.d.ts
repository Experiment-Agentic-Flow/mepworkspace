import { flatbuffers } from "flatbuffers";
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum Sidedness {
        Single = 0,
        Double = 1,
        FrontFace = 2,
        BackFace = 3
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum LineStyle {
        Normal = 0,
        Border = 1,
        Center = 2,
        DashDot = 3,
        Dashed = 4,
        Divide = 5,
        Dot = 6,
        Hidden = 7,
        ISO02W100 = 8,
        ISO03W100 = 9,
        ISO04W100 = 10,
        ISO05W100 = 11,
        ISO06W100 = 12,
        ISO07W100 = 13,
        ISO08W100 = 14,
        ISO09W100 = 15,
        ISO10W100 = 16,
        ISO11W100 = 17,
        ISO12W100 = 18,
        ISO13W100 = 19,
        ISO14W100 = 20,
        ISO15W100 = 21
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum IdentifierType {
        Guid = 0,
        String = 1,
        SpatialHash = 2,
        DwgHandle = 3,
        None = 4
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum GeometryType {
        None = 0,
        BRep = 1,
        TriangleMesh = 2,
        TriangleMesh8 = 3,
        SweptDiskSolid = 4,
        GraphicsContainer = 5,
        BRepWithUV = 6,
        BRepWithNormals = 7,
        AlignmentCurve = 8,
        GridLineContainer = 9,
        TexturedTriangleMesh = 10,
        TexturedTriangleMesh8 = 11,
        CoordinateGeometryPoint = 12,
        BillboardText = 13,
        Billboard = 14,
        TexturedBillboard = 15,
        Bolt = 16
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum TextureType {
        None = 0,
        Png = 1,
        JPeg = 2
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum SegmentType {
        LineSegment = 0,
        PolyLine = 1,
        Arc = 2
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum HorizontalSegmentType {
        Invalid = 0,
        LineSegment = 1,
        CircularArcSegment = 2,
        ClothoidalArcSegment = 3,
        TransientCurveSegment = 4
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum VerticalSegmentType {
        Invalid = 0,
        LineSegment = 1,
        CircularArcSegment = 2,
        ParabolicArcSegment = 3
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum HorizontalTransitionCurveType {
        Invalid = 0,
        BiquadraticParabola = 1,
        BlossCurve = 2,
        ClothoidCurve = 3,
        CosineCurve = 4,
        CubicParabola = 5,
        SineCurve = 6
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum LayoutType {
        Invalid = 0,
        LeftToRight = 1,
        RightToLeft = 2,
        Vertical = 3
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum AlignmentType {
        Invalid = 0,
        LeftTop = 1,
        LeftCenter = 2,
        LeftBottom = 3,
        CenterTop = 4,
        CenterCenter = 5,
        CenterBottom = 6,
        RightTop = 7,
        RightCenter = 8,
        RightBottom = 9,
        LeftBaseLine = 10,
        CenterBaseLine = 11,
        RightBaseLine = 12,
        LeftBottomBaseLine = 13,
        CenterBottomBaseLine = 14,
        RightBottomBaseLine = 15
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum BoltType {
        None = 0,
        Normal = 1,
        Round = 2,
        Countersunk = 3,
        Stud = 4
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum OwnerHistoryState {
        Undefined = 0,
        ReadWrite = 1,
        ReadOnly = 2,
        Locked = 3,
        ReadWriteLocked = 4,
        ReadOnlyLocked = 5
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum OwnerHistoryChangeAction {
        NoChange = 0,
        Modified = 1,
        Added = 2,
        Deleted = 3
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum PropertyType {
        LengthMeasure = 0,
        AreaMeasure = 1,
        VolumeMeasure = 2,
        MassMeasure = 3,
        AngleMeasure = 4,
        StringValue = 5,
        IntValue = 6,
        DoubleValue = 7,
        DateTime = 8,
        Logical = 9,
        Boolean = 10
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum Logical {
        False = 0,
        True = 1,
        Unknown = 2
    }
}
/**
 * @enum
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    enum HierarchyType {
        Unknown = 0,
        SpatialHierarchy = 1,
        SpatialContainment = 2,
        Containment = 3,
        ElementAssembly = 4,
        Group = 5,
        System = 6,
        Zone = 7
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Vec3f {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Vec3f}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Vec3f;
        /**
         * @returns {number}
         */
        x(): number;
        /**
         * @returns {number}
         */
        y(): number;
        /**
         * @returns {number}
         */
        z(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} x
         * @param {number} y
         * @param {number} z
         * @returns {flatbuffers.Offset}
         */
        static createVec3f(builder: flatbuffers.Builder, x: number, y: number, z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Vec2d {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Vec2d}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Vec2d;
        /**
         * @returns {number}
         */
        x(): number;
        /**
         * @returns {number}
         */
        y(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} x
         * @param {number} y
         * @returns {flatbuffers.Offset}
         */
        static createVec2d(builder: flatbuffers.Builder, x: number, y: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Vec3d {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Vec3d}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Vec3d;
        /**
         * @returns {number}
         */
        x(): number;
        /**
         * @returns {number}
         */
        y(): number;
        /**
         * @returns {number}
         */
        z(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} x
         * @param {number} y
         * @param {number} z
         * @returns {flatbuffers.Offset}
         */
        static createVec3d(builder: flatbuffers.Builder, x: number, y: number, z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class AABB3f {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {AABB3f}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): AABB3f;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        min(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        max(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} min_x
         * @param {number} min_y
         * @param {number} min_z
         * @param {number} max_x
         * @param {number} max_y
         * @param {number} max_z
         * @returns {flatbuffers.Offset}
         */
        static createAABB3f(builder: flatbuffers.Builder, min_x: number, min_y: number, min_z: number, max_x: number, max_y: number, max_z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Placement3 {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Placement3}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Placement3;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3d|null}
         */
        origin(obj?: Trimble.Technology.TrimBim.Fbs.Vec3d): Trimble.Technology.TrimBim.Fbs.Vec3d | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        xAxis(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        yAxis(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} origin_x
         * @param {number} origin_y
         * @param {number} origin_z
         * @param {number} xAxis_x
         * @param {number} xAxis_y
         * @param {number} xAxis_z
         * @param {number} yAxis_x
         * @param {number} yAxis_y
         * @param {number} yAxis_z
         * @returns {flatbuffers.Offset}
         */
        static createPlacement3(builder: flatbuffers.Builder, origin_x: number, origin_y: number, origin_z: number, xAxis_x: number, xAxis_y: number, xAxis_z: number, yAxis_x: number, yAxis_y: number, yAxis_z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Line3f {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Line3f}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Line3f;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        start(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        end(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} start_x
         * @param {number} start_y
         * @param {number} start_z
         * @param {number} end_x
         * @param {number} end_y
         * @param {number} end_z
         * @returns {flatbuffers.Offset}
         */
        static createLine3f(builder: flatbuffers.Builder, start_x: number, start_y: number, start_z: number, end_x: number, end_y: number, end_z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Line3d {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Line3d}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Line3d;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3d|null}
         */
        start(obj?: Trimble.Technology.TrimBim.Fbs.Vec3d): Trimble.Technology.TrimBim.Fbs.Vec3d | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3d|null}
         */
        end(obj?: Trimble.Technology.TrimBim.Fbs.Vec3d): Trimble.Technology.TrimBim.Fbs.Vec3d | null;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} start_x
         * @param {number} start_y
         * @param {number} start_z
         * @param {number} end_x
         * @param {number} end_y
         * @param {number} end_z
         * @returns {flatbuffers.Offset}
         */
        static createLine3d(builder: flatbuffers.Builder, start_x: number, start_y: number, start_z: number, end_x: number, end_y: number, end_z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Polyline3f {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Polyline3f}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Polyline3f;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {Polyline3f=} obj
         * @returns {Polyline3f}
         */
        static getRootAsPolyline3f(bb: flatbuffers.ByteBuffer, obj?: Polyline3f): Polyline3f;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        points(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        pointsLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startPolyline3f(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} pointsOffset
         */
        static addPoints(builder: flatbuffers.Builder, pointsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPointsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endPolyline3f(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Arc3f {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Arc3f}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Arc3f;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        center(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        axis(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        refDirection(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        radius(): number;
        /**
         * @returns {number}
         */
        angle(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} center_x
         * @param {number} center_y
         * @param {number} center_z
         * @param {number} axis_x
         * @param {number} axis_y
         * @param {number} axis_z
         * @param {number} refDirection_x
         * @param {number} refDirection_y
         * @param {number} refDirection_z
         * @param {number} radius
         * @param {number} angle
         * @returns {flatbuffers.Offset}
         */
        static createArc3f(builder: flatbuffers.Builder, center_x: number, center_y: number, center_z: number, axis_x: number, axis_y: number, axis_z: number, refDirection_x: number, refDirection_y: number, refDirection_z: number, radius: number, angle: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Arc3d {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Arc3d}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Arc3d;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3d|null}
         */
        center(obj?: Trimble.Technology.TrimBim.Fbs.Vec3d): Trimble.Technology.TrimBim.Fbs.Vec3d | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3d|null}
         */
        axis(obj?: Trimble.Technology.TrimBim.Fbs.Vec3d): Trimble.Technology.TrimBim.Fbs.Vec3d | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3d|null}
         */
        refDirection(obj?: Trimble.Technology.TrimBim.Fbs.Vec3d): Trimble.Technology.TrimBim.Fbs.Vec3d | null;
        /**
         * @returns {number}
         */
        radius(): number;
        /**
         * @returns {number}
         */
        angle(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} center_x
         * @param {number} center_y
         * @param {number} center_z
         * @param {number} axis_x
         * @param {number} axis_y
         * @param {number} axis_z
         * @param {number} refDirection_x
         * @param {number} refDirection_y
         * @param {number} refDirection_z
         * @param {number} radius
         * @param {number} angle
         * @returns {flatbuffers.Offset}
         */
        static createArc3d(builder: flatbuffers.Builder, center_x: number, center_y: number, center_z: number, axis_x: number, axis_y: number, axis_z: number, refDirection_x: number, refDirection_y: number, refDirection_z: number, radius: number, angle: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Guid {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Guid}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Guid;
        /**
         * @returns {number}
         */
        data1(): number;
        /**
         * @returns {number}
         */
        data2(): number;
        /**
         * @returns {number}
         */
        data3(): number;
        /**
         * @returns {number}
         */
        data41(): number;
        /**
         * @returns {number}
         */
        data42(): number;
        /**
         * @returns {number}
         */
        data43(): number;
        /**
         * @returns {number}
         */
        data44(): number;
        /**
         * @returns {number}
         */
        data45(): number;
        /**
         * @returns {number}
         */
        data46(): number;
        /**
         * @returns {number}
         */
        data47(): number;
        /**
         * @returns {number}
         */
        data48(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} data1
         * @param {number} data2
         * @param {number} data3
         * @param {number} data4_1
         * @param {number} data4_2
         * @param {number} data4_3
         * @param {number} data4_4
         * @param {number} data4_5
         * @param {number} data4_6
         * @param {number} data4_7
         * @param {number} data4_8
         * @returns {flatbuffers.Offset}
         */
        static createGuid(builder: flatbuffers.Builder, data1: number, data2: number, data3: number, data4_1: number, data4_2: number, data4_3: number, data4_4: number, data4_5: number, data4_6: number, data4_7: number, data4_8: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class SpatialHash {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {SpatialHash}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): SpatialHash;
        /**
         * @returns {number}
         */
        x(): number;
        /**
         * @returns {number}
         */
        y(): number;
        /**
         * @returns {number}
         */
        z(): number;
        /**
         * @returns {number}
         */
        d0(): number;
        /**
         * @returns {number}
         */
        d1(): number;
        /**
         * @returns {number}
         */
        d2(): number;
        /**
         * @returns {number}
         */
        d3(): number;
        /**
         * @returns {number}
         */
        d4(): number;
        /**
         * @returns {number}
         */
        d5(): number;
        /**
         * @returns {number}
         */
        d6(): number;
        /**
         * @returns {number}
         */
        d7(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} x
         * @param {number} y
         * @param {number} z
         * @param {number} d0
         * @param {number} d1
         * @param {number} d2
         * @param {number} d3
         * @param {number} d4
         * @param {number} d5
         * @param {number} d6
         * @param {number} d7
         * @returns {flatbuffers.Offset}
         */
        static createSpatialHash(builder: flatbuffers.Builder, x: number, y: number, z: number, d0: number, d1: number, d2: number, d3: number, d4: number, d5: number, d6: number, d7: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class SurfaceMaterial {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {SurfaceMaterial}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): SurfaceMaterial;
        /**
         * @returns {number}
         */
        r(): number;
        /**
         * @returns {number}
         */
        g(): number;
        /**
         * @returns {number}
         */
        b(): number;
        /**
         * @returns {number}
         */
        a(): number;
        /**
         * @returns {number}
         */
        textureId(): number;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.Sidedness}
         */
        sidedness(): Trimble.Technology.TrimBim.Fbs.Sidedness;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.LineStyle}
         */
        lineStyle(): Trimble.Technology.TrimBim.Fbs.LineStyle;
        /**
         * @returns {number}
         */
        metallic(): number;
        /**
         * @returns {number}
         */
        roughness(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} r
         * @param {number} g
         * @param {number} b
         * @param {number} a
         * @param {number} textureId
         * @param {Trimble.Technology.TrimBim.Fbs.Sidedness} sidedness
         * @param {Trimble.Technology.TrimBim.Fbs.LineStyle} lineStyle
         * @param {number} metallic
         * @param {number} roughness
         * @returns {flatbuffers.Offset}
         */
        static createSurfaceMaterial(builder: flatbuffers.Builder, r: number, g: number, b: number, a: number, textureId: number, sidedness: Trimble.Technology.TrimBim.Fbs.Sidedness, lineStyle: Trimble.Technology.TrimBim.Fbs.LineStyle, metallic: number, roughness: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Entity {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Entity}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Entity;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.IdentifierType}
         */
        type(): Trimble.Technology.TrimBim.Fbs.IdentifierType;
        /**
         * @returns {number}
         */
        identifierIndex(): number;
        /**
         * @returns {number}
         */
        classIndex(): number;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Placement3=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Placement3|null}
         */
        globalPlacement(obj?: Trimble.Technology.TrimBim.Fbs.Placement3): Trimble.Technology.TrimBim.Fbs.Placement3 | null;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Trimble.Technology.TrimBim.Fbs.IdentifierType} type
         * @param {number} identifierIndex
         * @param {number} classIndex
         * @param {number} globalPlacement_origin_x
         * @param {number} globalPlacement_origin_y
         * @param {number} globalPlacement_origin_z
         * @param {number} globalPlacement_xAxis_x
         * @param {number} globalPlacement_xAxis_y
         * @param {number} globalPlacement_xAxis_z
         * @param {number} globalPlacement_yAxis_x
         * @param {number} globalPlacement_yAxis_y
         * @param {number} globalPlacement_yAxis_z
         * @returns {flatbuffers.Offset}
         */
        static createEntity(builder: flatbuffers.Builder, type: Trimble.Technology.TrimBim.Fbs.IdentifierType, identifierIndex: number, classIndex: number, globalPlacement_origin_x: number, globalPlacement_origin_y: number, globalPlacement_origin_z: number, globalPlacement_xAxis_x: number, globalPlacement_xAxis_y: number, globalPlacement_xAxis_z: number, globalPlacement_yAxis_x: number, globalPlacement_yAxis_y: number, globalPlacement_yAxis_z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class OuterWire {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {OuterWire}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): OuterWire;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {OuterWire=} obj
         * @returns {OuterWire}
         */
        static getRootAsOuterWire(bb: flatbuffers.ByteBuffer, obj?: OuterWire): OuterWire;
        /**
         * @param {number} index
         * @returns {number}
         */
        vertexIndices(index: number): number | null;
        /**
         * @returns {number}
         */
        vertexIndicesLength(): number;
        /**
         * @returns {Uint16Array}
         */
        vertexIndicesArray(): Uint16Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startOuterWire(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} vertexIndicesOffset
         */
        static addVertexIndices(builder: flatbuffers.Builder, vertexIndicesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createVertexIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVertexIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endOuterWire(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class InnerWire {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {InnerWire}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): InnerWire;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {InnerWire=} obj
         * @returns {InnerWire}
         */
        static getRootAsInnerWire(bb: flatbuffers.ByteBuffer, obj?: InnerWire): InnerWire;
        /**
         * @returns {number}
         */
        outerWire(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        vertexIndices(index: number): number | null;
        /**
         * @returns {number}
         */
        vertexIndicesLength(): number;
        /**
         * @returns {Uint16Array}
         */
        vertexIndicesArray(): Uint16Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startInnerWire(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} outerWire
         */
        static addOuterWire(builder: flatbuffers.Builder, outerWire: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} vertexIndicesOffset
         */
        static addVertexIndices(builder: flatbuffers.Builder, vertexIndicesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createVertexIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVertexIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endInnerWire(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class BRep {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {BRep}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): BRep;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {BRep=} obj
         * @returns {BRep}
         */
        static getRootAsBRep(bb: flatbuffers.ByteBuffer, obj?: BRep): BRep;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.OuterWire=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.OuterWire}
         */
        outerWires(index: number, obj?: Trimble.Technology.TrimBim.Fbs.OuterWire): Trimble.Technology.TrimBim.Fbs.OuterWire | null;
        /**
         * @returns {number}
         */
        outerWiresLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.InnerWire=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.InnerWire}
         */
        innerWires(index: number, obj?: Trimble.Technology.TrimBim.Fbs.InnerWire): Trimble.Technology.TrimBim.Fbs.InnerWire | null;
        /**
         * @returns {number}
         */
        innerWiresLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        vertices(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        verticesLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startBRep(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} outerWiresOffset
         */
        static addOuterWires(builder: flatbuffers.Builder, outerWiresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createOuterWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startOuterWiresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} innerWiresOffset
         */
        static addInnerWires(builder: flatbuffers.Builder, innerWiresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createInnerWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startInnerWiresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} verticesOffset
         */
        static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endBRep(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class UV {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {UV}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): UV;
        /**
         * @returns {number}
         */
        u(): number;
        /**
         * @returns {number}
         */
        v(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} u
         * @param {number} v
         * @returns {flatbuffers.Offset}
         */
        static createUV(builder: flatbuffers.Builder, u: number, v: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class PositionUV {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {PositionUV}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): PositionUV;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        position(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.UV=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.UV|null}
         */
        uv(obj?: Trimble.Technology.TrimBim.Fbs.UV): Trimble.Technology.TrimBim.Fbs.UV | null;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} position_x
         * @param {number} position_y
         * @param {number} position_z
         * @param {number} uv_u
         * @param {number} uv_v
         * @returns {flatbuffers.Offset}
         */
        static createPositionUV(builder: flatbuffers.Builder, position_x: number, position_y: number, position_z: number, uv_u: number, uv_v: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class PositionNormal {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {PositionNormal}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): PositionNormal;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        position(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f|null}
         */
        normal(obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} position_x
         * @param {number} position_y
         * @param {number} position_z
         * @param {number} normal_x
         * @param {number} normal_y
         * @param {number} normal_z
         * @returns {flatbuffers.Offset}
         */
        static createPositionNormal(builder: flatbuffers.Builder, position_x: number, position_y: number, position_z: number, normal_x: number, normal_y: number, normal_z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class BRepWithUV {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {BRepWithUV}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): BRepWithUV;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {BRepWithUV=} obj
         * @returns {BRepWithUV}
         */
        static getRootAsBRepWithUV(bb: flatbuffers.ByteBuffer, obj?: BRepWithUV): BRepWithUV;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.OuterWire=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.OuterWire}
         */
        outerWires(index: number, obj?: Trimble.Technology.TrimBim.Fbs.OuterWire): Trimble.Technology.TrimBim.Fbs.OuterWire | null;
        /**
         * @returns {number}
         */
        outerWiresLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.InnerWire=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.InnerWire}
         */
        innerWires(index: number, obj?: Trimble.Technology.TrimBim.Fbs.InnerWire): Trimble.Technology.TrimBim.Fbs.InnerWire | null;
        /**
         * @returns {number}
         */
        innerWiresLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.PositionUV=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.PositionUV}
         */
        vertices(index: number, obj?: Trimble.Technology.TrimBim.Fbs.PositionUV): Trimble.Technology.TrimBim.Fbs.PositionUV | null;
        /**
         * @returns {number}
         */
        verticesLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startBRepWithUV(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} outerWiresOffset
         */
        static addOuterWires(builder: flatbuffers.Builder, outerWiresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createOuterWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startOuterWiresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} innerWiresOffset
         */
        static addInnerWires(builder: flatbuffers.Builder, innerWiresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createInnerWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startInnerWiresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} verticesOffset
         */
        static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endBRepWithUV(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class BRepWithNormal {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {BRepWithNormal}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): BRepWithNormal;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {BRepWithNormal=} obj
         * @returns {BRepWithNormal}
         */
        static getRootAsBRepWithNormal(bb: flatbuffers.ByteBuffer, obj?: BRepWithNormal): BRepWithNormal;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.OuterWire=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.OuterWire}
         */
        outerWires(index: number, obj?: Trimble.Technology.TrimBim.Fbs.OuterWire): Trimble.Technology.TrimBim.Fbs.OuterWire | null;
        /**
         * @returns {number}
         */
        outerWiresLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.InnerWire=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.InnerWire}
         */
        innerWires(index: number, obj?: Trimble.Technology.TrimBim.Fbs.InnerWire): Trimble.Technology.TrimBim.Fbs.InnerWire | null;
        /**
         * @returns {number}
         */
        innerWiresLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.PositionNormal=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.PositionNormal}
         */
        vertices(index: number, obj?: Trimble.Technology.TrimBim.Fbs.PositionNormal): Trimble.Technology.TrimBim.Fbs.PositionNormal | null;
        /**
         * @returns {number}
         */
        verticesLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startBRepWithNormal(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} outerWiresOffset
         */
        static addOuterWires(builder: flatbuffers.Builder, outerWiresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createOuterWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startOuterWiresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} innerWiresOffset
         */
        static addInnerWires(builder: flatbuffers.Builder, innerWiresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createInnerWiresVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startInnerWiresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} verticesOffset
         */
        static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endBRepWithNormal(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class IndexedVertex {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {IndexedVertex}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): IndexedVertex;
        /**
         * @returns {number}
         */
        positionIndex(): number;
        /**
         * @returns {number}
         */
        normalIndex(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} positionIndex
         * @param {number} normalIndex
         * @returns {flatbuffers.Offset}
         */
        static createIndexedVertex(builder: flatbuffers.Builder, positionIndex: number, normalIndex: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class TriangleMesh {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {TriangleMesh}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): TriangleMesh;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {TriangleMesh=} obj
         * @returns {TriangleMesh}
         */
        static getRootAsTriangleMesh(bb: flatbuffers.ByteBuffer, obj?: TriangleMesh): TriangleMesh;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        positions(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        positionsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        normals(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        normalsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.IndexedVertex=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.IndexedVertex}
         */
        vertices(index: number, obj?: Trimble.Technology.TrimBim.Fbs.IndexedVertex): Trimble.Technology.TrimBim.Fbs.IndexedVertex | null;
        /**
         * @returns {number}
         */
        verticesLength(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        indices(index: number): number | null;
        /**
         * @returns {number}
         */
        indicesLength(): number;
        /**
         * @returns {Uint16Array}
         */
        indicesArray(): Uint16Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startTriangleMesh(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} positionsOffset
         */
        static addPositions(builder: flatbuffers.Builder, positionsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPositionsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} normalsOffset
         */
        static addNormals(builder: flatbuffers.Builder, normalsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startNormalsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} verticesOffset
         */
        static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} indicesOffset
         */
        static addIndices(builder: flatbuffers.Builder, indicesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endTriangleMesh(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class IndexedVertex8 {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {IndexedVertex8}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): IndexedVertex8;
        /**
         * @returns {number}
         */
        positionIndex(): number;
        /**
         * @returns {number}
         */
        normalIndex(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} positionIndex
         * @param {number} normalIndex
         * @returns {flatbuffers.Offset}
         */
        static createIndexedVertex8(builder: flatbuffers.Builder, positionIndex: number, normalIndex: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class TriangleMesh8 {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {TriangleMesh8}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): TriangleMesh8;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {TriangleMesh8=} obj
         * @returns {TriangleMesh8}
         */
        static getRootAsTriangleMesh8(bb: flatbuffers.ByteBuffer, obj?: TriangleMesh8): TriangleMesh8;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        positions(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        positionsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        normals(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        normalsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.IndexedVertex8=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.IndexedVertex8}
         */
        vertices(index: number, obj?: Trimble.Technology.TrimBim.Fbs.IndexedVertex8): Trimble.Technology.TrimBim.Fbs.IndexedVertex8 | null;
        /**
         * @returns {number}
         */
        verticesLength(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        indices(index: number): number | null;
        /**
         * @returns {number}
         */
        indicesLength(): number;
        /**
         * @returns {Uint8Array}
         */
        indicesArray(): Uint8Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startTriangleMesh8(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} positionsOffset
         */
        static addPositions(builder: flatbuffers.Builder, positionsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPositionsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} normalsOffset
         */
        static addNormals(builder: flatbuffers.Builder, normalsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startNormalsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} verticesOffset
         */
        static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} indicesOffset
         */
        static addIndices(builder: flatbuffers.Builder, indicesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endTriangleMesh8(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class TexturedTriangleMesh {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {TexturedTriangleMesh}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): TexturedTriangleMesh;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {TexturedTriangleMesh=} obj
         * @returns {TexturedTriangleMesh}
         */
        static getRootAsTexturedTriangleMesh(bb: flatbuffers.ByteBuffer, obj?: TexturedTriangleMesh): TexturedTriangleMesh;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        positions(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        positionsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        normals(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        normalsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.UV=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.UV}
         */
        uvs(index: number, obj?: Trimble.Technology.TrimBim.Fbs.UV): Trimble.Technology.TrimBim.Fbs.UV | null;
        /**
         * @returns {number}
         */
        uvsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.IndexedVertex=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.IndexedVertex}
         */
        vertices(index: number, obj?: Trimble.Technology.TrimBim.Fbs.IndexedVertex): Trimble.Technology.TrimBim.Fbs.IndexedVertex | null;
        /**
         * @returns {number}
         */
        verticesLength(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        indices(index: number): number | null;
        /**
         * @returns {number}
         */
        indicesLength(): number;
        /**
         * @returns {Uint16Array}
         */
        indicesArray(): Uint16Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startTexturedTriangleMesh(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} positionsOffset
         */
        static addPositions(builder: flatbuffers.Builder, positionsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPositionsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} normalsOffset
         */
        static addNormals(builder: flatbuffers.Builder, normalsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startNormalsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} uvsOffset
         */
        static addUvs(builder: flatbuffers.Builder, uvsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startUvsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} verticesOffset
         */
        static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} indicesOffset
         */
        static addIndices(builder: flatbuffers.Builder, indicesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endTexturedTriangleMesh(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class TexturedTriangleMesh8 {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {TexturedTriangleMesh8}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): TexturedTriangleMesh8;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {TexturedTriangleMesh8=} obj
         * @returns {TexturedTriangleMesh8}
         */
        static getRootAsTexturedTriangleMesh8(bb: flatbuffers.ByteBuffer, obj?: TexturedTriangleMesh8): TexturedTriangleMesh8;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        positions(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        positionsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Vec3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec3f}
         */
        normals(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Vec3f): Trimble.Technology.TrimBim.Fbs.Vec3f | null;
        /**
         * @returns {number}
         */
        normalsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.UV=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.UV}
         */
        uvs(index: number, obj?: Trimble.Technology.TrimBim.Fbs.UV): Trimble.Technology.TrimBim.Fbs.UV | null;
        /**
         * @returns {number}
         */
        uvsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.IndexedVertex8=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.IndexedVertex8}
         */
        vertices(index: number, obj?: Trimble.Technology.TrimBim.Fbs.IndexedVertex8): Trimble.Technology.TrimBim.Fbs.IndexedVertex8 | null;
        /**
         * @returns {number}
         */
        verticesLength(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        indices(index: number): number | null;
        /**
         * @returns {number}
         */
        indicesLength(): number;
        /**
         * @returns {Uint8Array}
         */
        indicesArray(): Uint8Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startTexturedTriangleMesh8(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} positionsOffset
         */
        static addPositions(builder: flatbuffers.Builder, positionsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPositionsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} normalsOffset
         */
        static addNormals(builder: flatbuffers.Builder, normalsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startNormalsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} uvsOffset
         */
        static addUvs(builder: flatbuffers.Builder, uvsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startUvsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} verticesOffset
         */
        static addVertices(builder: flatbuffers.Builder, verticesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVerticesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} indicesOffset
         */
        static addIndices(builder: flatbuffers.Builder, indicesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createIndicesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startIndicesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endTexturedTriangleMesh8(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class GeometryDefinition {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {GeometryDefinition}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): GeometryDefinition;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.GeometryType}
         */
        type(): Trimble.Technology.TrimBim.Fbs.GeometryType;
        /**
         * @returns {number}
         */
        index(): number;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.AABB3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.AABB3f|null}
         */
        boundingBox(obj?: Trimble.Technology.TrimBim.Fbs.AABB3f): Trimble.Technology.TrimBim.Fbs.AABB3f | null;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Trimble.Technology.TrimBim.Fbs.GeometryType} type
         * @param {number} index
         * @param {number} boundingBox_min_x
         * @param {number} boundingBox_min_y
         * @param {number} boundingBox_min_z
         * @param {number} boundingBox_max_x
         * @param {number} boundingBox_max_y
         * @param {number} boundingBox_max_z
         * @returns {flatbuffers.Offset}
         */
        static createGeometryDefinition(builder: flatbuffers.Builder, type: Trimble.Technology.TrimBim.Fbs.GeometryType, index: number, boundingBox_min_x: number, boundingBox_min_y: number, boundingBox_min_z: number, boundingBox_max_x: number, boundingBox_max_y: number, boundingBox_max_z: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class GeometryInstance {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {GeometryInstance}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): GeometryInstance;
        /**
         * @returns {number}
         */
        localPlacementId(): number;
        /**
         * @returns {number}
         */
        entityId(): number;
        /**
         * @returns {number}
         */
        definitionId(): number;
        /**
         * @returns {number}
         */
        surfaceMaterialId(): number;
        /**
         * @returns {number}
         */
        layerId(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} localPlacementId
         * @param {number} entityId
         * @param {number} definitionId
         * @param {number} surfaceMaterialId
         * @param {number} layerId
         * @returns {flatbuffers.Offset}
         */
        static createGeometryInstance(builder: flatbuffers.Builder, localPlacementId: number, entityId: number, definitionId: number, surfaceMaterialId: number, layerId: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Texture {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Texture}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Texture;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {Texture=} obj
         * @returns {Texture}
         */
        static getRootAsTexture(bb: flatbuffers.ByteBuffer, obj?: Texture): Texture;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.TextureType}
         */
        type(): Trimble.Technology.TrimBim.Fbs.TextureType;
        /**
         * @param {number} index
         * @returns {number}
         */
        bytes(index: number): number | null;
        /**
         * @returns {number}
         */
        bytesLength(): number;
        /**
         * @returns {Int8Array}
         */
        bytesArray(): Int8Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startTexture(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Trimble.Technology.TrimBim.Fbs.TextureType} type
         */
        static addType(builder: flatbuffers.Builder, type: Trimble.Technology.TrimBim.Fbs.TextureType): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} bytesOffset
         */
        static addBytes(builder: flatbuffers.Builder, bytesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createBytesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startBytesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endTexture(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Directrix {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Directrix}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Directrix;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {Directrix=} obj
         * @returns {Directrix}
         */
        static getRootAsDirectrix(bb: flatbuffers.ByteBuffer, obj?: Directrix): Directrix;
        /**
         * @param {number} index
         * @returns {Trimble.Technology.TrimBim.Fbs.SegmentType}
         */
        types(index: number): Trimble.Technology.TrimBim.Fbs.SegmentType | null;
        /**
         * @returns {number}
         */
        typesLength(): number;
        /**
         * @returns {Int8Array}
         */
        typesArray(): Int8Array | null;
        /**
         * @param {number} index
         * @returns {number}
         */
        indexes(index: number): number | null;
        /**
         * @returns {number}
         */
        indexesLength(): number;
        /**
         * @returns {Uint32Array}
         */
        indexesArray(): Uint32Array | null;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Line3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Line3f}
         */
        lineSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Line3f): Trimble.Technology.TrimBim.Fbs.Line3f | null;
        /**
         * @returns {number}
         */
        lineSegmentsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Polyline3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Polyline3f}
         */
        polyLines(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Polyline3f): Trimble.Technology.TrimBim.Fbs.Polyline3f | null;
        /**
         * @returns {number}
         */
        polyLinesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Arc3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Arc3f}
         */
        arcs(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Arc3f): Trimble.Technology.TrimBim.Fbs.Arc3f | null;
        /**
         * @returns {number}
         */
        arcsLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startDirectrix(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} typesOffset
         */
        static addTypes(builder: flatbuffers.Builder, typesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<Trimble.Technology.TrimBim.Fbs.SegmentType>} data
         * @returns {flatbuffers.Offset}
         */
        static createTypesVector(builder: flatbuffers.Builder, data: Trimble.Technology.TrimBim.Fbs.SegmentType[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTypesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} indexesOffset
         */
        static addIndexes(builder: flatbuffers.Builder, indexesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createIndexesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startIndexesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} lineSegmentsOffset
         */
        static addLineSegments(builder: flatbuffers.Builder, lineSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startLineSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} polyLinesOffset
         */
        static addPolyLines(builder: flatbuffers.Builder, polyLinesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createPolyLinesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPolyLinesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} arcsOffset
         */
        static addArcs(builder: flatbuffers.Builder, arcsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startArcsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endDirectrix(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class SweptDiskSolidContainer {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {SweptDiskSolidContainer}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): SweptDiskSolidContainer;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {SweptDiskSolidContainer=} obj
         * @returns {SweptDiskSolidContainer}
         */
        static getRootAsSweptDiskSolidContainer(bb: flatbuffers.ByteBuffer, obj?: SweptDiskSolidContainer): SweptDiskSolidContainer;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Directrix=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Directrix}
         */
        directrices(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Directrix): Trimble.Technology.TrimBim.Fbs.Directrix | null;
        /**
         * @returns {number}
         */
        directricesLength(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        radius(index: number): number | null;
        /**
         * @returns {number}
         */
        radiusLength(): number;
        /**
         * @returns {Float64Array}
         */
        radiusArray(): Float64Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startSweptDiskSolidContainer(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} directricesOffset
         */
        static addDirectrices(builder: flatbuffers.Builder, directricesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createDirectricesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startDirectricesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} radiusOffset
         */
        static addRadius(builder: flatbuffers.Builder, radiusOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createRadiusVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startRadiusVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endSweptDiskSolidContainer(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class GraphicsContainer {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {GraphicsContainer}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): GraphicsContainer;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {GraphicsContainer=} obj
         * @returns {GraphicsContainer}
         */
        static getRootAsGraphicsContainer(bb: flatbuffers.ByteBuffer, obj?: GraphicsContainer): GraphicsContainer;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Line3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Line3f}
         */
        lineSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Line3f): Trimble.Technology.TrimBim.Fbs.Line3f | null;
        /**
         * @returns {number}
         */
        lineSegmentsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Arc3f=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Arc3f}
         */
        arcs(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Arc3f): Trimble.Technology.TrimBim.Fbs.Arc3f | null;
        /**
         * @returns {number}
         */
        arcsLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startGraphicsContainer(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} lineSegmentsOffset
         */
        static addLineSegments(builder: flatbuffers.Builder, lineSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startLineSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} arcsOffset
         */
        static addArcs(builder: flatbuffers.Builder, arcsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startArcsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endGraphicsContainer(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class HorizontalLineSegment {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {HorizontalLineSegment}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): HorizontalLineSegment;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {HorizontalLineSegment=} obj
         * @returns {HorizontalLineSegment}
         */
        static getRootAsHorizontalLineSegment(bb: flatbuffers.ByteBuffer, obj?: HorizontalLineSegment): HorizontalLineSegment;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        startTag(): string | null;
        startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        endTag(): string | null;
        endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec2d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec2d|null}
         */
        startPoint(obj?: Trimble.Technology.TrimBim.Fbs.Vec2d): Trimble.Technology.TrimBim.Fbs.Vec2d | null;
        /**
         * @returns {number}
         */
        startDirection(): number;
        /**
         * @returns {number}
         */
        segmentLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startHorizontalLineSegment(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startTagOffset
         */
        static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} endTagOffset
         */
        static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startPointOffset
         */
        static addStartPoint(builder: flatbuffers.Builder, startPointOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startDirection
         */
        static addStartDirection(builder: flatbuffers.Builder, startDirection: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} segmentLength
         */
        static addSegmentLength(builder: flatbuffers.Builder, segmentLength: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endHorizontalLineSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class HorizontalCircularArcSegment {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {HorizontalCircularArcSegment}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): HorizontalCircularArcSegment;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {HorizontalCircularArcSegment=} obj
         * @returns {HorizontalCircularArcSegment}
         */
        static getRootAsHorizontalCircularArcSegment(bb: flatbuffers.ByteBuffer, obj?: HorizontalCircularArcSegment): HorizontalCircularArcSegment;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        startTag(): string | null;
        startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        endTag(): string | null;
        endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec2d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec2d|null}
         */
        startPoint(obj?: Trimble.Technology.TrimBim.Fbs.Vec2d): Trimble.Technology.TrimBim.Fbs.Vec2d | null;
        /**
         * @returns {number}
         */
        startDirection(): number;
        /**
         * @returns {number}
         */
        segmentLength(): number;
        /**
         * @returns {number}
         */
        radius(): number;
        /**
         * @returns {boolean}
         */
        isCCW(): boolean;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startHorizontalCircularArcSegment(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startTagOffset
         */
        static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} endTagOffset
         */
        static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startPointOffset
         */
        static addStartPoint(builder: flatbuffers.Builder, startPointOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startDirection
         */
        static addStartDirection(builder: flatbuffers.Builder, startDirection: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} segmentLength
         */
        static addSegmentLength(builder: flatbuffers.Builder, segmentLength: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} radius
         */
        static addRadius(builder: flatbuffers.Builder, radius: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {boolean} isCCW
         */
        static addIsCCW(builder: flatbuffers.Builder, isCCW: boolean): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endHorizontalCircularArcSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class HorizontalClothoidalArcSegment {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {HorizontalClothoidalArcSegment}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): HorizontalClothoidalArcSegment;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {HorizontalClothoidalArcSegment=} obj
         * @returns {HorizontalClothoidalArcSegment}
         */
        static getRootAsHorizontalClothoidalArcSegment(bb: flatbuffers.ByteBuffer, obj?: HorizontalClothoidalArcSegment): HorizontalClothoidalArcSegment;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        startTag(): string | null;
        startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        endTag(): string | null;
        endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec2d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec2d|null}
         */
        startPoint(obj?: Trimble.Technology.TrimBim.Fbs.Vec2d): Trimble.Technology.TrimBim.Fbs.Vec2d | null;
        /**
         * @returns {number}
         */
        startDirection(): number;
        /**
         * @returns {number}
         */
        segmentLength(): number;
        /**
         * @returns {number}
         */
        startRadius(): number;
        /**
         * @returns {number}
         */
        clothoidConstant(): number;
        /**
         * @returns {boolean}
         */
        isCCW(): boolean;
        /**
         * @returns {boolean}
         */
        isEntry(): boolean;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startHorizontalClothoidalArcSegment(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startTagOffset
         */
        static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} endTagOffset
         */
        static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startPointOffset
         */
        static addStartPoint(builder: flatbuffers.Builder, startPointOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startDirection
         */
        static addStartDirection(builder: flatbuffers.Builder, startDirection: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} segmentLength
         */
        static addSegmentLength(builder: flatbuffers.Builder, segmentLength: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startRadius
         */
        static addStartRadius(builder: flatbuffers.Builder, startRadius: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} clothoidConstant
         */
        static addClothoidConstant(builder: flatbuffers.Builder, clothoidConstant: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {boolean} isCCW
         */
        static addIsCCW(builder: flatbuffers.Builder, isCCW: boolean): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {boolean} isEntry
         */
        static addIsEntry(builder: flatbuffers.Builder, isEntry: boolean): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endHorizontalClothoidalArcSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class HorizontalTransitionArcSegment {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {HorizontalTransitionArcSegment}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): HorizontalTransitionArcSegment;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {HorizontalTransitionArcSegment=} obj
         * @returns {HorizontalTransitionArcSegment}
         */
        static getRootAsHorizontalTransitionArcSegment(bb: flatbuffers.ByteBuffer, obj?: HorizontalTransitionArcSegment): HorizontalTransitionArcSegment;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        startTag(): string | null;
        startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        endTag(): string | null;
        endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec2d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec2d|null}
         */
        startPoint(obj?: Trimble.Technology.TrimBim.Fbs.Vec2d): Trimble.Technology.TrimBim.Fbs.Vec2d | null;
        /**
         * @returns {number}
         */
        startDirection(): number;
        /**
         * @returns {number}
         */
        segmentLength(): number;
        /**
         * @returns {number}
         */
        startRadius(): number;
        /**
         * @returns {number}
         */
        endRadius(): number;
        /**
         * @returns {boolean}
         */
        isStartRadiusCCW(): boolean;
        /**
         * @returns {boolean}
         */
        isEndRadiusCCW(): boolean;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.HorizontalTransitionCurveType}
         */
        type(): Trimble.Technology.TrimBim.Fbs.HorizontalTransitionCurveType;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startHorizontalTransitionArcSegment(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startTagOffset
         */
        static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} endTagOffset
         */
        static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startPointOffset
         */
        static addStartPoint(builder: flatbuffers.Builder, startPointOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startDirection
         */
        static addStartDirection(builder: flatbuffers.Builder, startDirection: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} segmentLength
         */
        static addSegmentLength(builder: flatbuffers.Builder, segmentLength: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startRadius
         */
        static addStartRadius(builder: flatbuffers.Builder, startRadius: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} endRadius
         */
        static addEndRadius(builder: flatbuffers.Builder, endRadius: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {boolean} isStartRadiusCCW
         */
        static addIsStartRadiusCCW(builder: flatbuffers.Builder, isStartRadiusCCW: boolean): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {boolean} isEndRadiusCCW
         */
        static addIsEndRadiusCCW(builder: flatbuffers.Builder, isEndRadiusCCW: boolean): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Trimble.Technology.TrimBim.Fbs.HorizontalTransitionCurveType} type
         */
        static addType(builder: flatbuffers.Builder, type: Trimble.Technology.TrimBim.Fbs.HorizontalTransitionCurveType): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endHorizontalTransitionArcSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class VerticalLineSegment {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {VerticalLineSegment}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): VerticalLineSegment;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {VerticalLineSegment=} obj
         * @returns {VerticalLineSegment}
         */
        static getRootAsVerticalLineSegment(bb: flatbuffers.ByteBuffer, obj?: VerticalLineSegment): VerticalLineSegment;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        startTag(): string | null;
        startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        endTag(): string | null;
        endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @returns {number}
         */
        startDistAlong(): number;
        /**
         * @returns {number}
         */
        horizontalLength(): number;
        /**
         * @returns {number}
         */
        startHeight(): number;
        /**
         * @returns {number}
         */
        startGradient(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startVerticalLineSegment(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startTagOffset
         */
        static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} endTagOffset
         */
        static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startDistAlong
         */
        static addStartDistAlong(builder: flatbuffers.Builder, startDistAlong: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} horizontalLength
         */
        static addHorizontalLength(builder: flatbuffers.Builder, horizontalLength: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startHeight
         */
        static addStartHeight(builder: flatbuffers.Builder, startHeight: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startGradient
         */
        static addStartGradient(builder: flatbuffers.Builder, startGradient: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endVerticalLineSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class VerticalCircularArcSegment {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {VerticalCircularArcSegment}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): VerticalCircularArcSegment;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {VerticalCircularArcSegment=} obj
         * @returns {VerticalCircularArcSegment}
         */
        static getRootAsVerticalCircularArcSegment(bb: flatbuffers.ByteBuffer, obj?: VerticalCircularArcSegment): VerticalCircularArcSegment;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        startTag(): string | null;
        startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        endTag(): string | null;
        endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @returns {number}
         */
        startDistAlong(): number;
        /**
         * @returns {number}
         */
        horizontalLength(): number;
        /**
         * @returns {number}
         */
        startHeight(): number;
        /**
         * @returns {number}
         */
        startGradient(): number;
        /**
         * @returns {number}
         */
        radius(): number;
        /**
         * @returns {boolean}
         */
        isConvex(): boolean;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startVerticalCircularArcSegment(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startTagOffset
         */
        static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} endTagOffset
         */
        static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startDistAlong
         */
        static addStartDistAlong(builder: flatbuffers.Builder, startDistAlong: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} horizontalLength
         */
        static addHorizontalLength(builder: flatbuffers.Builder, horizontalLength: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startHeight
         */
        static addStartHeight(builder: flatbuffers.Builder, startHeight: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startGradient
         */
        static addStartGradient(builder: flatbuffers.Builder, startGradient: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} radius
         */
        static addRadius(builder: flatbuffers.Builder, radius: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {boolean} isConvex
         */
        static addIsConvex(builder: flatbuffers.Builder, isConvex: boolean): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endVerticalCircularArcSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class VerticalParabolicArcSegment {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {VerticalParabolicArcSegment}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): VerticalParabolicArcSegment;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {VerticalParabolicArcSegment=} obj
         * @returns {VerticalParabolicArcSegment}
         */
        static getRootAsVerticalParabolicArcSegment(bb: flatbuffers.ByteBuffer, obj?: VerticalParabolicArcSegment): VerticalParabolicArcSegment;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        startTag(): string | null;
        startTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        endTag(): string | null;
        endTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @returns {number}
         */
        startDistAlong(): number;
        /**
         * @returns {number}
         */
        horizontalLength(): number;
        /**
         * @returns {number}
         */
        startHeight(): number;
        /**
         * @returns {number}
         */
        startGradient(): number;
        /**
         * @returns {number}
         */
        parabolaConstant(): number;
        /**
         * @returns {boolean}
         */
        isConvex(): boolean;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startVerticalParabolicArcSegment(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} startTagOffset
         */
        static addStartTag(builder: flatbuffers.Builder, startTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} endTagOffset
         */
        static addEndTag(builder: flatbuffers.Builder, endTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startDistAlong
         */
        static addStartDistAlong(builder: flatbuffers.Builder, startDistAlong: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} horizontalLength
         */
        static addHorizontalLength(builder: flatbuffers.Builder, horizontalLength: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startHeight
         */
        static addStartHeight(builder: flatbuffers.Builder, startHeight: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startGradient
         */
        static addStartGradient(builder: flatbuffers.Builder, startGradient: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} parabolaConstant
         */
        static addParabolaConstant(builder: flatbuffers.Builder, parabolaConstant: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {boolean} isConvex
         */
        static addIsConvex(builder: flatbuffers.Builder, isConvex: boolean): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endVerticalParabolicArcSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class HorizontalCurve {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {HorizontalCurve}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): HorizontalCurve;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {HorizontalCurve=} obj
         * @returns {HorizontalCurve}
         */
        static getRootAsHorizontalCurve(bb: flatbuffers.ByteBuffer, obj?: HorizontalCurve): HorizontalCurve;
        /**
         * @returns {number}
         */
        startAlongDistance(): number;
        /**
         * @param {number} index
         * @returns {Trimble.Technology.TrimBim.Fbs.HorizontalSegmentType}
         */
        segmentTypes(index: number): Trimble.Technology.TrimBim.Fbs.HorizontalSegmentType | null;
        /**
         * @returns {number}
         */
        segmentTypesLength(): number;
        /**
         * @returns {Int8Array}
         */
        segmentTypesArray(): Int8Array | null;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.HorizontalLineSegment=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.HorizontalLineSegment}
         */
        lineSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.HorizontalLineSegment): Trimble.Technology.TrimBim.Fbs.HorizontalLineSegment | null;
        /**
         * @returns {number}
         */
        lineSegmentsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.HorizontalCircularArcSegment=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.HorizontalCircularArcSegment}
         */
        circularArcSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.HorizontalCircularArcSegment): Trimble.Technology.TrimBim.Fbs.HorizontalCircularArcSegment | null;
        /**
         * @returns {number}
         */
        circularArcSegmentsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.HorizontalClothoidalArcSegment=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.HorizontalClothoidalArcSegment}
         */
        clothoidalArcSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.HorizontalClothoidalArcSegment): Trimble.Technology.TrimBim.Fbs.HorizontalClothoidalArcSegment | null;
        /**
         * @returns {number}
         */
        clothoidalArcSegmentsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.HorizontalTransitionArcSegment=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.HorizontalTransitionArcSegment}
         */
        transitionArcSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.HorizontalTransitionArcSegment): Trimble.Technology.TrimBim.Fbs.HorizontalTransitionArcSegment | null;
        /**
         * @returns {number}
         */
        transitionArcSegmentsLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startHorizontalCurve(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} startAlongDistance
         */
        static addStartAlongDistance(builder: flatbuffers.Builder, startAlongDistance: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} segmentTypesOffset
         */
        static addSegmentTypes(builder: flatbuffers.Builder, segmentTypesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<Trimble.Technology.TrimBim.Fbs.HorizontalSegmentType>} data
         * @returns {flatbuffers.Offset}
         */
        static createSegmentTypesVector(builder: flatbuffers.Builder, data: Trimble.Technology.TrimBim.Fbs.HorizontalSegmentType[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startSegmentTypesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} lineSegmentsOffset
         */
        static addLineSegments(builder: flatbuffers.Builder, lineSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createLineSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startLineSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} circularArcSegmentsOffset
         */
        static addCircularArcSegments(builder: flatbuffers.Builder, circularArcSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createCircularArcSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startCircularArcSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} clothoidalArcSegmentsOffset
         */
        static addClothoidalArcSegments(builder: flatbuffers.Builder, clothoidalArcSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createClothoidalArcSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startClothoidalArcSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} transitionArcSegmentsOffset
         */
        static addTransitionArcSegments(builder: flatbuffers.Builder, transitionArcSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createTransitionArcSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTransitionArcSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endHorizontalCurve(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class VerticalCurve {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {VerticalCurve}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): VerticalCurve;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {VerticalCurve=} obj
         * @returns {VerticalCurve}
         */
        static getRootAsVerticalCurve(bb: flatbuffers.ByteBuffer, obj?: VerticalCurve): VerticalCurve;
        /**
         * @param {number} index
         * @returns {Trimble.Technology.TrimBim.Fbs.VerticalSegmentType}
         */
        segmentTypes(index: number): Trimble.Technology.TrimBim.Fbs.VerticalSegmentType | null;
        /**
         * @returns {number}
         */
        segmentTypesLength(): number;
        /**
         * @returns {Int8Array}
         */
        segmentTypesArray(): Int8Array | null;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.VerticalLineSegment=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.VerticalLineSegment}
         */
        lineSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.VerticalLineSegment): Trimble.Technology.TrimBim.Fbs.VerticalLineSegment | null;
        /**
         * @returns {number}
         */
        lineSegmentsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.VerticalCircularArcSegment=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.VerticalCircularArcSegment}
         */
        circularArcSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.VerticalCircularArcSegment): Trimble.Technology.TrimBim.Fbs.VerticalCircularArcSegment | null;
        /**
         * @returns {number}
         */
        circularArcSegmentsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.VerticalParabolicArcSegment=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.VerticalParabolicArcSegment}
         */
        parabolicArcSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.VerticalParabolicArcSegment): Trimble.Technology.TrimBim.Fbs.VerticalParabolicArcSegment | null;
        /**
         * @returns {number}
         */
        parabolicArcSegmentsLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startVerticalCurve(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} segmentTypesOffset
         */
        static addSegmentTypes(builder: flatbuffers.Builder, segmentTypesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<Trimble.Technology.TrimBim.Fbs.VerticalSegmentType>} data
         * @returns {flatbuffers.Offset}
         */
        static createSegmentTypesVector(builder: flatbuffers.Builder, data: Trimble.Technology.TrimBim.Fbs.VerticalSegmentType[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startSegmentTypesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} lineSegmentsOffset
         */
        static addLineSegments(builder: flatbuffers.Builder, lineSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createLineSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startLineSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} circularArcSegmentsOffset
         */
        static addCircularArcSegments(builder: flatbuffers.Builder, circularArcSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createCircularArcSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startCircularArcSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} parabolicArcSegmentsOffset
         */
        static addParabolicArcSegments(builder: flatbuffers.Builder, parabolicArcSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createParabolicArcSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startParabolicArcSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endVerticalCurve(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class AlignmentCurve {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {AlignmentCurve}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): AlignmentCurve;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {AlignmentCurve=} obj
         * @returns {AlignmentCurve}
         */
        static getRootAsAlignmentCurve(bb: flatbuffers.ByteBuffer, obj?: AlignmentCurve): AlignmentCurve;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.HorizontalCurve=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.HorizontalCurve|null}
         */
        horizontalCurve(obj?: Trimble.Technology.TrimBim.Fbs.HorizontalCurve): Trimble.Technology.TrimBim.Fbs.HorizontalCurve | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.VerticalCurve=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.VerticalCurve|null}
         */
        verticalCurve(obj?: Trimble.Technology.TrimBim.Fbs.VerticalCurve): Trimble.Technology.TrimBim.Fbs.VerticalCurve | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        name(): string | null;
        name(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startAlignmentCurve(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} horizontalCurveOffset
         */
        static addHorizontalCurve(builder: flatbuffers.Builder, horizontalCurveOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} verticalCurveOffset
         */
        static addVerticalCurve(builder: flatbuffers.Builder, verticalCurveOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} nameOffset
         */
        static addName(builder: flatbuffers.Builder, nameOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endAlignmentCurve(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class GridLineSegment {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {GridLineSegment}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): GridLineSegment;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {GridLineSegment=} obj
         * @returns {GridLineSegment}
         */
        static getRootAsGridLineSegment(bb: flatbuffers.ByteBuffer, obj?: GridLineSegment): GridLineSegment;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        axisTag(): string | null;
        axisTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Line3d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Line3d|null}
         */
        lineSegment(obj?: Trimble.Technology.TrimBim.Fbs.Line3d): Trimble.Technology.TrimBim.Fbs.Line3d | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startGridLineSegment(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} axisTagOffset
         */
        static addAxisTag(builder: flatbuffers.Builder, axisTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} lineSegmentOffset
         */
        static addLineSegment(builder: flatbuffers.Builder, lineSegmentOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endGridLineSegment(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class GridArc {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {GridArc}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): GridArc;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {GridArc=} obj
         * @returns {GridArc}
         */
        static getRootAsGridArc(bb: flatbuffers.ByteBuffer, obj?: GridArc): GridArc;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        axisTag(): string | null;
        axisTag(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Arc3d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Arc3d|null}
         */
        arc(obj?: Trimble.Technology.TrimBim.Fbs.Arc3d): Trimble.Technology.TrimBim.Fbs.Arc3d | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startGridArc(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} axisTagOffset
         */
        static addAxisTag(builder: flatbuffers.Builder, axisTagOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} arcOffset
         */
        static addArc(builder: flatbuffers.Builder, arcOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endGridArc(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class GridLineContainer {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {GridLineContainer}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): GridLineContainer;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {GridLineContainer=} obj
         * @returns {GridLineContainer}
         */
        static getRootAsGridLineContainer(bb: flatbuffers.ByteBuffer, obj?: GridLineContainer): GridLineContainer;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.GridLineSegment=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.GridLineSegment}
         */
        gridLineSegments(index: number, obj?: Trimble.Technology.TrimBim.Fbs.GridLineSegment): Trimble.Technology.TrimBim.Fbs.GridLineSegment | null;
        /**
         * @returns {number}
         */
        gridLineSegmentsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.GridArc=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.GridArc}
         */
        gridArcs(index: number, obj?: Trimble.Technology.TrimBim.Fbs.GridArc): Trimble.Technology.TrimBim.Fbs.GridArc | null;
        /**
         * @returns {number}
         */
        gridArcsLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startGridLineContainer(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} gridLineSegmentsOffset
         */
        static addGridLineSegments(builder: flatbuffers.Builder, gridLineSegmentsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createGridLineSegmentsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startGridLineSegmentsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} gridArcsOffset
         */
        static addGridArcs(builder: flatbuffers.Builder, gridArcsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createGridArcsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startGridArcsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endGridLineContainer(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class CoordinateGeometryPoint {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {CoordinateGeometryPoint}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): CoordinateGeometryPoint;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {CoordinateGeometryPoint=} obj
         * @returns {CoordinateGeometryPoint}
         */
        static getRootAsCoordinateGeometryPoint(bb: flatbuffers.ByteBuffer, obj?: CoordinateGeometryPoint): CoordinateGeometryPoint;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        name(): string | null;
        name(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        symbol(): string | null;
        symbol(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startCoordinateGeometryPoint(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} nameOffset
         */
        static addName(builder: flatbuffers.Builder, nameOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} symbolOffset
         */
        static addSymbol(builder: flatbuffers.Builder, symbolOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endCoordinateGeometryPoint(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class BillboardText {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {BillboardText}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): BillboardText;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {BillboardText=} obj
         * @returns {BillboardText}
         */
        static getRootAsBillboardText(bb: flatbuffers.ByteBuffer, obj?: BillboardText): BillboardText;
        /**
         * @returns {number}
         */
        textStyleId(): number;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        text(): string | null;
        text(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startBillboardText(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} textStyleId
         */
        static addTextStyleId(builder: flatbuffers.Builder, textStyleId: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} textOffset
         */
        static addText(builder: flatbuffers.Builder, textOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endBillboardText(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class TextStyle {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {TextStyle}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): TextStyle;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {TextStyle=} obj
         * @returns {TextStyle}
         */
        static getRootAsTextStyle(bb: flatbuffers.ByteBuffer, obj?: TextStyle): TextStyle;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        font(): string | null;
        font(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @returns {number}
         */
        size(): number;
        /**
         * @returns {number}
         */
        options(): number;
        /**
         * @returns {number}
         */
        verticalAlign(): number;
        /**
         * @returns {number}
         */
        horizontalAlign(): number;
        /**
         * @returns {number}
         */
        rotationAngle(): number;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.LayoutType}
         */
        layout(): Trimble.Technology.TrimBim.Fbs.LayoutType;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.AlignmentType}
         */
        alignment(): Trimble.Technology.TrimBim.Fbs.AlignmentType;
        /**
         * @returns {number}
         */
        maxAutoScale(): number;
        /**
         * @returns {number}
         */
        verticalDistanceToObject(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startTextStyle(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} fontOffset
         */
        static addFont(builder: flatbuffers.Builder, fontOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} size
         */
        static addSize(builder: flatbuffers.Builder, size: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} options
         */
        static addOptions(builder: flatbuffers.Builder, options: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} verticalAlign
         */
        static addVerticalAlign(builder: flatbuffers.Builder, verticalAlign: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} horizontalAlign
         */
        static addHorizontalAlign(builder: flatbuffers.Builder, horizontalAlign: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} rotationAngle
         */
        static addRotationAngle(builder: flatbuffers.Builder, rotationAngle: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Trimble.Technology.TrimBim.Fbs.LayoutType} layout
         */
        static addLayout(builder: flatbuffers.Builder, layout: Trimble.Technology.TrimBim.Fbs.LayoutType): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Trimble.Technology.TrimBim.Fbs.AlignmentType} alignment
         */
        static addAlignment(builder: flatbuffers.Builder, alignment: Trimble.Technology.TrimBim.Fbs.AlignmentType): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} maxAutoScale
         */
        static addMaxAutoScale(builder: flatbuffers.Builder, maxAutoScale: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} verticalDistanceToObject
         */
        static addVerticalDistanceToObject(builder: flatbuffers.Builder, verticalDistanceToObject: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endTextStyle(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Billboard {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Billboard}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Billboard;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {Billboard=} obj
         * @returns {Billboard}
         */
        static getRootAsBillboard(bb: flatbuffers.ByteBuffer, obj?: Billboard): Billboard;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startBillboard(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endBillboard(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class TexturedBillboard {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {TexturedBillboard}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): TexturedBillboard;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec2d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec2d|null}
         */
        leftUpXY(obj?: Trimble.Technology.TrimBim.Fbs.Vec2d): Trimble.Technology.TrimBim.Fbs.Vec2d | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec2d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec2d|null}
         */
        leftUpUV(obj?: Trimble.Technology.TrimBim.Fbs.Vec2d): Trimble.Technology.TrimBim.Fbs.Vec2d | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec2d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec2d|null}
         */
        rightDownXY(obj?: Trimble.Technology.TrimBim.Fbs.Vec2d): Trimble.Technology.TrimBim.Fbs.Vec2d | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.Vec2d=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Vec2d|null}
         */
        rightDownUV(obj?: Trimble.Technology.TrimBim.Fbs.Vec2d): Trimble.Technology.TrimBim.Fbs.Vec2d | null;
        /**
         * @returns {boolean}
         */
        IsInWorldUnits(): boolean;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} leftUpXY_x
         * @param {number} leftUpXY_y
         * @param {number} leftUpUV_x
         * @param {number} leftUpUV_y
         * @param {number} rightDownXY_x
         * @param {number} rightDownXY_y
         * @param {number} rightDownUV_x
         * @param {number} rightDownUV_y
         * @param {boolean} IsInWorldUnits
         * @returns {flatbuffers.Offset}
         */
        static createTexturedBillboard(builder: flatbuffers.Builder, leftUpXY_x: number, leftUpXY_y: number, leftUpUV_x: number, leftUpUV_y: number, rightDownXY_x: number, rightDownXY_y: number, rightDownUV_x: number, rightDownUV_y: number, IsInWorldUnits: boolean): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class BoltTop {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {BoltTop}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): BoltTop;
        /**
         * @returns {number}
         */
        topDiameter(): number;
        /**
         * @returns {number}
         */
        thickness(): number;
        /**
         * @returns {number}
         */
        diameter(): number;
        /**
         * @returns {number}
         */
        length(): number;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.BoltType}
         */
        type(): Trimble.Technology.TrimBim.Fbs.BoltType;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} topDiameter
         * @param {number} thickness
         * @param {number} diameter
         * @param {number} length
         * @param {Trimble.Technology.TrimBim.Fbs.BoltType} type
         * @returns {flatbuffers.Offset}
         */
        static createBoltTop(builder: flatbuffers.Builder, topDiameter: number, thickness: number, diameter: number, length: number, type: Trimble.Technology.TrimBim.Fbs.BoltType): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Washer {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Washer}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Washer;
        /**
         * @returns {number}
         */
        offset(): number;
        /**
         * @returns {number}
         */
        innerDiameter(): number;
        /**
         * @returns {number}
         */
        outerDiameter(): number;
        /**
         * @returns {number}
         */
        thickness(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} offset
         * @param {number} innerDiameter
         * @param {number} outerDiameter
         * @param {number} thickness
         * @returns {flatbuffers.Offset}
         */
        static createWasher(builder: flatbuffers.Builder, offset: number, innerDiameter: number, outerDiameter: number, thickness: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Nut {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Nut}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Nut;
        /**
         * @returns {number}
         */
        offset(): number;
        /**
         * @returns {number}
         */
        innerDiameter(): number;
        /**
         * @returns {number}
         */
        outerDiameter(): number;
        /**
         * @returns {number}
         */
        thickness(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} offset
         * @param {number} innerDiameter
         * @param {number} outerDiameter
         * @param {number} thickness
         * @returns {flatbuffers.Offset}
         */
        static createNut(builder: flatbuffers.Builder, offset: number, innerDiameter: number, outerDiameter: number, thickness: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Hole {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Hole}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Hole;
        /**
         * @returns {number}
         */
        offset(): number;
        /**
         * @returns {number}
         */
        length(): number;
        /**
         * @returns {number}
         */
        diameter(): number;
        /**
         * @returns {number}
         */
        xslot(): number;
        /**
         * @returns {number}
         */
        yslot(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} offset
         * @param {number} length
         * @param {number} diameter
         * @param {number} xslot
         * @param {number} yslot
         * @returns {flatbuffers.Offset}
         */
        static createHole(builder: flatbuffers.Builder, offset: number, length: number, diameter: number, xslot: number, yslot: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Bolt {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Bolt}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Bolt;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {Bolt=} obj
         * @returns {Bolt}
         */
        static getRootAsBolt(bb: flatbuffers.ByteBuffer, obj?: Bolt): Bolt;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.BoltTop=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.BoltTop|null}
         */
        top(obj?: Trimble.Technology.TrimBim.Fbs.BoltTop): Trimble.Technology.TrimBim.Fbs.BoltTop | null;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Washer=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Washer}
         */
        washers(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Washer): Trimble.Technology.TrimBim.Fbs.Washer | null;
        /**
         * @returns {number}
         */
        washersLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Nut=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Nut}
         */
        nuts(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Nut): Trimble.Technology.TrimBim.Fbs.Nut | null;
        /**
         * @returns {number}
         */
        nutsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Hole=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Hole}
         */
        holes(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Hole): Trimble.Technology.TrimBim.Fbs.Hole | null;
        /**
         * @returns {number}
         */
        holesLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startBolt(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} topOffset
         */
        static addTop(builder: flatbuffers.Builder, topOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} washersOffset
         */
        static addWashers(builder: flatbuffers.Builder, washersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startWashersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} nutsOffset
         */
        static addNuts(builder: flatbuffers.Builder, nutsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startNutsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} holesOffset
         */
        static addHoles(builder: flatbuffers.Builder, holesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startHolesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endBolt(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class MapConversion {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {MapConversion}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): MapConversion;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {MapConversion=} obj
         * @returns {MapConversion}
         */
        static getRootAsMapConversion(bb: flatbuffers.ByteBuffer, obj?: MapConversion): MapConversion;
        /**
         * @returns {number}
         */
        eastings(): number;
        /**
         * @returns {number}
         */
        northings(): number;
        /**
         * @returns {number}
         */
        orthogonalHeight(): number;
        /**
         * @returns {number}
         */
        xAxisAbscissa(): number;
        /**
         * @returns {number}
         */
        xAxisOrdinate(): number;
        /**
         * @returns {number}
         */
        scaleToMapProjection(): number;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        projectionName(): string | null;
        projectionName(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        projectionDescription(): string | null;
        projectionDescription(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        projectionGeodeticDatum(): string | null;
        projectionGeodeticDatum(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        projectionVerticalDatum(): string | null;
        projectionVerticalDatum(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        projectionProjectionType(): string | null;
        projectionProjectionType(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        projectionZone(): string | null;
        projectionZone(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        projectionUnitName(): string | null;
        projectionUnitName(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @returns {number}
         */
        projectionScaleToMetric(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startMapConversion(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} eastings
         */
        static addEastings(builder: flatbuffers.Builder, eastings: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} northings
         */
        static addNorthings(builder: flatbuffers.Builder, northings: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} orthogonalHeight
         */
        static addOrthogonalHeight(builder: flatbuffers.Builder, orthogonalHeight: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} xAxisAbscissa
         */
        static addXAxisAbscissa(builder: flatbuffers.Builder, xAxisAbscissa: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} xAxisOrdinate
         */
        static addXAxisOrdinate(builder: flatbuffers.Builder, xAxisOrdinate: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} scaleToMapProjection
         */
        static addScaleToMapProjection(builder: flatbuffers.Builder, scaleToMapProjection: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} projectionNameOffset
         */
        static addProjectionName(builder: flatbuffers.Builder, projectionNameOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} projectionDescriptionOffset
         */
        static addProjectionDescription(builder: flatbuffers.Builder, projectionDescriptionOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} projectionGeodeticDatumOffset
         */
        static addProjectionGeodeticDatum(builder: flatbuffers.Builder, projectionGeodeticDatumOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} projectionVerticalDatumOffset
         */
        static addProjectionVerticalDatum(builder: flatbuffers.Builder, projectionVerticalDatumOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} projectionProjectionTypeOffset
         */
        static addProjectionProjectionType(builder: flatbuffers.Builder, projectionProjectionTypeOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} projectionZoneOffset
         */
        static addProjectionZone(builder: flatbuffers.Builder, projectionZoneOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} projectionUnitNameOffset
         */
        static addProjectionUnitName(builder: flatbuffers.Builder, projectionUnitNameOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} projectionScaleToMetric
         */
        static addProjectionScaleToMetric(builder: flatbuffers.Builder, projectionScaleToMetric: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endMapConversion(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class ModelGeometry {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {ModelGeometry}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): ModelGeometry;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {ModelGeometry=} obj
         * @returns {ModelGeometry}
         */
        static getRootAsModelGeometry(bb: flatbuffers.ByteBuffer, obj?: ModelGeometry): ModelGeometry;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Placement3=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Placement3}
         */
        localPlacements(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Placement3): Trimble.Technology.TrimBim.Fbs.Placement3 | null;
        /**
         * @returns {number}
         */
        localPlacementsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.SurfaceMaterial=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.SurfaceMaterial}
         */
        surfaceMaterials(index: number, obj?: Trimble.Technology.TrimBim.Fbs.SurfaceMaterial): Trimble.Technology.TrimBim.Fbs.SurfaceMaterial | null;
        /**
         * @returns {number}
         */
        surfaceMaterialsLength(): number;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        layers(index: number): string;
        layers(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        layersLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.GeometryDefinition=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.GeometryDefinition}
         */
        definitions(index: number, obj?: Trimble.Technology.TrimBim.Fbs.GeometryDefinition): Trimble.Technology.TrimBim.Fbs.GeometryDefinition | null;
        /**
         * @returns {number}
         */
        definitionsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.GeometryInstance=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.GeometryInstance}
         */
        instances(index: number, obj?: Trimble.Technology.TrimBim.Fbs.GeometryInstance): Trimble.Technology.TrimBim.Fbs.GeometryInstance | null;
        /**
         * @returns {number}
         */
        instancesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Texture=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Texture}
         */
        textures(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Texture): Trimble.Technology.TrimBim.Fbs.Texture | null;
        /**
         * @returns {number}
         */
        texturesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.BRep=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.BRep}
         */
        bReps(index: number, obj?: Trimble.Technology.TrimBim.Fbs.BRep): Trimble.Technology.TrimBim.Fbs.BRep | null;
        /**
         * @returns {number}
         */
        bRepsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.TriangleMesh=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.TriangleMesh}
         */
        triangleMeshes(index: number, obj?: Trimble.Technology.TrimBim.Fbs.TriangleMesh): Trimble.Technology.TrimBim.Fbs.TriangleMesh | null;
        /**
         * @returns {number}
         */
        triangleMeshesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.TriangleMesh8=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.TriangleMesh8}
         */
        triangleMeshes8(index: number, obj?: Trimble.Technology.TrimBim.Fbs.TriangleMesh8): Trimble.Technology.TrimBim.Fbs.TriangleMesh8 | null;
        /**
         * @returns {number}
         */
        triangleMeshes8Length(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.TexturedTriangleMesh=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.TexturedTriangleMesh}
         */
        texturedTriangleMeshes(index: number, obj?: Trimble.Technology.TrimBim.Fbs.TexturedTriangleMesh): Trimble.Technology.TrimBim.Fbs.TexturedTriangleMesh | null;
        /**
         * @returns {number}
         */
        texturedTriangleMeshesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.TexturedTriangleMesh8=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.TexturedTriangleMesh8}
         */
        texturedTriangleMeshes8(index: number, obj?: Trimble.Technology.TrimBim.Fbs.TexturedTriangleMesh8): Trimble.Technology.TrimBim.Fbs.TexturedTriangleMesh8 | null;
        /**
         * @returns {number}
         */
        texturedTriangleMeshes8Length(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.SweptDiskSolidContainer=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.SweptDiskSolidContainer}
         */
        sweptDiskSolids(index: number, obj?: Trimble.Technology.TrimBim.Fbs.SweptDiskSolidContainer): Trimble.Technology.TrimBim.Fbs.SweptDiskSolidContainer | null;
        /**
         * @returns {number}
         */
        sweptDiskSolidsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.BRepWithUV=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.BRepWithUV}
         */
        bRepWithUVs(index: number, obj?: Trimble.Technology.TrimBim.Fbs.BRepWithUV): Trimble.Technology.TrimBim.Fbs.BRepWithUV | null;
        /**
         * @returns {number}
         */
        bRepWithUVsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.BRepWithNormal=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.BRepWithNormal}
         */
        bRepWithNormals(index: number, obj?: Trimble.Technology.TrimBim.Fbs.BRepWithNormal): Trimble.Technology.TrimBim.Fbs.BRepWithNormal | null;
        /**
         * @returns {number}
         */
        bRepWithNormalsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.GraphicsContainer=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.GraphicsContainer}
         */
        graphicsContainers(index: number, obj?: Trimble.Technology.TrimBim.Fbs.GraphicsContainer): Trimble.Technology.TrimBim.Fbs.GraphicsContainer | null;
        /**
         * @returns {number}
         */
        graphicsContainersLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.AlignmentCurve=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.AlignmentCurve}
         */
        alignmentCurves(index: number, obj?: Trimble.Technology.TrimBim.Fbs.AlignmentCurve): Trimble.Technology.TrimBim.Fbs.AlignmentCurve | null;
        /**
         * @returns {number}
         */
        alignmentCurvesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.GridLineContainer=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.GridLineContainer}
         */
        gridLineContainers(index: number, obj?: Trimble.Technology.TrimBim.Fbs.GridLineContainer): Trimble.Technology.TrimBim.Fbs.GridLineContainer | null;
        /**
         * @returns {number}
         */
        gridLineContainersLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.CoordinateGeometryPoint=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.CoordinateGeometryPoint}
         */
        coordinateGeometryPoints(index: number, obj?: Trimble.Technology.TrimBim.Fbs.CoordinateGeometryPoint): Trimble.Technology.TrimBim.Fbs.CoordinateGeometryPoint | null;
        /**
         * @returns {number}
         */
        coordinateGeometryPointsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.BillboardText=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.BillboardText}
         */
        billboardTexts(index: number, obj?: Trimble.Technology.TrimBim.Fbs.BillboardText): Trimble.Technology.TrimBim.Fbs.BillboardText | null;
        /**
         * @returns {number}
         */
        billboardTextsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.TextStyle=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.TextStyle}
         */
        textStyles(index: number, obj?: Trimble.Technology.TrimBim.Fbs.TextStyle): Trimble.Technology.TrimBim.Fbs.TextStyle | null;
        /**
         * @returns {number}
         */
        textStylesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Billboard=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Billboard}
         */
        billboards(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Billboard): Trimble.Technology.TrimBim.Fbs.Billboard | null;
        /**
         * @returns {number}
         */
        billboardsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.TexturedBillboard=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.TexturedBillboard}
         */
        texturedBillboards(index: number, obj?: Trimble.Technology.TrimBim.Fbs.TexturedBillboard): Trimble.Technology.TrimBim.Fbs.TexturedBillboard | null;
        /**
         * @returns {number}
         */
        texturedBillboardsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Bolt=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Bolt}
         */
        bolts(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Bolt): Trimble.Technology.TrimBim.Fbs.Bolt | null;
        /**
         * @returns {number}
         */
        boltsLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startModelGeometry(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} localPlacementsOffset
         */
        static addLocalPlacements(builder: flatbuffers.Builder, localPlacementsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startLocalPlacementsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} surfaceMaterialsOffset
         */
        static addSurfaceMaterials(builder: flatbuffers.Builder, surfaceMaterialsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startSurfaceMaterialsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} layersOffset
         */
        static addLayers(builder: flatbuffers.Builder, layersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createLayersVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startLayersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} definitionsOffset
         */
        static addDefinitions(builder: flatbuffers.Builder, definitionsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startDefinitionsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} instancesOffset
         */
        static addInstances(builder: flatbuffers.Builder, instancesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startInstancesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} texturesOffset
         */
        static addTextures(builder: flatbuffers.Builder, texturesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createTexturesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTexturesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} bRepsOffset
         */
        static addBReps(builder: flatbuffers.Builder, bRepsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createBRepsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startBRepsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} triangleMeshesOffset
         */
        static addTriangleMeshes(builder: flatbuffers.Builder, triangleMeshesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createTriangleMeshesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTriangleMeshesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} triangleMeshes8Offset
         */
        static addTriangleMeshes8(builder: flatbuffers.Builder, triangleMeshes8Offset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createTriangleMeshes8Vector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTriangleMeshes8Vector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} texturedTriangleMeshesOffset
         */
        static addTexturedTriangleMeshes(builder: flatbuffers.Builder, texturedTriangleMeshesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createTexturedTriangleMeshesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTexturedTriangleMeshesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} texturedTriangleMeshes8Offset
         */
        static addTexturedTriangleMeshes8(builder: flatbuffers.Builder, texturedTriangleMeshes8Offset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createTexturedTriangleMeshes8Vector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTexturedTriangleMeshes8Vector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} sweptDiskSolidsOffset
         */
        static addSweptDiskSolids(builder: flatbuffers.Builder, sweptDiskSolidsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createSweptDiskSolidsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startSweptDiskSolidsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} bRepWithUVsOffset
         */
        static addBRepWithUVs(builder: flatbuffers.Builder, bRepWithUVsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createBRepWithUVsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startBRepWithUVsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} bRepWithNormalsOffset
         */
        static addBRepWithNormals(builder: flatbuffers.Builder, bRepWithNormalsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createBRepWithNormalsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startBRepWithNormalsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} graphicsContainersOffset
         */
        static addGraphicsContainers(builder: flatbuffers.Builder, graphicsContainersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createGraphicsContainersVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startGraphicsContainersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} alignmentCurvesOffset
         */
        static addAlignmentCurves(builder: flatbuffers.Builder, alignmentCurvesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createAlignmentCurvesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startAlignmentCurvesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} gridLineContainersOffset
         */
        static addGridLineContainers(builder: flatbuffers.Builder, gridLineContainersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createGridLineContainersVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startGridLineContainersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} coordinateGeometryPointsOffset
         */
        static addCoordinateGeometryPoints(builder: flatbuffers.Builder, coordinateGeometryPointsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createCoordinateGeometryPointsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startCoordinateGeometryPointsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} billboardTextsOffset
         */
        static addBillboardTexts(builder: flatbuffers.Builder, billboardTextsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createBillboardTextsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startBillboardTextsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} textStylesOffset
         */
        static addTextStyles(builder: flatbuffers.Builder, textStylesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createTextStylesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTextStylesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} billboardsOffset
         */
        static addBillboards(builder: flatbuffers.Builder, billboardsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createBillboardsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startBillboardsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} texturedBillboardsOffset
         */
        static addTexturedBillboards(builder: flatbuffers.Builder, texturedBillboardsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startTexturedBillboardsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} boltsOffset
         */
        static addBolts(builder: flatbuffers.Builder, boltsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createBoltsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startBoltsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endModelGeometry(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Owner {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Owner}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Owner;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {Owner=} obj
         * @returns {Owner}
         */
        static getRootAsOwner(bb: flatbuffers.ByteBuffer, obj?: Owner): Owner;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        personId(): string | null;
        personId(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        personFamilyName(): string | null;
        personFamilyName(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        personGivenName(): string | null;
        personGivenName(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        personMiddleNames(): string | null;
        personMiddleNames(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        personRoles(): string | null;
        personRoles(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        organizationId(): string | null;
        organizationId(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        organizationName(): string | null;
        organizationName(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        organizationDescription(): string | null;
        organizationDescription(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        organizationRoles(): string | null;
        organizationRoles(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        applicationVersion(): string | null;
        applicationVersion(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        applicationFullName(): string | null;
        applicationFullName(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        applicationIdentifier(): string | null;
        applicationIdentifier(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startOwner(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} personIdOffset
         */
        static addPersonId(builder: flatbuffers.Builder, personIdOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} personFamilyNameOffset
         */
        static addPersonFamilyName(builder: flatbuffers.Builder, personFamilyNameOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} personGivenNameOffset
         */
        static addPersonGivenName(builder: flatbuffers.Builder, personGivenNameOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} personMiddleNamesOffset
         */
        static addPersonMiddleNames(builder: flatbuffers.Builder, personMiddleNamesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} personRolesOffset
         */
        static addPersonRoles(builder: flatbuffers.Builder, personRolesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} organizationIdOffset
         */
        static addOrganizationId(builder: flatbuffers.Builder, organizationIdOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} organizationNameOffset
         */
        static addOrganizationName(builder: flatbuffers.Builder, organizationNameOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} organizationDescriptionOffset
         */
        static addOrganizationDescription(builder: flatbuffers.Builder, organizationDescriptionOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} organizationRolesOffset
         */
        static addOrganizationRoles(builder: flatbuffers.Builder, organizationRolesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} applicationVersionOffset
         */
        static addApplicationVersion(builder: flatbuffers.Builder, applicationVersionOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} applicationFullNameOffset
         */
        static addApplicationFullName(builder: flatbuffers.Builder, applicationFullNameOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} applicationIdentifierOffset
         */
        static addApplicationIdentifier(builder: flatbuffers.Builder, applicationIdentifierOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endOwner(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class History {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {History}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): History;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.OwnerHistoryState}
         */
        state(): Trimble.Technology.TrimBim.Fbs.OwnerHistoryState;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.OwnerHistoryChangeAction}
         */
        changeAction(): Trimble.Technology.TrimBim.Fbs.OwnerHistoryChangeAction;
        /**
         * @returns {flatbuffers.Long}
         */
        creationDate(): flatbuffers.Long;
        /**
         * @returns {flatbuffers.Long}
         */
        lastModificationDate(): flatbuffers.Long;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Trimble.Technology.TrimBim.Fbs.OwnerHistoryState} state
         * @param {Trimble.Technology.TrimBim.Fbs.OwnerHistoryChangeAction} changeAction
         * @param {flatbuffers.Long} creationDate
         * @param {flatbuffers.Long} lastModificationDate
         * @returns {flatbuffers.Offset}
         */
        static createHistory(builder: flatbuffers.Builder, state: Trimble.Technology.TrimBim.Fbs.OwnerHistoryState, changeAction: Trimble.Technology.TrimBim.Fbs.OwnerHistoryChangeAction, creationDate: flatbuffers.Long, lastModificationDate: flatbuffers.Long): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Product {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Product}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Product;
        /**
         * @returns {number}
         */
        owner(): number;
        /**
         * @returns {number}
         */
        history(): number;
        /**
         * @returns {number}
         */
        name(): number;
        /**
         * @returns {number}
         */
        description(): number;
        /**
         * @returns {number}
         */
        objectType(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} owner
         * @param {number} history
         * @param {number} name
         * @param {number} description
         * @param {number} objectType
         * @returns {flatbuffers.Offset}
         */
        static createProduct(builder: flatbuffers.Builder, owner: number, history: number, name: number, description: number, objectType: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class ProductBinding {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {ProductBinding}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): ProductBinding;
        /**
         * @returns {number}
         */
        entityId(): number;
        /**
         * @returns {number}
         */
        productId(): number;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} entityId
         * @param {number} productId
         * @returns {flatbuffers.Offset}
         */
        static createProductBinding(builder: flatbuffers.Builder, entityId: number, productId: number): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class SinglePropertyDefinition {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {SinglePropertyDefinition}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): SinglePropertyDefinition;
        /**
         * @returns {number}
         */
        name(): number;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.PropertyType}
         */
        type(): Trimble.Technology.TrimBim.Fbs.PropertyType;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} name
         * @param {Trimble.Technology.TrimBim.Fbs.PropertyType} type
         * @returns {flatbuffers.Offset}
         */
        static createSinglePropertyDefinition(builder: flatbuffers.Builder, name: number, type: Trimble.Technology.TrimBim.Fbs.PropertyType): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class PropertySetDefinition {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {PropertySetDefinition}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): PropertySetDefinition;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {PropertySetDefinition=} obj
         * @returns {PropertySetDefinition}
         */
        static getRootAsPropertySetDefinition(bb: flatbuffers.ByteBuffer, obj?: PropertySetDefinition): PropertySetDefinition;
        /**
         * @returns {number}
         */
        name(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.SinglePropertyDefinition=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.SinglePropertyDefinition}
         */
        properties(index: number, obj?: Trimble.Technology.TrimBim.Fbs.SinglePropertyDefinition): Trimble.Technology.TrimBim.Fbs.SinglePropertyDefinition | null;
        /**
         * @returns {number}
         */
        propertiesLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startPropertySetDefinition(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} name
         */
        static addName(builder: flatbuffers.Builder, name: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} propertiesOffset
         */
        static addProperties(builder: flatbuffers.Builder, propertiesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPropertiesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endPropertySetDefinition(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class PropertySet {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {PropertySet}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): PropertySet;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {PropertySet=} obj
         * @returns {PropertySet}
         */
        static getRootAsPropertySet(bb: flatbuffers.ByteBuffer, obj?: PropertySet): PropertySet;
        /**
         * @returns {number}
         */
        definition(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        values(index: number): number | null;
        /**
         * @returns {number}
         */
        valuesLength(): number;
        /**
         * @returns {Uint32Array}
         */
        valuesArray(): Uint32Array | null;
        /**
         * @param {number} index
         * @returns {number}
         */
        entities(index: number): number | null;
        /**
         * @returns {number}
         */
        entitiesLength(): number;
        /**
         * @returns {Uint32Array}
         */
        entitiesArray(): Uint32Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startPropertySet(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} definition
         */
        static addDefinition(builder: flatbuffers.Builder, definition: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} valuesOffset
         */
        static addValues(builder: flatbuffers.Builder, valuesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createValuesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startValuesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} entitiesOffset
         */
        static addEntities(builder: flatbuffers.Builder, entitiesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createEntitiesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startEntitiesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endPropertySet(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class ModelProperties {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {ModelProperties}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): ModelProperties;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {ModelProperties=} obj
         * @returns {ModelProperties}
         */
        static getRootAsModelProperties(bb: flatbuffers.ByteBuffer, obj?: ModelProperties): ModelProperties;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.ProductBinding=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.ProductBinding}
         */
        productBindings(index: number, obj?: Trimble.Technology.TrimBim.Fbs.ProductBinding): Trimble.Technology.TrimBim.Fbs.ProductBinding | null;
        /**
         * @returns {number}
         */
        productBindingsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Product=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Product}
         */
        products(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Product): Trimble.Technology.TrimBim.Fbs.Product | null;
        /**
         * @returns {number}
         */
        productsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Owner=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Owner}
         */
        owners(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Owner): Trimble.Technology.TrimBim.Fbs.Owner | null;
        /**
         * @returns {number}
         */
        ownersLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.History=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.History}
         */
        histories(index: number, obj?: Trimble.Technology.TrimBim.Fbs.History): Trimble.Technology.TrimBim.Fbs.History | null;
        /**
         * @returns {number}
         */
        historiesLength(): number;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        names(index: number): string;
        names(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        namesLength(): number;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        descriptions(index: number): string;
        descriptions(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        descriptionsLength(): number;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        objectTypes(index: number): string;
        objectTypes(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        objectTypesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.PropertySet=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.PropertySet}
         */
        propertySetBindings(index: number, obj?: Trimble.Technology.TrimBim.Fbs.PropertySet): Trimble.Technology.TrimBim.Fbs.PropertySet | null;
        /**
         * @returns {number}
         */
        propertySetBindingsLength(): number;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        propertySetNames(index: number): string;
        propertySetNames(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        propertySetNamesLength(): number;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        propertyNames(index: number): string;
        propertyNames(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        propertyNamesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.PropertySetDefinition=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.PropertySetDefinition}
         */
        definitions(index: number, obj?: Trimble.Technology.TrimBim.Fbs.PropertySetDefinition): Trimble.Technology.TrimBim.Fbs.PropertySetDefinition | null;
        /**
         * @returns {number}
         */
        definitionsLength(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        lengthMeasures(index: number): number | null;
        /**
         * @returns {number}
         */
        lengthMeasuresLength(): number;
        /**
         * @returns {Float64Array}
         */
        lengthMeasuresArray(): Float64Array | null;
        /**
         * @param {number} index
         * @returns {number}
         */
        areaMeasures(index: number): number | null;
        /**
         * @returns {number}
         */
        areaMeasuresLength(): number;
        /**
         * @returns {Float64Array}
         */
        areaMeasuresArray(): Float64Array | null;
        /**
         * @param {number} index
         * @returns {number}
         */
        volumeMeasures(index: number): number | null;
        /**
         * @returns {number}
         */
        volumeMeasuresLength(): number;
        /**
         * @returns {Float64Array}
         */
        volumeMeasuresArray(): Float64Array | null;
        /**
         * @param {number} index
         * @returns {number}
         */
        massMeasures(index: number): number | null;
        /**
         * @returns {number}
         */
        massMeasuresLength(): number;
        /**
         * @returns {Float64Array}
         */
        massMeasuresArray(): Float64Array | null;
        /**
         * @param {number} index
         * @returns {number}
         */
        angleMeasures(index: number): number | null;
        /**
         * @returns {number}
         */
        angleMeasuresLength(): number;
        /**
         * @returns {Float64Array}
         */
        angleMeasuresArray(): Float64Array | null;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        stringValues(index: number): string;
        stringValues(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        stringValuesLength(): number;
        /**
         * @param {number} index
         * @returns {number}
         */
        doubleValues(index: number): number | null;
        /**
         * @returns {number}
         */
        doubleValuesLength(): number;
        /**
         * @returns {Float64Array}
         */
        doubleValuesArray(): Float64Array | null;
        /**
         * @param {number} index
         * @returns {flatbuffers.Long}
         */
        dateTimeValues(index: number): flatbuffers.Long | null;
        /**
         * @returns {number}
         */
        dateTimeValuesLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startModelProperties(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} productBindingsOffset
         */
        static addProductBindings(builder: flatbuffers.Builder, productBindingsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startProductBindingsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} productsOffset
         */
        static addProducts(builder: flatbuffers.Builder, productsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startProductsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} ownersOffset
         */
        static addOwners(builder: flatbuffers.Builder, ownersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createOwnersVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startOwnersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} historiesOffset
         */
        static addHistories(builder: flatbuffers.Builder, historiesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startHistoriesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} namesOffset
         */
        static addNames(builder: flatbuffers.Builder, namesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createNamesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startNamesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} descriptionsOffset
         */
        static addDescriptions(builder: flatbuffers.Builder, descriptionsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createDescriptionsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startDescriptionsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} objectTypesOffset
         */
        static addObjectTypes(builder: flatbuffers.Builder, objectTypesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createObjectTypesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startObjectTypesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} propertySetBindingsOffset
         */
        static addPropertySetBindings(builder: flatbuffers.Builder, propertySetBindingsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createPropertySetBindingsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPropertySetBindingsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} propertySetNamesOffset
         */
        static addPropertySetNames(builder: flatbuffers.Builder, propertySetNamesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createPropertySetNamesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPropertySetNamesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} propertyNamesOffset
         */
        static addPropertyNames(builder: flatbuffers.Builder, propertyNamesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createPropertyNamesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startPropertyNamesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} definitionsOffset
         */
        static addDefinitions(builder: flatbuffers.Builder, definitionsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createDefinitionsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startDefinitionsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} lengthMeasuresOffset
         */
        static addLengthMeasures(builder: flatbuffers.Builder, lengthMeasuresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createLengthMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startLengthMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} areaMeasuresOffset
         */
        static addAreaMeasures(builder: flatbuffers.Builder, areaMeasuresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createAreaMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startAreaMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} volumeMeasuresOffset
         */
        static addVolumeMeasures(builder: flatbuffers.Builder, volumeMeasuresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createVolumeMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startVolumeMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} massMeasuresOffset
         */
        static addMassMeasures(builder: flatbuffers.Builder, massMeasuresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createMassMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startMassMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} angleMeasuresOffset
         */
        static addAngleMeasures(builder: flatbuffers.Builder, angleMeasuresOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createAngleMeasuresVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startAngleMeasuresVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} stringValuesOffset
         */
        static addStringValues(builder: flatbuffers.Builder, stringValuesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createStringValuesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startStringValuesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} doubleValuesOffset
         */
        static addDoubleValues(builder: flatbuffers.Builder, doubleValuesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<number>} data
         * @returns {flatbuffers.Offset}
         */
        static createDoubleValuesVector(builder: flatbuffers.Builder, data: number[] | Uint8Array): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startDoubleValuesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} dateTimeValuesOffset
         */
        static addDateTimeValues(builder: flatbuffers.Builder, dateTimeValuesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Long>} data
         * @returns {flatbuffers.Offset}
         */
        static createDateTimeValuesVector(builder: flatbuffers.Builder, data: flatbuffers.Long[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startDateTimeValuesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endModelProperties(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class HierarchyNode {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {HierarchyNode}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): HierarchyNode;
        /**
         * @returns {number}
         */
        parentElementId(): number;
        /**
         * @returns {number}
         */
        childElementId(): number;
        /**
         * @returns {Trimble.Technology.TrimBim.Fbs.HierarchyType}
         */
        type(): Trimble.Technology.TrimBim.Fbs.HierarchyType;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} parentElementId
         * @param {number} childElementId
         * @param {Trimble.Technology.TrimBim.Fbs.HierarchyType} type
         * @returns {flatbuffers.Offset}
         */
        static createHierarchyNode(builder: flatbuffers.Builder, parentElementId: number, childElementId: number, type: Trimble.Technology.TrimBim.Fbs.HierarchyType): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class ModelEntities {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {ModelEntities}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): ModelEntities;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {ModelEntities=} obj
         * @returns {ModelEntities}
         */
        static getRootAsModelEntities(bb: flatbuffers.ByteBuffer, obj?: ModelEntities): ModelEntities;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Entity=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Entity}
         */
        entities(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Entity): Trimble.Technology.TrimBim.Fbs.Entity | null;
        /**
         * @returns {number}
         */
        entitiesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.HierarchyNode=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.HierarchyNode}
         */
        hierarchies(index: number, obj?: Trimble.Technology.TrimBim.Fbs.HierarchyNode): Trimble.Technology.TrimBim.Fbs.HierarchyNode | null;
        /**
         * @returns {number}
         */
        hierarchiesLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.Guid=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.Guid}
         */
        guidIdentifiers(index: number, obj?: Trimble.Technology.TrimBim.Fbs.Guid): Trimble.Technology.TrimBim.Fbs.Guid | null;
        /**
         * @returns {number}
         */
        guidIdentifiersLength(): number;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        stringIdentifiers(index: number): string;
        stringIdentifiers(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        stringIdentifiersLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.SpatialHash=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.SpatialHash}
         */
        spatialHashIdentifiers(index: number, obj?: Trimble.Technology.TrimBim.Fbs.SpatialHash): Trimble.Technology.TrimBim.Fbs.SpatialHash | null;
        /**
         * @returns {number}
         */
        spatialHashIdentifiersLength(): number;
        /**
         * @param {number} index
         * @returns {flatbuffers.Long}
         */
        dwgHandleIdentifiers(index: number): flatbuffers.Long | null;
        /**
         * @returns {number}
         */
        dwgHandleIdentifiersLength(): number;
        /**
         * @param {number} index
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array}
         */
        entityClasses(index: number): string;
        entityClasses(index: number, optionalEncoding: flatbuffers.Encoding): string | Uint8Array;
        /**
         * @returns {number}
         */
        entityClassesLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startModelEntities(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} entitiesOffset
         */
        static addEntities(builder: flatbuffers.Builder, entitiesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startEntitiesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} hierarchiesOffset
         */
        static addHierarchies(builder: flatbuffers.Builder, hierarchiesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startHierarchiesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} guidIdentifiersOffset
         */
        static addGuidIdentifiers(builder: flatbuffers.Builder, guidIdentifiersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startGuidIdentifiersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} stringIdentifiersOffset
         */
        static addStringIdentifiers(builder: flatbuffers.Builder, stringIdentifiersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createStringIdentifiersVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startStringIdentifiersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} spatialHashIdentifiersOffset
         */
        static addSpatialHashIdentifiers(builder: flatbuffers.Builder, spatialHashIdentifiersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startSpatialHashIdentifiersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} dwgHandleIdentifiersOffset
         */
        static addDwgHandleIdentifiers(builder: flatbuffers.Builder, dwgHandleIdentifiersOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Long>} data
         * @returns {flatbuffers.Offset}
         */
        static createDwgHandleIdentifiersVector(builder: flatbuffers.Builder, data: flatbuffers.Long[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startDwgHandleIdentifiersVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} entityClassesOffset
         */
        static addEntityClasses(builder: flatbuffers.Builder, entityClassesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createEntityClassesVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startEntityClassesVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endModelEntities(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class MetadataEntry {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {MetadataEntry}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): MetadataEntry;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {MetadataEntry=} obj
         * @returns {MetadataEntry}
         */
        static getRootAsMetadataEntry(bb: flatbuffers.ByteBuffer, obj?: MetadataEntry): MetadataEntry;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        key(): string | null;
        key(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Encoding=} optionalEncoding
         * @returns {string|Uint8Array|null}
         */
        value(): string | null;
        value(optionalEncoding: flatbuffers.Encoding): string | Uint8Array | null;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startMetadataEntry(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} keyOffset
         */
        static addKey(builder: flatbuffers.Builder, keyOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} valueOffset
         */
        static addValue(builder: flatbuffers.Builder, valueOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endMetadataEntry(builder: flatbuffers.Builder): flatbuffers.Offset;
    }
}
/**
 * @constructor
 */
export declare namespace Trimble.Technology.TrimBim.Fbs {
    class Model {
        /**
         * @type {flatbuffers.ByteBuffer}
         */
        bb: flatbuffers.ByteBuffer;
        /**
         * @type {number}
         */
        bb_pos: number;
        /**
         * @param {number} i
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {Model}
         */
        __init(i: number, bb: flatbuffers.ByteBuffer): Model;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @param {Model=} obj
         * @returns {Model}
         */
        static getRootAsModel(bb: flatbuffers.ByteBuffer, obj?: Model): Model;
        /**
         * @param {flatbuffers.ByteBuffer} bb
         * @returns {boolean}
         */
        static bufferHasIdentifier(bb: flatbuffers.ByteBuffer): boolean;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.ModelEntities=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.ModelEntities|null}
         */
        entities(obj?: Trimble.Technology.TrimBim.Fbs.ModelEntities): Trimble.Technology.TrimBim.Fbs.ModelEntities | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.ModelProperties=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.ModelProperties|null}
         */
        properties(obj?: Trimble.Technology.TrimBim.Fbs.ModelProperties): Trimble.Technology.TrimBim.Fbs.ModelProperties | null;
        /**
         * @param {Trimble.Technology.TrimBim.Fbs.ModelGeometry=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.ModelGeometry|null}
         */
        geometry(obj?: Trimble.Technology.TrimBim.Fbs.ModelGeometry): Trimble.Technology.TrimBim.Fbs.ModelGeometry | null;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.MapConversion=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.MapConversion}
         */
        mapConversions(index: number, obj?: Trimble.Technology.TrimBim.Fbs.MapConversion): Trimble.Technology.TrimBim.Fbs.MapConversion | null;
        /**
         * @returns {number}
         */
        mapConversionsLength(): number;
        /**
         * @param {number} index
         * @param {Trimble.Technology.TrimBim.Fbs.MetadataEntry=} obj
         * @returns {Trimble.Technology.TrimBim.Fbs.MetadataEntry}
         */
        metadata(index: number, obj?: Trimble.Technology.TrimBim.Fbs.MetadataEntry): Trimble.Technology.TrimBim.Fbs.MetadataEntry | null;
        /**
         * @returns {number}
         */
        metadataLength(): number;
        /**
         * @param {flatbuffers.Builder} builder
         */
        static startModel(builder: flatbuffers.Builder): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} entitiesOffset
         */
        static addEntities(builder: flatbuffers.Builder, entitiesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} propertiesOffset
         */
        static addProperties(builder: flatbuffers.Builder, propertiesOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} geometryOffset
         */
        static addGeometry(builder: flatbuffers.Builder, geometryOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} mapConversionsOffset
         */
        static addMapConversions(builder: flatbuffers.Builder, mapConversionsOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createMapConversionsVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startMapConversionsVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} metadataOffset
         */
        static addMetadata(builder: flatbuffers.Builder, metadataOffset: flatbuffers.Offset): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {Array.<flatbuffers.Offset>} data
         * @returns {flatbuffers.Offset}
         */
        static createMetadataVector(builder: flatbuffers.Builder, data: flatbuffers.Offset[]): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {number} numElems
         */
        static startMetadataVector(builder: flatbuffers.Builder, numElems: number): void;
        /**
         * @param {flatbuffers.Builder} builder
         * @returns {flatbuffers.Offset}
         */
        static endModel(builder: flatbuffers.Builder): flatbuffers.Offset;
        /**
         * @param {flatbuffers.Builder} builder
         * @param {flatbuffers.Offset} offset
         */
        static finishModelBuffer(builder: flatbuffers.Builder, offset: flatbuffers.Offset): void;
    }
}
