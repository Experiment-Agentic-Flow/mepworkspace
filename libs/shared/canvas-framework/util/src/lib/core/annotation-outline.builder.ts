import { fabric } from 'fabric';
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export default class AnnotationOutlineBuilder {
    /**
     * @param {{x:number,y:number,width:number}[]} objects
     * @param {fabric.Canvas} canvas
     */
    build(objects: [{ x: number, y: number, width: number }], canvas: fabric.Canvas) {
        if (!Array.isArray(objects) || objects.length < 2 || !canvas) {
            return null;
        }
        const points = this.buildOutlinePoints(objects);

        const outline = new fabric.AnnotationOutline();
        outline.initialize(points);

        canvas.add(outline);        
        canvas.requestRenderAll();
        return outline;
    }

    /**
     * @param {{x:number,y:number,width:number}[]} objects
     */
    buildOutlinePoints(objects: Array<{ x: number, y: number, width: number }>) {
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

    /**
     * @param {{x:number, y:number}} a previous point
     * @param {{x:number, y:number}} b center point
     * @param {{x:number, y:number}} c next point
     * @param {number} distanceFromB
     * @returns 2 points on the bisector of angle ABC, on opposite sides of BC, at equal given
     * distance from B
     */
    findPointsOnBisector(a: { x: number, y: number }, b: { x: number, y: number }, c: { x: number, y: number }, distanceFromB: number) {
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

    /**
     * @param {{x:number, y:number}} a
     * @param {{x:number, y:number}} b center point
     * @param {number} distanceFromB the resulted points' distance from b
     * @returns 2 points on the corners of B, on the side opposite of A
     */
    findOppositeCornerPoints(a: { x: number, y: number }, b: { x: number, y: number }, distanceFromB: number, flip: { left: number, right: number }) {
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

    /**
     * @param {{x:number, y:number}} a vector
     * @param {{x:number, y:number}} b vector
     */
    getAngleBetween(a: { x: number, y: number }, b: { x: number, y: number }) {
        const angle = Math.atan2(
            a.x * b.y - a.y * b.x,
            a.x * b.x + a.y * b.y
        );
        const nAngle = (angle + Math.PI * 2) % (Math.PI * 2);
        return -nAngle;
    }

    /**
     * @param {{x:number, y:number}} v vector to rotate
     * @param {number} angleInRad
     */
    rotate(v: { x: number, y: number }, angleInRad: number) {
        const sin = Math.sin(angleInRad);
        const cos = Math.cos(angleInRad);

        const x = v.x * cos - v.y * sin;
        const y = v.x * sin + v.y * cos;
        return { x, y };
    }

    /**
     * @param {{x:number, y:number}} v vector to scale
     */
    moveToCornerOfSquareInPlace(v: { x: number, y: number }) {
        const absX = Math.abs(v.x);
        const absY = Math.abs(v.y);
        const div = Math.max(absX, absY) === absX ? absX : absY;
        v.x /= div;
        v.y /= div;
    }
}