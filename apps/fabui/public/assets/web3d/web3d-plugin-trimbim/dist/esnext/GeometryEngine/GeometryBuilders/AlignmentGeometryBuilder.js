import { Vector2, Vector3 } from "three";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { pickOnLineGeometry } from "../pick-utils.js";
import { LineGeometryBuilder } from "./LineGeometryBuilder.js";
import { HorizontalSegmentType, HorizontalTransitionCurveType, VerticalSegmentType } from "../../TrimBim_generated/index.js";
export class AlignmentGeometryBuilder extends LineGeometryBuilder {
    geometryType = TrimbimGeometryType.AlignmentCurve;
    snapGeometryType = 1 /* GeometryType.LINE */;
    createGeometryPrototypes() {
        for (let i = 0, l = this.geometry.alignmentCurvesLength(); i < l; i++) {
            const alignment = this.geometry.alignmentCurves(i);
            this.setGeometryPrototype(i, this.createGeometryPrototype(alignment));
        }
    }
    getGeometries(geometryIndex, buildIfEmpty = true) {
        const geometry = this.getCachedGeometryData(geometryIndex);
        if (geometry && !geometry.positions && buildIfEmpty) {
            const alignment = this.geometry.alignmentCurves(geometryIndex);
            this.build(alignment, geometry);
            this.calculateMemSizeAndCache(geometryIndex, geometry);
        }
        return geometry;
    }
    createGeometryPrototype(alignment) {
        const tolerance = 0.1; // to say something (TODO)
        const totalLength = AlignmentGeometryBuilder.computeTesselationCount(alignment, tolerance) * 6;
        return {
            objectType: 1 /* ObjectType.LINE */,
            positionsLength: totalLength
        };
    }
    build(alignment, buffer) {
        buffer.positions = new Float64Array(buffer.positionsLength);
        buffer.normals = new Int16Array(buffer.normalsLength);
        const tolerance = 0.1; // to say something (TODO)
        AlignmentGeometryBuilder.buildSegments(alignment, tolerance, buffer);
    }
    pick(geometryIndex, ray, frustum) {
        return this.pickLine(geometryIndex, ray, frustum);
    }
    pickFace(geometryIndex, ray) {
        return;
    }
    pickLineWithCallback(geometryIndex, ray, callback) {
        pickOnLineGeometry(this.getGeometries(geometryIndex).positions, ray, callback);
    }
    pickPoint(geometryIndex, ray, frustum) {
        return;
    }
    static computeTesselationCount(alignment, tolerance) {
        let totalTesselationCount = 0;
        const spans = AlignmentGeometryBuilder.buildSpans(alignment, tolerance);
        if (!spans)
            return 0; // TODO: why? alignment zero vertex size!?
        const horCurve = alignment.horizontalCurve();
        const horizontalDistance = horCurve.startAlongDistance();
        const horizontSegmentOffsets = [];
        let distance = horizontalDistance;
        for (let index = 0, l = horCurve.segmentTypesLength(); index < l; index++) {
            horizontSegmentOffsets.push(distance);
            const segment = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(horCurve, index);
            distance += segment.segmentLength();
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
    static buildSegments = (() => {
        const previousXy = new Vector2();
        const xy = new Vector2();
        const point = new Vector3();
        const previous = new Vector3();
        return (alignment, tolerance, buffer) => {
            let positionPointer = 0;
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
                    const horizontalSegment = AlignmentGeometryBuilder.horizontalCurveGetSegmentAt(horCurve, span.horizontalCurveIndex);
                    const vSegType = verCurve.segmentTypes(span.verticalCurveIndex);
                    const verticalSegment = AlignmentGeometryBuilder.verticalCurveGetSegmentAt(verCurve, span.verticalCurveIndex);
                    const horizontalCount = AlignmentGeometryBuilder.getTessellationCountHorizontal(hSegType); // doesn't seem like these are vere used => , span.StartDistance, span.HorizontalLength);
                    const verticalCount = AlignmentGeometryBuilder.getTessellationCountVertical(vSegType); // doesn't seem like these are vere used => , span.StartDistance, span.HorizontalLength);
                    const tessellationCount = Math.max(horizontalCount, verticalCount);
                    const horizontalSegmentOffset = horizontSegmentOffsets[span.horizontalCurveIndex];
                    AlignmentGeometryBuilder.horizontalSegmentGetPointAt(hSegType, horizontalSegment, span.startDistance - horizontalSegmentOffset, previousXy);
                    previous.set(previousXy.x, previousXy.y, AlignmentGeometryBuilder.segmentGetElevationAt(vSegType, verticalSegment, span.startDistance));
                    let previousDistance = span.startDistance;
                    for (let i = 1; i <= tessellationCount; i++) {
                        const distanceStart = span.startDistance;
                        const distanceLength = span.horizontalLength;
                        const scale = i / tessellationCount;
                        const distance = distanceStart + scale * distanceLength;
                        AlignmentGeometryBuilder.horizontalSegmentGetPointAt(hSegType, horizontalSegment, distance - horizontalSegmentOffset, xy);
                        point.set(xy.x, xy.y, AlignmentGeometryBuilder.segmentGetElevationAt(vSegType, verticalSegment, distance));
                        buffer.positions[positionPointer] = previous.x;
                        buffer.positions[positionPointer + 1] = previous.y;
                        buffer.positions[positionPointer + 2] = previous.z;
                        buffer.positions[positionPointer + 3] = point.x;
                        buffer.positions[positionPointer + 4] = point.y;
                        buffer.positions[positionPointer + 5] = point.z;
                        positionPointer += 6;
                        previous.copy(point);
                        previousDistance = distance;
                    }
                }
            }
        };
    })();
    static horizontalCurveGetSegmentAt(horCurve, index) {
        let counter = 0;
        const segType = horCurve.segmentTypes(index);
        for (let i = 0; i < index; i++) {
            if (horCurve.segmentTypes(i) === segType) {
                counter = counter + 1;
            }
        }
        switch (segType) {
            case HorizontalSegmentType.LineSegment:
                return horCurve.lineSegments(counter);
            case HorizontalSegmentType.CircularArcSegment:
                return horCurve.circularArcSegments(counter);
            case HorizontalSegmentType.ClothoidalArcSegment:
                return horCurve.clothoidalArcSegments(counter);
            case HorizontalSegmentType.TransientCurveSegment:
                return horCurve.transitionArcSegments(counter);
        }
    }
    static verticalCurveGetSegmentAt(verCurve, index) {
        let counter = 0;
        const segType = verCurve.segmentTypes(index);
        for (let i = 0; i < index; i++) {
            if (verCurve.segmentTypes(i) === segType) {
                counter = counter + 1;
            }
        }
        switch (segType) {
            case VerticalSegmentType.LineSegment:
                return verCurve.lineSegments(counter);
            case VerticalSegmentType.CircularArcSegment:
                return verCurve.circularArcSegments(counter);
            case VerticalSegmentType.ParabolicArcSegment:
                return verCurve.parabolicArcSegments(counter);
        }
    }
    static horizontalSegmentGetPointAt = (() => {
        const direction = new Vector2();
        const startPoint = new Vector2();
        const angleVec2 = new Vector2();
        return (horizontalSegmentType, horizontalSegment, distance, target) => {
            switch (horizontalSegmentType) {
                case HorizontalSegmentType.LineSegment: {
                    if (distance < 0) {
                        distance = 0;
                    }
                    else if (distance > horizontalSegment.segmentLength()) {
                        distance = horizontalSegment.segmentLength();
                    }
                    target.setX(horizontalSegment.startPoint().x() +
                        distance * Math.cos(horizontalSegment.startDirection()));
                    target.setY(horizontalSegment.startPoint().y() +
                        distance * Math.sin(horizontalSegment.startDirection()));
                    break;
                }
                case HorizontalSegmentType.CircularArcSegment: {
                    const radius = horizontalSegment.radius();
                    const isCCW = horizontalSegment.isCcw();
                    const deltaAngle = distance / radius;
                    const startAngle = horizontalSegment.startDirection() + (isCCW ? -Math.PI : Math.PI) / 2;
                    const angle = startAngle + (isCCW ? deltaAngle : -deltaAngle);
                    const originDirection = horizontalSegment.startDirection() + (isCCW ? Math.PI : -Math.PI) / 2;
                    direction.set(Math.cos(originDirection) * radius, Math.sin(originDirection) * radius);
                    startPoint.set(horizontalSegment.startPoint().x(), horizontalSegment.startPoint().y());
                    startPoint.add(direction);
                    target.addVectors(startPoint, angleVec2.set(Math.cos(angle) * radius, Math.sin(angle) * radius));
                    break;
                }
                case HorizontalSegmentType.ClothoidalArcSegment: {
                    break;
                }
                case HorizontalSegmentType.TransientCurveSegment: {
                    switch (horizontalSegment.type()) {
                        case HorizontalTransitionCurveType.ClothoidCurve:
                            if (horizontalSegment.isStartRadiusCcw() ===
                                horizontalSegment.isEndRadiusCcw()) {
                                return AlignmentGeometryBuilder.segmentClothoidGetPointAt(horizontalSegment, distance, horizontalSegment.isStartRadiusCcw(), target);
                            }
                            else if (horizontalSegment.endRadius() === 0) // use start radius as end radius is zero.
                             {
                                return AlignmentGeometryBuilder.segmentClothoidGetPointAt(horizontalSegment, distance, horizontalSegment.isStartRadiusCcw(), target);
                            }
                            else if (horizontalSegment.startRadius() === 0) {
                                return AlignmentGeometryBuilder.segmentClothoidGetPointAt(horizontalSegment, distance, horizontalSegment.isEndRadiusCcw(), target);
                            }
                            break;
                        case HorizontalTransitionCurveType.BiquadraticParabola:
                        case HorizontalTransitionCurveType.BlossCurve:
                        case HorizontalTransitionCurveType.CosineCurve:
                        case HorizontalTransitionCurveType.SineCurve:
                            console.error("horizontal segment of type " +
                                horizontalSegment.type() +
                                " not yet implemented");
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
        return (clothoid, distance, isCcw, target) => {
            const clothoidSpaceLocation = AlignmentGeometryBuilder.segmentClothoidSpaceLocation(clothoid, distance);
            const u = clothoidSpaceLocation.x;
            const v = clothoidSpaceLocation.y;
            const directionCos = Math.cos(clothoid.startDirection());
            const directionSin = Math.sin(clothoid.startDirection());
            // TODO; replace with vector dot-product...
            target.set(clothoid.startPoint().x(), clothoid.startPoint().y());
            if (isCcw) {
                target.add(tmp.set(directionCos * u - directionSin * v, directionSin * u + directionCos * v));
            }
            else {
                target.add(tmp.set(directionCos * u + directionSin * v, directionSin * u - directionCos * v));
            }
        };
    })();
    static segmentClothoidSpaceLocation(clothoid, distance) {
        if (clothoid.startRadius() === clothoid.endRadius()) {
            // this is line.
            if (clothoid.startRadius() === 0.0) {
                return new Vector2(distance, 0.0); // is line towards X.
            }
        }
        let aa; // b == clothoid parameter squared.
        if (clothoid.startRadius() === 0.0) {
            aa = Math.abs(clothoid.endRadius() * clothoid.segmentLength());
        }
        else if (clothoid.endRadius() === 0.0) {
            aa = Math.abs(clothoid.startRadius() * clothoid.segmentLength());
        }
        else {
            aa = Math.abs((clothoid.segmentLength() * clothoid.startRadius() * clothoid.endRadius()) /
                (clothoid.startRadius() - clothoid.endRadius()));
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
    static cloCos(t) {
        const tt = t * t;
        return (1.0 -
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
                                                            tt / 2528170444800.0)))))));
    }
    static cloSin(t) {
        const tt = t * t;
        return (t *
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
                                                                tt / 40537905408000.0))))))));
    }
    static segmentGetElevationAt(vertSegmentType, verticalSegment, distance) {
        const distanceDelta = distance - verticalSegment.startDistAlong();
        if (distanceDelta < 0) {
            distance = 0;
        }
        else if (distanceDelta > verticalSegment.horizontalLength()) {
            distance = verticalSegment.horizontalLength();
        }
        else {
            distance = distanceDelta;
        }
        switch (vertSegmentType) {
            case VerticalSegmentType.LineSegment: {
                return verticalSegment.startHeight() + verticalSegment.startGradient() * distance;
            }
            case VerticalSegmentType.CircularArcSegment: {
                const segment = verticalSegment;
                const z0 = verticalSegment.startHeight();
                const g1 = verticalSegment.startGradient();
                const r = segment.radius();
                const x = distance;
                const gx = Math.sqrt(1 + g1 * g1);
                const zc = r / gx;
                if (segment.isConvex()) {
                    let ds = x - r * (g1 / gx);
                    if (ds > r)
                        ds = r; // return only valid values, crop segment length to the provided circle.
                    return z0 + Math.sqrt(r * r - ds * ds) - zc;
                }
                else {
                    let ds = x + r * (g1 / gx);
                    if (ds > r)
                        ds = r; // return only valid values, crop segment length to the provided circle.
                    return z0 - Math.sqrt(r * r - ds * ds) + zc;
                }
            }
            case VerticalSegmentType.ParabolicArcSegment: {
                const segment = verticalSegment;
                const R = !segment.isConvex()
                    ? segment.parabolaConstant()
                    : -segment.parabolaConstant();
                const z0 = verticalSegment.startHeight();
                const g0 = verticalSegment.startGradient();
                const g1 = distance / R + g0 + g0;
                return (distance * g1) / 2.0 + z0;
            }
        }
    }
    static getTessellationCountHorizontal(horizontalSegmentType, lodLevel = 1) {
        switch (horizontalSegmentType) {
            case HorizontalSegmentType.LineSegment: {
                return 1;
            }
            case HorizontalSegmentType.CircularArcSegment: {
                return lodLevel * 24;
            }
            case HorizontalSegmentType.TransientCurveSegment: {
                return lodLevel * 24;
            }
        }
        return 1;
    }
    static getTessellationCountVertical(verticalSegmentType, lodLevel = 1) {
        switch (verticalSegmentType) {
            case VerticalSegmentType.LineSegment: {
                return 1;
            }
            case VerticalSegmentType.CircularArcSegment: {
                return lodLevel * 24;
            }
            case VerticalSegmentType.ParabolicArcSegment: {
                return lodLevel * 24;
            }
        }
        return 1;
    }
    static buildSpans(alignmentCurve, distanceTolerance) {
        const breaks = AlignmentGeometryBuilder.buildVerticalBreaks(alignmentCurve.verticalCurve(), distanceTolerance);
        if (null === breaks) {
            return null;
        }
        const spans = [];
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
                            spans.push(new Span(horizontalIndex !== -1, verticalIndex !== -1, horizontalIndex, verticalIndex, horizontalDistance, b.Distance - horizontalDistance));
                        }
                    }
                }
                if (b.IsVertical) {
                    verticalIndex = b.CurveIndex;
                }
                else {
                    horizontalIndex = b.CurveIndex;
                }
                hasStart = true;
                horizontalDistance = b.Distance;
            }
        }
        return spans;
    }
    static buildVerticalBreaks(verticalCurve, distanceTolerance) {
        if (verticalCurve.segmentTypesLength() === 0) {
            return null;
        }
        const alignmentBreaks = [];
        let previousEnd = AlignmentGeometryBuilder.verticalCurveGetSegmentAt(verticalCurve, 0).startDistAlong();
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
            }
            else if (overlap < -distanceTolerance) {
                // add gap
                alignmentBreaks.push(new AlignmentBreak(previousEnd, true, false, -1));
                // add segment.
                alignmentBreaks.push(new AlignmentBreak(curve.startDistAlong(), true, true, i));
                previousEnd = curve.startDistAlong() + curve.horizontalLength();
            }
            else {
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
    constructor(distance, isVertical, hasCurve, curveIndex) {
        this.Distance = distance;
        this.IsVertical = isVertical;
        this.HasCurve = hasCurve;
        this.CurveIndex = curveIndex;
    }
    Distance;
    IsVertical;
    HasCurve;
    CurveIndex;
}
export class Span {
    hasHorizontalCurve;
    hasVerticalCurve;
    horizontalCurveIndex;
    verticalCurveIndex;
    startDistance;
    horizontalLength;
    instanceId;
    first;
    last;
    constructor(hasHorizontalCurve, hasVerticalCurve, horizontalCurveIndex, verticalCurveIndex, startDistance, horizontalLength) {
        this.hasHorizontalCurve = hasHorizontalCurve;
        this.hasVerticalCurve = hasVerticalCurve;
        this.horizontalCurveIndex = horizontalCurveIndex;
        this.verticalCurveIndex = verticalCurveIndex;
        this.startDistance = startDistance;
        this.horizontalLength = horizontalLength;
    }
}
//# sourceMappingURL=AlignmentGeometryBuilder.js.map