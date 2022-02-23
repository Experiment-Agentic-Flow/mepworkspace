import { fabric } from 'fabric';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';

@Injectable({
    providedIn: 'root',
})
export default class AnnotationOutlineManager {
    static currentOutline: any;
    constructor(private annotationObjectInfo: AnnotationObjectInfo) { }

    private static getDefaultOptions() {
        var options = {
            fill: '',
            strokeDashArray: [4, 4],
            stroke: 'rgba(0, 0, 0, 0.5)',
            strokeWidth: 3,
            selectable: false,
        };
        return options;
    }

    static drawOutlineWithObjs(objects: any, outlineColor: string, strokeWidth: number) {
        this.clearOutline();
        const points = this.buildOutlinePoints(objects);

        const properties = this.getDefaultOptions();
        properties.stroke = outlineColor ?? properties.stroke;
        properties.strokeWidth = strokeWidth ?? properties.strokeWidth;

        const outline = new fabric.Polygon(points, properties);
        this.currentOutline = outline;

        ActiveCanvas.canvas.add(this.currentOutline);
        ActiveCanvas.canvas.requestRenderAll();

        return outline;
    }

    static clearOutline() {
        if (!!this.currentOutline) {
            ActiveCanvas.canvas.remove(this.currentOutline);
        }
    }

    private static buildOutlinePoints(objects) {
        const pointsRight = [];
        const pointsLeft = [];
        const parseInputPoints = (previousPoint, centerPoint, nextPoint?, flip?) => {
            let result;
            if (nextPoint) {
                result = this.findPointsOnBisector(previousPoint, centerPoint, nextPoint, centerPoint.width);
            } else {
                result = this.findOppositeCornerPoints(
                    previousPoint,
                    centerPoint,
                    centerPoint.width,
                    flip
                );
            }
            pointsRight.push(result.right);
            pointsLeft.unshift(result.left);
        };

        // start point
        parseInputPoints(objects[1], objects[0]);

        const length = objects.length;
        for (let i = 1; i <= length - 2; i++) { // every point except start and end
            parseInputPoints(objects[i - 1], objects[i], objects[i + 1]);
        }

        // end point
        parseInputPoints(objects[length - 2], objects[length - 1], null, true);

        return [...pointsRight, ...pointsLeft];
    }

    private static findOppositeCornerPoints(a, b, distanceFromB, flip) {
        const ab = { x: a.x - b.x, y: a.y - b.y };

        const cornerLeft = this.rotate(ab, Math.PI * .75);
        this.moveToCornerOfSquareInPlace(cornerLeft);
        const left = {
            x: b.x + distanceFromB * cornerLeft.x,
            y: b.y + distanceFromB * cornerLeft.y,
        };

        const cornerRight = this.rotate(ab, Math.PI * 1.25);
        this.moveToCornerOfSquareInPlace(cornerRight);
        const right = {
            x: b.x + distanceFromB * cornerRight.x,
            y: b.y + distanceFromB * cornerRight.y,
        };

        return flip
            ? { left: right, right: left }
            : { left, right };
    }

    private static getAngleBetween(a, b) {
        const angle = Math.atan2(
            a.x * b.y - a.y * b.x,
            a.x * b.x + a.y * b.y
        );
        const nAngle = (angle + Math.PI * 2) % (Math.PI * 2);
        return -nAngle;
    }

    private static rotate(v, angleInRad) {
        const sin = Math.sin(angleInRad);
        const cos = Math.cos(angleInRad);

        const x = v.x * cos - v.y * sin;
        const y = v.x * sin + v.y * cos;
        return { x, y };
    }

    private static moveToCornerOfSquareInPlace(v) {
        const absX = Math.abs(v.x);
        const absY = Math.abs(v.y);
        const div = Math.max(absX, absY) === absX ? absX : absY;
        v.x /= div;
        v.y /= div;
    }

    private static findPointsOnBisector(a, b, c, distanceFromB) {
        // translate coords system to the middle point
        const ba = { x: b.x - a.x, y: b.y - a.y };
        const bc = { x: b.x - c.x, y: b.y - c.y };

        const angle = this.getAngleBetween(ba, bc);

        const bisector = this.rotate(bc, angle / 2);
        this.moveToCornerOfSquareInPlace(bisector);

        const left = {
            x: b.x + distanceFromB * bisector.x,
            y: b.y + distanceFromB * bisector.y,
        };
        const right = {
            x: b.x - distanceFromB * bisector.x,
            y: b.y - distanceFromB * bisector.y,
        };
        return { left, right };
    }
}