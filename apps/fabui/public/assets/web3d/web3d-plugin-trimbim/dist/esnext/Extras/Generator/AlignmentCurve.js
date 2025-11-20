import * as Fbs from "../../TrimBim_generated/index.js";
import { GeometryDefinition } from "./GeneratorTypes.js";
import { Box2, Box3, Vector2, Vector3 } from "three";
export class AlignmentCurve extends GeometryDefinition {
    horizontalCurve;
    verticalCurve;
    name;
    get type() {
        return Fbs.GeometryType.AlignmentCurve;
    }
    get boundingBox() {
        const bb = this.calculateHorizontalCurveBoundingBox();
        const verticalRange = this.calculateVerticalHeightRange();
        const min = new Vector3(bb.min.x, bb.min.y, verticalRange[0]);
        const max = new Vector3(bb.max.x, bb.max.y, verticalRange[1]);
        return new Box3(min, max);
    }
    getHorizontalLineSegmentPointAt(lineSegment, distance) {
        const segmentLength = lineSegment.segmentLength;
        const startPoint = lineSegment.startPoint.clone();
        const startDirection = lineSegment.startDirection;
        if (distance < 0) {
            distance = 0;
        }
        if (distance > segmentLength) {
            distance = segmentLength;
        }
        const endPoint = new Vector2(distance * Math.cos(startDirection), distance * Math.sin(startDirection));
        startPoint.add(endPoint);
        return startPoint;
    }
    getHorizontalCircularArcSegmentPointAt(circularArcSegment, distance) {
        const startDirection = circularArcSegment.startDirection;
        const deltaAngle = distance / circularArcSegment.radius;
        const startAngle = circularArcSegment.startDirection + (circularArcSegment.isCCW ? -Math.PI / 2 : Math.PI / 2);
        const angle = startAngle + (circularArcSegment.isCCW ? deltaAngle : -deltaAngle);
        const originDirection = startDirection + (circularArcSegment.isCCW ? Math.PI / 2 : -Math.PI / 2);
        const dirX = Math.cos(originDirection);
        const dirY = Math.sin(originDirection);
        const direction = new Vector2(dirX, dirY).multiplyScalar(circularArcSegment.radius);
        const centerPoint = circularArcSegment.startPoint.clone().add(direction);
        const fromCenterPointX = Math.cos(angle);
        const fromCenterPointY = Math.sin(angle);
        const fromCenterPoint = new Vector2(fromCenterPointX, fromCenterPointY).multiplyScalar(circularArcSegment.radius);
        return centerPoint.add(fromCenterPoint);
    }
    calculateHorizontalCircularArcSegmentBoundingBox(circularArcSegment) {
        const deltaAngle = circularArcSegment.segmentLength / circularArcSegment.radius;
        const startAngle = circularArcSegment.startDirection + (circularArcSegment.isCCW ? -Math.PI / 2 : Math.PI / 2);
        let minAngle = circularArcSegment.isCCW ? startAngle : startAngle - deltaAngle;
        let maxAngle = circularArcSegment.isCCW ? startAngle + deltaAngle : startAngle;
        const originDirection = circularArcSegment.isCCW ? circularArcSegment.startDirection + Math.PI / 2 : circularArcSegment.startDirection - Math.PI / 2;
        const dirX = Math.cos(originDirection) * circularArcSegment.radius;
        const dirY = Math.sin(originDirection) * circularArcSegment.radius;
        const direction = new Vector2(dirX, dirY);
        const centerPoint = circularArcSegment.startPoint.clone().add(direction);
        const radius = circularArcSegment.radius;
        if (minAngle < 0) {
            minAngle += 2 * Math.PI;
            maxAngle += 2 * Math.PI;
        }
        const min = this.getHorizontalCircularArcSegmentPointAt(circularArcSegment, 0);
        const max = min.clone();
        // if arc falls entirely within any quadrant its start and end point will define the bounding box.
        // if it passes through any line dividing that quadrant the point passing through that line will be one of the extremes of the bb
        // check all quadrant divisions to see if arc passes through
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI / 2) * i;
            if (minAngle < angle && maxAngle > angle) {
                const dirCX = Math.cos(angle) * radius;
                const dirCY = Math.sin(angle) * radius;
                const dirC = new Vector2(dirCX, dirCY);
                const point = centerPoint.clone().add(dirC);
                min.min(point);
                max.max(point);
            }
        }
        const endPoint = this.getHorizontalCircularArcSegmentPointAt(circularArcSegment, circularArcSegment.segmentLength);
        min.min(endPoint);
        max.max(endPoint);
        return new Box2(min, max);
    }
    calculateHorizontalLineSegmentBoundingBox(lineSegment) {
        const length = lineSegment.segmentLength;
        const start = this.getHorizontalLineSegmentPointAt(lineSegment, 0);
        const end = this.getHorizontalLineSegmentPointAt(lineSegment, length);
        const min = start.clone();
        const max = start.clone();
        min.min(end);
        max.max(end);
        return new Box2(min, max);
    }
    // rough approximation.
    calculateHorizontalTransientCurveSegmentBoundingBox(horizontalTransitionArcSegment) {
        const point0 = horizontalTransitionArcSegment.startPoint;
        const startDirection = horizontalTransitionArcSegment.startDirection;
        const segmentLength = horizontalTransitionArcSegment.segmentLength;
        const isStartRadiusCCW = horizontalTransitionArcSegment.isStartRadiusCCW;
        const dir1X = Math.cos(startDirection) * segmentLength;
        const dir1Y = Math.sin(startDirection) * segmentLength;
        const direction1 = new Vector2(dir1X, dir1Y);
        const point1 = point0.clone().add(direction1);
        const boundDirection = (isStartRadiusCCW ? startDirection + Math.PI / 4 : -Math.PI / 4);
        const dir2X = Math.cos(boundDirection) * segmentLength;
        const dir2Y = Math.sin(boundDirection) * segmentLength;
        const direction2 = new Vector2(dir2X, dir2Y);
        const point2 = point0.clone().add(direction2);
        const min = point0.clone();
        const max = point0.clone();
        min.min(point1);
        min.min(point2);
        max.max(point1);
        max.max(point2);
        return new Box2(min, max);
    }
    mergeBox2(box1, box2) {
        box1.min.min(box2.min);
        box1.max.max(box2.max);
        return box1;
    }
    calculateHorizontalCurveBoundingBox() {
        let result = new Box2();
        let lsIndex = 0;
        let casIndex = 0;
        let tasIndex = 0;
        for (const segment of this.horizontalCurve.segmentTypes) {
            switch (segment) {
                case 0:
                    break;
                case 1: // LineSegment
                    result = this.mergeBox2(this.calculateHorizontalLineSegmentBoundingBox(this.horizontalCurve.lineSegments[lsIndex]), result);
                    lsIndex++;
                    break;
                case 2: // CircularArcSegment
                    result = this.mergeBox2(this.calculateHorizontalCircularArcSegmentBoundingBox(this.horizontalCurve.circularArcSegments[casIndex]), result);
                    casIndex++;
                    break;
                case 3: // ClothoidalArcSegment
                    break;
                case 4: // TransientCurveSegment
                    result = this.mergeBox2(this.calculateHorizontalTransientCurveSegmentBoundingBox(this.horizontalCurve.transitionArcSegments[tasIndex]), result);
                    tasIndex++;
                    break;
                default:
                    break;
            }
        }
        return result;
    }
    calculateVerticalLineSegmentHeightRange(verticalLineSegment) {
        const horizontalDistance = verticalLineSegment.horizontalLength;
        const startHeight = verticalLineSegment.startHeight;
        const endHeight = startHeight + horizontalDistance * verticalLineSegment.startGradient;
        const min = Math.min(startHeight, endHeight);
        const max = Math.max(startHeight, endHeight);
        return [min, max];
    }
    calculateVerticalCircularArcSegmentHeightRange(verticalCircularArcSegment) {
        const SH = verticalCircularArcSegment.startHeight;
        const SDA = verticalCircularArcSegment.startDistAlong;
        const HL = verticalCircularArcSegment.horizontalLength;
        const SG = verticalCircularArcSegment.startGradient;
        let R = verticalCircularArcSegment.radius;
        if (!verticalCircularArcSegment.isConvex)
            R = -R;
        const Cx = SDA + (SG * R) / Math.sqrt(SG * SG + 1);
        const Cy = SH - R / Math.sqrt(SG * SG + 1);
        const CTB = Cy + R; // top or bottom of circle
        const EH = Cy +
            (verticalCircularArcSegment.isConvex ?
                Math.sqrt(R * R - Math.pow((HL - (Cx - SDA)), 2)) :
                -1 * Math.sqrt(R * R - Math.pow((HL - (Cx - SDA)), 2)));
        return [Math.min(EH, SH, CTB), Math.max(EH, SH, CTB)];
    }
    calculateVerticalHeightRange() {
        let result = [];
        let min;
        let max;
        let lsIndex = 0;
        let casIndex = 0;
        for (const segment of this.verticalCurve.segmentTypes) {
            switch (segment) {
                case 0:
                    break;
                case 1: // LineSegment
                    result = this.calculateVerticalLineSegmentHeightRange(this.verticalCurve.lineSegments[lsIndex]);
                    typeof min !== 'undefined' ? min = Math.min(result[0], min) : min = result[0];
                    typeof max !== 'undefined' ? max = Math.max(result[1], max) : max = result[1];
                    lsIndex++;
                    break;
                case 2: // CircularArcSegment
                    result = this.calculateVerticalCircularArcSegmentHeightRange(this.verticalCurve.circularArcSegments[casIndex]);
                    typeof min !== 'undefined' ? min = Math.min(result[0], min) : min = result[0];
                    typeof max !== 'undefined' ? max = Math.max(result[1], max) : max = result[1];
                    casIndex++;
                    break;
                case 3: // ParabolicArcSegment
                    break;
                default:
                    break;
            }
        }
        return [min, max];
    }
    generate(b) {
        const horizontalCurveOffset = this.generateHorizontalCurve(b);
        const verticalCurveOffset = this.generateVerticalCurve(b);
        const nameOffset = b.createString(this.name);
        Fbs.AlignmentCurve.startAlignmentCurve(b);
        Fbs.AlignmentCurve.addName(b, nameOffset);
        Fbs.AlignmentCurve.addHorizontalCurve(b, horizontalCurveOffset);
        Fbs.AlignmentCurve.addVerticalCurve(b, verticalCurveOffset);
        return Fbs.AlignmentCurve.endAlignmentCurve(b);
    }
    generateHorizontalCurve(b) {
        const segmentTypesOffset = Fbs.HorizontalCurve.createSegmentTypesVector(b, this.horizontalCurve.segmentTypes);
        const lineSegmentsOffset = Fbs.HorizontalCurve.createLineSegmentsVector(b, this.horizontalCurve.lineSegments.map(x => {
            const startTagOffset = b.createString(x.startTag);
            const endTagOffset = b.createString(x.endTag);
            Fbs.HorizontalLineSegment.startHorizontalLineSegment(b);
            Fbs.HorizontalLineSegment.addStartTag(b, startTagOffset);
            Fbs.HorizontalLineSegment.addEndTag(b, endTagOffset);
            Fbs.HorizontalLineSegment.addStartPoint(b, Fbs.Vec2d.createVec2d(b, x.startPoint.x, x.startPoint.y));
            Fbs.HorizontalLineSegment.addStartDirection(b, x.startDirection);
            Fbs.HorizontalLineSegment.addSegmentLength(b, x.segmentLength);
            return Fbs.HorizontalLineSegment.endHorizontalLineSegment(b);
        }));
        const circularArcSegmentsOffset = Fbs.HorizontalCurve.createCircularArcSegmentsVector(b, this.horizontalCurve.circularArcSegments.map(x => {
            const startTagOffset = b.createString(x.startTag);
            const endTagOffset = b.createString(x.endTag);
            Fbs.HorizontalCircularArcSegment.startHorizontalCircularArcSegment(b);
            Fbs.HorizontalCircularArcSegment.addStartTag(b, startTagOffset);
            Fbs.HorizontalCircularArcSegment.addEndTag(b, endTagOffset);
            Fbs.HorizontalCircularArcSegment.addStartPoint(b, Fbs.Vec2d.createVec2d(b, x.startPoint.x, x.startPoint.y));
            Fbs.HorizontalCircularArcSegment.addStartDirection(b, x.startDirection);
            Fbs.HorizontalCircularArcSegment.addSegmentLength(b, x.segmentLength);
            Fbs.HorizontalCircularArcSegment.addRadius(b, x.radius);
            Fbs.HorizontalCircularArcSegment.addIsCcw(b, x.isCCW);
            return Fbs.HorizontalCircularArcSegment.endHorizontalCircularArcSegment(b);
        }));
        const clothoidalArcSegmentsOffset = Fbs.HorizontalCurve.createClothoidalArcSegmentsVector(b, this.horizontalCurve.clothoidalArcSegments.map(x => {
            const startTagOffset = b.createString(x.startTag);
            const endTagOffset = b.createString(x.endTag);
            Fbs.HorizontalClothoidalArcSegment.startHorizontalClothoidalArcSegment(b);
            Fbs.HorizontalClothoidalArcSegment.addStartTag(b, startTagOffset);
            Fbs.HorizontalClothoidalArcSegment.addEndTag(b, endTagOffset);
            Fbs.HorizontalClothoidalArcSegment.addStartPoint(b, Fbs.Vec2d.createVec2d(b, x.startPoint.x, x.startPoint.y));
            Fbs.HorizontalClothoidalArcSegment.addStartDirection(b, x.startDirection);
            Fbs.HorizontalClothoidalArcSegment.addSegmentLength(b, x.segmentLength);
            Fbs.HorizontalClothoidalArcSegment.addStartRadius(b, x.startRadius);
            Fbs.HorizontalClothoidalArcSegment.addClothoidConstant(b, x.clothoidConstant);
            Fbs.HorizontalClothoidalArcSegment.addIsCcw(b, x.isCCW);
            Fbs.HorizontalClothoidalArcSegment.addIsEntry(b, x.isEntry);
            return Fbs.HorizontalClothoidalArcSegment.endHorizontalClothoidalArcSegment(b);
        }));
        const transitionArcSegments = Fbs.HorizontalCurve.createTransitionArcSegmentsVector(b, this.horizontalCurve.transitionArcSegments.map(x => {
            const startTagOffset = b.createString(x.startTag);
            const endTagOffset = b.createString(x.endTag);
            Fbs.HorizontalTransitionArcSegment.startHorizontalTransitionArcSegment(b);
            Fbs.HorizontalTransitionArcSegment.addStartTag(b, startTagOffset);
            Fbs.HorizontalTransitionArcSegment.addEndTag(b, endTagOffset);
            Fbs.HorizontalTransitionArcSegment.addStartPoint(b, Fbs.Vec2d.createVec2d(b, x.startPoint.x, x.startPoint.y));
            Fbs.HorizontalTransitionArcSegment.addStartDirection(b, x.startDirection);
            Fbs.HorizontalTransitionArcSegment.addSegmentLength(b, x.segmentLength);
            Fbs.HorizontalTransitionArcSegment.addStartRadius(b, x.startRadius);
            Fbs.HorizontalTransitionArcSegment.addEndRadius(b, x.endRadius);
            Fbs.HorizontalTransitionArcSegment.addIsStartRadiusCcw(b, x.isStartRadiusCCW);
            Fbs.HorizontalTransitionArcSegment.addIsEndRadiusCcw(b, x.isEndRadiusCCW);
            Fbs.HorizontalTransitionArcSegment.addType(b, x.type);
            return Fbs.HorizontalTransitionArcSegment.endHorizontalTransitionArcSegment(b);
        }));
        Fbs.HorizontalCurve.startHorizontalCurve(b);
        Fbs.HorizontalCurve.addStartAlongDistance(b, this.horizontalCurve.startAlongDistance);
        Fbs.HorizontalCurve.addSegmentTypes(b, segmentTypesOffset);
        Fbs.HorizontalCurve.addLineSegments(b, lineSegmentsOffset);
        Fbs.HorizontalCurve.addCircularArcSegments(b, circularArcSegmentsOffset);
        Fbs.HorizontalCurve.addClothoidalArcSegments(b, clothoidalArcSegmentsOffset);
        Fbs.HorizontalCurve.addTransitionArcSegments(b, transitionArcSegments);
        return Fbs.HorizontalCurve.endHorizontalCurve(b);
    }
    generateVerticalCurve(b) {
        const segmentTypesOffset = Fbs.VerticalCurve.createSegmentTypesVector(b, this.verticalCurve.segmentTypes);
        const lineSegmentsOffset = Fbs.VerticalCurve.createLineSegmentsVector(b, this.verticalCurve.lineSegments.map(x => {
            const startTagOffset = b.createString(x.startTag);
            const endTagOffset = b.createString(x.endTag);
            Fbs.VerticalLineSegment.startVerticalLineSegment(b);
            Fbs.VerticalLineSegment.addStartTag(b, startTagOffset);
            Fbs.VerticalLineSegment.addEndTag(b, endTagOffset);
            Fbs.VerticalLineSegment.addStartDistAlong(b, x.startDistAlong);
            Fbs.VerticalLineSegment.addHorizontalLength(b, x.horizontalLength);
            Fbs.VerticalLineSegment.addStartHeight(b, x.startHeight);
            Fbs.VerticalLineSegment.addStartGradient(b, x.startGradient);
            return Fbs.VerticalLineSegment.endVerticalLineSegment(b);
        }));
        const circularArcSegmentsOffset = Fbs.VerticalCurve.createCircularArcSegmentsVector(b, this.verticalCurve.circularArcSegments.map(x => {
            const startTagOffset = b.createString(x.startTag);
            const endTagOffset = b.createString(x.endTag);
            Fbs.VerticalCircularArcSegment.startVerticalCircularArcSegment(b);
            Fbs.VerticalCircularArcSegment.addStartTag(b, startTagOffset);
            Fbs.VerticalCircularArcSegment.addEndTag(b, endTagOffset);
            Fbs.VerticalCircularArcSegment.addStartDistAlong(b, x.startDistAlong);
            Fbs.VerticalCircularArcSegment.addHorizontalLength(b, x.horizontalLength);
            Fbs.VerticalCircularArcSegment.addStartHeight(b, x.startHeight);
            Fbs.VerticalCircularArcSegment.addStartGradient(b, x.startGradient);
            Fbs.VerticalCircularArcSegment.addRadius(b, x.radius);
            Fbs.VerticalCircularArcSegment.addIsConvex(b, x.isConvex);
            return Fbs.VerticalCircularArcSegment.endVerticalCircularArcSegment(b);
        }));
        const parabolicArcSegmentsOffset = Fbs.VerticalCurve.createParabolicArcSegmentsVector(b, this.verticalCurve.parabolicArcSegments.map(x => {
            const startTagOffset = b.createString(x.startTag);
            const endTagOffset = b.createString(x.endTag);
            Fbs.VerticalParabolicArcSegment.startVerticalParabolicArcSegment(b);
            Fbs.VerticalParabolicArcSegment.addStartTag(b, startTagOffset);
            Fbs.VerticalParabolicArcSegment.addEndTag(b, endTagOffset);
            Fbs.VerticalParabolicArcSegment.addStartDistAlong(b, x.startDistAlong);
            Fbs.VerticalParabolicArcSegment.addHorizontalLength(b, x.horizontalLength);
            Fbs.VerticalParabolicArcSegment.addStartHeight(b, x.startHeight);
            Fbs.VerticalParabolicArcSegment.addStartGradient(b, x.startGradient);
            Fbs.VerticalParabolicArcSegment.addParabolaConstant(b, x.parabolaConstant);
            Fbs.VerticalParabolicArcSegment.addIsConvex(b, x.isConvex);
            return Fbs.VerticalParabolicArcSegment.endVerticalParabolicArcSegment(b);
        }));
        Fbs.VerticalCurve.startVerticalCurve(b);
        Fbs.VerticalCurve.addSegmentTypes(b, segmentTypesOffset);
        Fbs.VerticalCurve.addLineSegments(b, lineSegmentsOffset);
        Fbs.VerticalCurve.addCircularArcSegments(b, circularArcSegmentsOffset);
        Fbs.VerticalCurve.addParabolicArcSegments(b, parabolicArcSegmentsOffset);
        return Fbs.VerticalCurve.endVerticalCurve(b);
    }
}
//# sourceMappingURL=AlignmentCurve.js.map