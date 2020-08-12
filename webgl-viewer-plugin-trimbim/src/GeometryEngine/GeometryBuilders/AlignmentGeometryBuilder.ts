import { Geometry, GeometryBuilder, ObjectGeometryContainer } from "./GeometryBuilder";
import { Trimble } from "../../TrimBim_generated";
import { HitPoint } from "../HitPoint";
import { Box3, Frustum, Matrix4, Ray, Vector2, Vector3 } from "../ThreeMath";
import { InstanceManager } from "../InstanceManager";
import { BatchCluster } from "../BatchCluster";
import { expandClusterBoundingBox } from "../ClusterManager";
import { ObjectType } from "../../Model/ModelBuilderTypes";
import { LodManager } from "../LodManager";
import { TrimbimGeometryType } from "../../interfaces";

import Fbs = Trimble.Technology.TrimBim.Fbs;
import { pickOnLineString } from "../Pickers";

export class AlignmentGeometryBuilder extends GeometryBuilder {
    private grid: Map<string, BatchCluster>;
    private horizontSegmentOffsets: Map<number, number[]>;
    private grid_size: number;

    public readonly geometryType = TrimbimGeometryType.AlignmentCurve;
    public readonly producedType = ObjectType.LINE;

    constructor(private modelId: string, geometry: Fbs.ModelGeometry, private instanceManager: InstanceManager, private _lodManager: LodManager) {
        super(geometry);
        this.indexAlignments();
        this.prepareModelTypes();
    }

    private indexAlignments(): void {
        this.grid_size = this._lodManager.getAlignmentClusterSize();
        this.horizontSegmentOffsets = new Map();

        this.grid = new Map();

        const placement = new Matrix4();
        const vec3 = new Vector3();
        const id = new Int32Array([0, 0, 0]);
        const boundingBox = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0];

        const instance = new Fbs.GeometryInstance();
        const definition = new Fbs.GeometryDefinition();

        for (let instanceId = 0, instancesLength = this.geometry.instancesLength(); instanceId < instancesLength; instanceId++) {
            this.geometry.instances(instanceId, instance);
            this.geometry.definitions(instance.definitionId(), definition);

            if (definition.type() === TrimbimGeometryType.AlignmentCurve) {
                const alignment = this.geometry.alignmentCurves(definition.index()); // is this correct?
                const spans = AlignmentGeometryBuilder.buildSpans(alignment, 0.1);
                const boxes = AlignmentGeometryBuilder.buildSpanBoundingBoxes(alignment, spans);
                let spanIndex = 0;
                if (boxes) {
                    for (const aabb of boxes) {
                        this.instanceManager.getInstanceTransform(instanceId, placement);
                        aabb.applyMatrix4(placement);
                        aabb.getCenter(vec3);

                        const x_diff = vec3.x % this.grid_size;
                        const y_diff = vec3.y % this.grid_size;
                        const z_diff = vec3.z % this.grid_size;

                        id[0] = vec3.x - x_diff;
                        id[1] = vec3.y - y_diff;
                        id[2] = vec3.z - z_diff;

                        const strId = `${id[0]},${id[1]},${id[2]}`;
                        aabb.min.toArray(boundingBox, 0);
                        aabb.max.toArray(boundingBox, 3);

                        const span = spans[spanIndex];
                        span.instanceId = instanceId;
                        span.first = spanIndex === 0;
                        span.last = spanIndex === boxes.length - 1;

                        if (this.grid.has(strId)) {
                            const cluster = this.grid.get(strId);
                            expandClusterBoundingBox(cluster, boundingBox, 0);
                        } else {
                            const cluster = new BatchCluster(this.modelId, new Int32Array(id));
                            expandClusterBoundingBox(cluster, boundingBox, 0);
                            this.grid.set(strId, cluster);
                        }

                        spanIndex++;
                    }
                }

                const horCurve = alignment.horizontalCurve();
                let horizontalDistance = horCurve.startAlongDistance();
                const horizontSegmentOffsets = [];

                for (let index = 0, l = horCurve.segmentTypesLength(); index < l; index++) {
                    horizontSegmentOffsets.push(horizontalDistance);
                    const segment = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(horCurve, index);
                    horizontalDistance += segment.segmentLength();
                }

                this.horizontSegmentOffsets.set(instanceId, horizontSegmentOffsets);
            }
        }
    }

    public prepareModelTypes(): void {
        for (let i = 0; i < this.geometry.alignmentCurvesLength(); i++) {
            const alignment = this.geometry.alignmentCurves(i);
            this.buffers[i] = this.calculateBufferSizes(alignment);
        }
    }

    getGeometryContainer(geometryIndex: number, buildIfEmpty: boolean = true): ObjectGeometryContainer {
        const geometry = this.buffers[geometryIndex];

        if (geometry && !geometry.vertices && buildIfEmpty) {
            const alignment = this.geometry.alignmentCurves(geometryIndex);
            this.buffers[geometryIndex] = this.build(alignment, geometry);
        }

        return { geometry: geometry, producedType: this.producedType };
    }

    calculateBufferSizes(alignment: Fbs.AlignmentCurve): Geometry {
        const tolerance = 0.1; // to say something (TODO)
        const totalLength = AlignmentGeometryBuilder.computeTesselationCount(alignment, tolerance) * 6;

        return {
            indicesLength: 0,
            verticesLength: totalLength,
            normalsLength: 0,
            uvsLength: 0,
            pointSizesLength: 0,
            indexPointer: 0,
            vertexPointer: 0
        };
    }

    build(
        alignment: Fbs.AlignmentCurve,
        buffer: Geometry
    ): Geometry {
        buffer.vertices = new Float32Array(buffer.verticesLength);
        buffer.normals = new Int16Array(buffer.normalsLength);
        const tolerance = 0.1; // to say something (TODO)
        AlignmentGeometryBuilder.buildSegments(alignment, tolerance, buffer);

        return buffer;
    }

    pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return this.pickEdge(geometryIndex, ray, frustum);
    }

    pickSurface(geometryIndex: number, ray: Ray): HitPoint[] {
        return undefined;
    }

    pickEdge(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return pickOnLineString(this.getGeometryContainer(geometryIndex).geometry.vertices, ray).filter(h => frustum.containsPoint(h.point));
    }

    pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[] {
        return undefined;
    }

    public static buildSpanBoundingBoxes = (() => {
        const point = new Vector3();
        const xy = new Vector2();

        return (alignment: Trimble.Technology.TrimBim.Fbs.AlignmentCurve, spans: Span[]) => {
            const boundingBoxes: Box3[] = [];

            if (null === spans) {
                return;
            }

            const horCurve = alignment.horizontalCurve();
            const horizontalDistance = horCurve.startAlongDistance();
            const horizontSegmentOffsets = [];

            {
                let distance = horizontalDistance;
                for (let index = 0, l = horCurve.segmentTypesLength(); index < l; index++) {
                    horizontSegmentOffsets.push(distance);
                    const segment = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(horCurve, index);
                    distance += segment.segmentLength();
                }
            }

            const verCurve = alignment.verticalCurve();
            for (const span of spans) {
                if (span.hasHorizontalCurve && span.hasVerticalCurve) {
                    const boundingBox = new Box3();

                    const hSegType = horCurve.segmentTypes(span.horizontalCurveIndex);
                    const horizontalSegment = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(
                        horCurve,
                        span.horizontalCurveIndex
                    );

                    const vSegType = verCurve.segmentTypes(span.verticalCurveIndex);
                    const verticalSegment = AlignmentGeometryBuilder.verticalCurveGetSegmentAt(
                        verCurve,
                        span.verticalCurveIndex
                    );
                    const horizontalCount = AlignmentGeometryBuilder.getTessellationCountHorizontal(
                        hSegType
                    ); // doesn't seem like these are very used => , span.StartDistance, span.HorizontalLength);
                    const verticalCount = AlignmentGeometryBuilder.getTessellationCountVertical(vSegType); // doesn't seem like these are very used => , span.StartDistance, span.HorizontalLength);

                    const tessellationCount = Math.max(horizontalCount, verticalCount);

                    const horizontalSegmentOffset =
                        horizontSegmentOffsets[span.horizontalCurveIndex];

                    for (let i = 0; i <= tessellationCount; i++) {
                        const distanceStart = span.startDistance;
                        const distanceLength = span.horizontalLength;
                        const scale = i / tessellationCount;
                        const distance = distanceStart + scale * distanceLength;
                        const length = distance - horizontalSegmentOffset;

                        AlignmentGeometryBuilder.horizontalSegmentGetPointAt(
                            hSegType,
                            horizontalSegment,
                            length,
                            xy
                        );
                        point.set(
                            xy.x,
                            xy.y,
                            AlignmentGeometryBuilder.segmentGetElevationAt(
                                vSegType,
                                verticalSegment,
                                distance
                            )
                        );

                        boundingBox.expandByPoint(point);
                    }

                    boundingBoxes.push(boundingBox);
                }
            }

            return boundingBoxes;
        };
    })();

    public static computeTesselationCount(
        alignment: Fbs.AlignmentCurve,
        tolerance: number
    ): number {
        let totalTesselationCount = 0;
        const spans = AlignmentGeometryBuilder.buildSpans(alignment, tolerance);

        if (null === spans) {
            return;
        }

        const horCurve = alignment.horizontalCurve();
        const horizontalDistance = horCurve.startAlongDistance();
        const horizontSegmentOffsets = [];

        {
            let distance = horizontalDistance;
            for (let index = 0, l = horCurve.segmentTypesLength(); index < l; index++) {
                horizontSegmentOffsets.push(distance);
                const segment = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(horCurve, index);
                distance += segment.segmentLength();
            }
        }

        const verCurve = alignment.verticalCurve();
        for (const span of spans) {
            if (span.hasHorizontalCurve && span.hasVerticalCurve) {
                const hSegType = horCurve.segmentTypes(span.horizontalCurveIndex);
                const vSegType = verCurve.segmentTypes(span.verticalCurveIndex);
                const horizontalCount = AlignmentGeometryBuilder.getTessellationCountHorizontal(hSegType); // doesn't seem like these are vere used => , span.StartDistance, span.HorizontalLength);
                const verticalCount = AlignmentGeometryBuilder.getTessellationCountVertical(vSegType); // doesn't seem like these are vere used => , span.StartDistance, span.HorizontalLength);

                const tessellationCount = Math.max(horizontalCount, verticalCount);

                totalTesselationCount += tessellationCount;
            }
        }
        return totalTesselationCount;
    }

    public static buildSegments = (() => {
        const previousXy = new Vector2();
        const xy = new Vector2();
        const point = new Vector3();
        const previous = new Vector3();

        return (
            alignment: Trimble.Technology.TrimBim.Fbs.AlignmentCurve,
            tolerance: number,
            buffer: Geometry
        ) => {
            const spans = AlignmentGeometryBuilder.buildSpans(alignment, tolerance);

            if (null === spans) {
                return;
            }

            const horCurve = alignment.horizontalCurve();
            let horizontalDistance = horCurve.startAlongDistance();
            const horizontSegmentOffsets = [];

            for (let index = 0, l = horCurve.segmentTypesLength(); index < l; index++) {
                horizontSegmentOffsets.push(horizontalDistance);
                const segment = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(horCurve, index);
                horizontalDistance += segment.segmentLength();
            }

            const verCurve = alignment.verticalCurve();
            for (const span of spans) {
                if (span.hasHorizontalCurve && span.hasVerticalCurve) {
                    const hSegType = horCurve.segmentTypes(span.horizontalCurveIndex);
                    const horizontalSegment = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(
                        horCurve,
                        span.horizontalCurveIndex
                    );

                    const vSegType = verCurve.segmentTypes(span.verticalCurveIndex);
                    const verticalSegment = AlignmentGeometryBuilder.verticalCurveGetSegmentAt(
                        verCurve,
                        span.verticalCurveIndex
                    );
                    const horizontalCount = AlignmentGeometryBuilder.getTessellationCountHorizontal(
                        hSegType
                    ); // doesn't seem like these are vere used => , span.StartDistance, span.HorizontalLength);
                    const verticalCount = AlignmentGeometryBuilder.getTessellationCountVertical(vSegType); // doesn't seem like these are vere used => , span.StartDistance, span.HorizontalLength);

                    const tessellationCount = Math.max(horizontalCount, verticalCount);

                    const horizontalSegmentOffset =
                        horizontSegmentOffsets[span.horizontalCurveIndex];

                    AlignmentGeometryBuilder.horizontalSegmentGetPointAt(
                        hSegType,
                        horizontalSegment,
                        span.startDistance - horizontalSegmentOffset,
                        previousXy
                    );
                    previous.set(
                        previousXy.x,
                        previousXy.y,
                        AlignmentGeometryBuilder.segmentGetElevationAt(
                            vSegType,
                            verticalSegment,
                            span.startDistance
                        )
                    );

                    let previousDistance = span.startDistance;

                    for (let i = 1; i <= tessellationCount; i++) {
                        const distanceStart = span.startDistance;
                        const distanceLength = span.horizontalLength;
                        const scale = i / tessellationCount;
                        const distance = distanceStart + scale * distanceLength;

                        AlignmentGeometryBuilder.horizontalSegmentGetPointAt(
                            hSegType,
                            horizontalSegment,
                            distance - horizontalSegmentOffset,
                            xy
                        );
                        point.set(
                            xy.x,
                            xy.y,
                            AlignmentGeometryBuilder.segmentGetElevationAt(
                                vSegType,
                                verticalSegment,
                                distance
                            )
                        );

                        buffer.vertices[buffer.vertexPointer] = previous.x;
                        buffer.vertices[buffer.vertexPointer + 1] = previous.y;
                        buffer.vertices[buffer.vertexPointer + 2] = previous.z;

                        buffer.vertices[buffer.vertexPointer + 3] = point.x;
                        buffer.vertices[buffer.vertexPointer + 4] = point.y;
                        buffer.vertices[buffer.vertexPointer + 5] = point.z;
                        buffer.vertexPointer += 6;

                        previous.copy(point);
                        previousDistance = distance;
                    }
                }
            }
        };
    })();

    static horizontalCurveGetSegmentAt(horCurve: Trimble.Technology.TrimBim.Fbs.HorizontalCurve, index: number): Fbs.HorizontalLineSegment {
        let counter = 0;
        const segType = horCurve.segmentTypes(index);

        for (let i = 0; i < index; i++) {
            if (horCurve.segmentTypes(i) === segType) {
                counter = counter + 1;
            }
        }

        switch (segType) {
            case Fbs.HorizontalSegmentType.LineSegment:
                return horCurve.lineSegments(counter);
            case Fbs.HorizontalSegmentType.CircularArcSegment:
                return horCurve.circularArcSegments(counter);
            case Fbs.HorizontalSegmentType.ClothoidalArcSegment:
                return horCurve.clothoidalArcSegments(counter);
            case Fbs.HorizontalSegmentType.TransientCurveSegment:
                return horCurve.transitionArcSegments(counter);
        }
    }

    static verticalCurveGetSegmentAt(verCurve: Fbs.VerticalCurve, index: number): Fbs.VerticalLineSegment | Fbs.VerticalCircularArcSegment | Fbs.VerticalParabolicArcSegment {
        let counter = 0;
        const segType = verCurve.segmentTypes(index);

        for (let i = 0; i < index; i++) {
            if (verCurve.segmentTypes(i) === segType) {
                counter = counter + 1;
            }
        }

        switch (segType) {
            case Fbs.VerticalSegmentType.LineSegment:
                return verCurve.lineSegments(counter);
            case Fbs.VerticalSegmentType.CircularArcSegment:
                return verCurve.circularArcSegments(counter);
            case Fbs.VerticalSegmentType.ParabolicArcSegment:
                return verCurve.parabolicArcSegments(counter);
        }
    }

    static horizontalSegmentGetPointAt = (() => {
        const direction = new Vector2();
        const startPoint = new Vector2();
        const angleVec2 = new Vector2();

        return (
            horizontalSegmentType: Fbs.HorizontalSegmentType,
            horizontalSegment: any,
            distance: number,
            target: Vector2
        ) => {
            switch (horizontalSegmentType) {
                case Fbs.HorizontalSegmentType.LineSegment: {
                    if (distance < 0) {
                        distance = 0;
                    } else if (distance > horizontalSegment.segmentLength()) {
                        distance = horizontalSegment.segmentLength();
                    }

                    target.setX(
                        horizontalSegment.startPoint().x() +
                            distance * Math.cos(horizontalSegment.startDirection())
                    );
                    target.setY(
                        horizontalSegment.startPoint().y() +
                            distance * Math.sin(horizontalSegment.startDirection())
                    );
                    break;
                }
                case Fbs.HorizontalSegmentType.CircularArcSegment: {
                    const radius = horizontalSegment.radius();
                    const isCCW = horizontalSegment.isCCW();
                    const deltaAngle = distance / radius;
                    const startAngle =
                        horizontalSegment.startDirection() + (isCCW ? -Math.PI : Math.PI) / 2;

                    const angle = startAngle + (isCCW ? deltaAngle : -deltaAngle);
                    const originDirection =
                        horizontalSegment.startDirection() + (isCCW ? Math.PI : -Math.PI) / 2;
                    direction.set(
                        Math.cos(originDirection) * radius,
                        Math.sin(originDirection) * radius
                    );

                    startPoint.set(
                        horizontalSegment.startPoint().x(),
                        horizontalSegment.startPoint().y()
                    );
                    startPoint.add(direction);

                    target.addVectors(
                        startPoint,
                        angleVec2.set(Math.cos(angle) * radius, Math.sin(angle) * radius)
                    );
                    break;
                }
                case Fbs.HorizontalSegmentType.ClothoidalArcSegment: {
                    break;
                }
                case Fbs.HorizontalSegmentType.TransientCurveSegment: {
                    switch (horizontalSegment.type()) {
                        case Fbs.HorizontalTransitionCurveType.ClothoidCurve:
                            if (
                                horizontalSegment.isStartRadiusCCW() ===
                                horizontalSegment.isEndRadiusCCW()
                            ) {
                                return AlignmentGeometryBuilder.segmentClothoidGetPointAt(
                                    horizontalSegment,
                                    distance,
                                    target
                                );
                            }

                            break;
                        case Fbs.HorizontalTransitionCurveType.BiquadraticParabola:
                        case Fbs.HorizontalTransitionCurveType.BlossCurve:
                        case Fbs.HorizontalTransitionCurveType.CosineCurve:
                        case Fbs.HorizontalTransitionCurveType.SineCurve:
                            console.error(
                                "horizontal segment of type " +
                                    horizontalSegment.type() +
                                    " not yet implemented"
                            );
                            break;
                    }
                    break;
                }
            }

            return new Vector2();
        };
    })();

    static segmentClothoidGetPointAt = (() => {
        const tmp = new Vector2();

        return (
            clothoid: Fbs.HorizontalTransitionArcSegment,
            distance: number,
            target: Vector2
        ) => {
            const clothoidSpaceLocation = AlignmentGeometryBuilder.segmentClothoidSpaceLocation(
                clothoid,
                distance
            );
            const u = clothoidSpaceLocation.x;
            const v = clothoidSpaceLocation.y;
            const directionCos = Math.cos(clothoid.startDirection());
            const directionSin = Math.sin(clothoid.startDirection());
            // TODO; replace with vector dot-product...

            target.set(clothoid.startPoint().x(), clothoid.startPoint().y());

            if (clothoid.isStartRadiusCCW()) {
                target.add(
                    tmp.set(
                        directionCos * u - directionSin * v,
                        directionSin * u + directionCos * v
                    )
                );
            } else {
                target.add(
                    tmp.set(
                        directionCos * u + directionSin * v,
                        directionSin * u - directionCos * v
                    )
                );
            }
        };
    })();

    static segmentClothoidSpaceLocation(
        clothoid: Fbs.HorizontalTransitionArcSegment,
        distance: number
    ): Vector2 {
        if (clothoid.startRadius() === clothoid.endRadius()) {
            const resultPoint = new Vector2();
            resultPoint.setX(distance);
            return resultPoint;
        }

        let aa: number; // b == clothoid parameter squared.
        if (clothoid.startRadius() === 0.0) {
            aa = Math.abs(clothoid.endRadius() * clothoid.segmentLength());
        } else if (clothoid.endRadius() === 0.0) {
            aa = Math.abs(clothoid.startRadius() * clothoid.segmentLength());
        } else {
            aa = Math.abs(
                (clothoid.segmentLength() * clothoid.startRadius() * clothoid.endRadius()) /
                    (clothoid.startRadius() - clothoid.endRadius())
            );
        }
        if (aa === 0) {
            return new Vector2();
        }
        const t1 = clothoid.startRadius() !== 0.0 ? Math.abs(aa / clothoid.startRadius()) : 0.0;
        const t2 = clothoid.endRadius() !== 0.0 ? Math.abs(aa / clothoid.endRadius()) : 0.0;
        const s1 = Math.sign(t2 - t1) * t1;
        const s2 = s1 + distance;
        const e = Math.sign(s1 + s2) * Math.sign(clothoid.startRadius() + clothoid.endRadius());
        const f1 = (e * s1 * s1) / aa / 2.0;
        const f2 = (e * s2 * s2) / aa / 2.0;
        const x1 = s1 * AlignmentGeometryBuilder.cloCos(f1);
        const y1 = s1 * AlignmentGeometryBuilder.cloSin(f1);
        const x2 = s2 * AlignmentGeometryBuilder.cloCos(f2);
        const y2 = s2 * AlignmentGeometryBuilder.cloSin(f2);
        const sf = Math.sin(f1);
        const cf = Math.cos(f1);
        return new Vector2(+cf * (x2 - x1) + sf * (y2 - y1), -sf * (x2 - x1) + cf * (y2 - y1));
    }

    static cloCos(t: number): number {
        const tt = t * t;
        return (
            1.0 -
            tt *
                (0.1 -
                    tt *
                        (1.0 / 216.0 -
                            tt *
                                (1.0 / 9360.0 -
                                    tt *
                                        (1.0 / 685440.0 -
                                            tt *
                                                (1.0 / 76204800.0 -
                                                    tt *
                                                        (1.0 / 11975040000.0 -
                                                            tt / 2528170444800.0))))))
        );
    }

    static cloSin(t: number): number {
        const tt = t * t;
        return (
            t *
            (1.0 / 3.0 -
                tt *
                    (1.0 / 42.0 -
                        tt *
                            (1.0 / 1320.0 -
                                tt *
                                    (1.0 / 75600.0 -
                                        tt *
                                            (1.0 / 6894720.0 -
                                                tt *
                                                    (1.0 / 918086400.0 -
                                                        tt *
                                                            (1.0 / 168129561600.0 -
                                                                tt / 40537905408000.0)))))))
        );
    }

    static segmentGetElevationAt(
        vertSegmentType: Fbs.VerticalSegmentType,
        verticalSegment: Fbs.VerticalLineSegment | Fbs.VerticalCircularArcSegment | Fbs.VerticalParabolicArcSegment,
        distance: number
    ): number {
        const distanceDelta = distance - verticalSegment.startDistAlong();
        if (distanceDelta < 0) {
            distance = 0;
        } else if (distanceDelta > verticalSegment.horizontalLength()) {
            distance = verticalSegment.horizontalLength();
        } else {
            distance = distanceDelta;
        }

        switch (vertSegmentType) {
            case Fbs.VerticalSegmentType.LineSegment: {
                return verticalSegment.startHeight() + verticalSegment.startGradient() * distance;
            }
            case Fbs.VerticalSegmentType.CircularArcSegment: {
                const segment = verticalSegment as Fbs.VerticalCircularArcSegment;
                const z0 = verticalSegment.startHeight();
                const g1 = verticalSegment.startGradient();
                const r = segment.radius();
                const x = distance;

                const gx = Math.sqrt(1 + g1 * g1);
                const zc = r / gx;
                if (segment.isConvex()) {
                    let ds = x - r * (g1 / gx);
                    if (ds > r) ds = r; // return only valid values, crop segment length to the provided circle.
                    return z0 + Math.sqrt(r * r - ds * ds) - zc;
                } else {
                    let ds = x + r * (g1 / gx);
                    if (ds > r) ds = r; // return only valid values, crop segment length to the provided circle.
                    return z0 - Math.sqrt(r * r - ds * ds) + zc;
                }
            }
            case Fbs.VerticalSegmentType.ParabolicArcSegment: {
                const segment = verticalSegment as Fbs.VerticalParabolicArcSegment;
                const R = !segment.isConvex()
                    ? segment.parabolaConstant()
                    : -segment.parabolaConstant();
                const z0 = verticalSegment.startHeight();
                const g0 = verticalSegment.startGradient();
                const g1 = distance / R + g0 + g0;
                return (distance * g1) / 2.0 + z0;
            }
        }

        return undefined;
    }

    static getTessellationCountHorizontal(horizontalSegmentType: Fbs.HorizontalSegmentType, lodLevel: number = 1): number {
        switch (horizontalSegmentType) {
            case Fbs.HorizontalSegmentType.LineSegment: {
                return 1;
            }
            case Fbs.HorizontalSegmentType.CircularArcSegment: {
                return lodLevel * 3;
            }
            case Fbs.HorizontalSegmentType.TransientCurveSegment: {
                return lodLevel * 3;
            }
        }

        return 1;
    }

    static getTessellationCountVertical(verticalSegmentType: Fbs.VerticalSegmentType, lodLevel: number = 1): number {
        switch (verticalSegmentType) {
            case Fbs.VerticalSegmentType.LineSegment: {
                return 1;
            }
            case Fbs.VerticalSegmentType.CircularArcSegment: {
                return lodLevel * 3;
            }
            case Fbs.VerticalSegmentType.ParabolicArcSegment: {
                return lodLevel * 3;
            }
        }
        return 1;
    }

    static buildSpans(alignmentCurve: Fbs.AlignmentCurve, distanceTolerance: number): Span[] {
        const breaks = AlignmentGeometryBuilder.buildVerticalBreaks(
            alignmentCurve.verticalCurve(),
            distanceTolerance
        );
        if (null === breaks) {
            return null;
        }

        const spans: Span[] = [];

        {
            const horCurve = alignmentCurve.horizontalCurve();
            let horizontalDistance = horCurve.startAlongDistance();
            for (let index = 0, l = horCurve.segmentTypesLength(); index < l; index++) {
                breaks.push(new AlignmentBreak(horizontalDistance, false, false, index));
                const curve = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(horCurve, index);
                const segLength = curve.segmentLength();
                horizontalDistance = horizontalDistance + segLength;
            }

            // end the horizontal too.
            breaks.push(new AlignmentBreak(horizontalDistance, false, false, -1));

            breaks.sort((a, b) => {
                if (a.Distance < b.Distance) {
                    return -1;
                }

                if (a.Distance > b.Distance) {
                    return 1;
                }

                return 0;
            });
        }

        {
            let verticalIndex = -1;
            let horizontalIndex = -1;
            let hasStart = false;
            let horizontalDistance = Number.MIN_VALUE;

            for (let i = 0, l = breaks.length; i < l; i++) {
                const b = breaks[i];
                if (hasStart) {
                    if (horizontalIndex !== -1 || verticalIndex !== -1) {
                        if (b.Distance - horizontalDistance > distanceTolerance) {
                            spans.push(
                                new Span(
                                    horizontalIndex !== -1,
                                    verticalIndex !== -1,
                                    horizontalIndex,
                                    verticalIndex,
                                    horizontalDistance,
                                    b.Distance - horizontalDistance
                                )
                            );
                        }
                    }
                }

                if (b.IsVertical) {
                    verticalIndex = b.CurveIndex;
                } else {
                    horizontalIndex = b.CurveIndex;
                }

                hasStart = true;
                horizontalDistance = b.Distance;
            }
        }
        return spans;
    }

    static buildVerticalBreaks(
        verticalCurve: Fbs.VerticalCurve,
        distanceTolerance: number
    ): AlignmentBreak[] {
        if (verticalCurve.segmentTypesLength() === 0) {
            return null;
        }

        const alignmentBreaks: AlignmentBreak[] = [];

        let previousEnd = AlignmentGeometryBuilder.verticalCurveGetSegmentAt(
            verticalCurve,
            0
        ).startDistAlong();

        for (let i = 0, l = verticalCurve.segmentTypesLength(); i < l; i++) {
            const curve = AlignmentGeometryBuilder.verticalCurveGetSegmentAt(verticalCurve, i);

            const overlap = previousEnd - curve.startDistAlong();

            if (overlap > distanceTolerance) {
                // fit values, use previousEnd as the position for this.
                // is any of this valid anymore?
                const usableSegmentLength = curve.horizontalLength() - overlap;
                if (usableSegmentLength > distanceTolerance) {
                    alignmentBreaks.push(new AlignmentBreak(previousEnd, true, true, i));
                    previousEnd += usableSegmentLength;
                }
            } else if (overlap < -distanceTolerance) {
                // add gap
                alignmentBreaks.push(new AlignmentBreak(previousEnd, true, false, -1));

                // add segment.
                alignmentBreaks.push(new AlignmentBreak(curve.startDistAlong(), true, true, i));
                previousEnd = curve.startDistAlong() + curve.horizontalLength();
            } else {
                // use as it is.
                alignmentBreaks.push(new AlignmentBreak(curve.startDistAlong(), true, true, i));
                previousEnd = curve.startDistAlong() + curve.horizontalLength();
            }
        }

        alignmentBreaks.push(new AlignmentBreak(previousEnd, true, false, -1));

        return alignmentBreaks;
    }
}

export class AlignmentBreak {
    constructor(distance: number, isVertical: boolean, hasCurve: boolean, curveIndex: number) {
        this.Distance = distance;
        this.IsVertical = isVertical;
        this.HasCurve = hasCurve;
        this.CurveIndex = curveIndex;
    }

    Distance: number;
    IsVertical: boolean;
    HasCurve: boolean;
    CurveIndex: number;
}

export class Span {
    instanceId: number;
    first: boolean;
    last: boolean;

    constructor(
        public hasHorizontalCurve: boolean,
        public hasVerticalCurve: boolean,
        public horizontalCurveIndex: number,
        public verticalCurveIndex: number,
        public startDistance: number,
        public horizontalLength: number
    ) {}
}
