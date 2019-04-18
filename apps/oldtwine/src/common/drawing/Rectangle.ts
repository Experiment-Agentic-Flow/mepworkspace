import { Point } from "./Point"

export class Rectangle {

    private _topLeft: Point;
    private _bottomRight: Point;

    constructor(x1: number, y1: number, x2: number, y2: number) {

        // We use the min and max functions to place the points so that they are 
        // top left and bottom right, even of user passes in in the wrong order.
        this._topLeft = new Point(Math.min(x1, x2), Math.min(y1, y2));
        this._bottomRight = new Point(Math.max(x1, x2), Math.max(y1, y2));
    }

    get topLeft(): Point {
        return this._topLeft;
    }

    get bottomRight(): Point {
        return this._bottomRight;
    }

    get height(): number {
        return this.bottomRight.y - this.topLeft.y;
    }

    get width(): number {
        return this.bottomRight.x - this.topLeft.x;
    }

    equals(compare: Rectangle): boolean {
        return this.topLeft == compare.topLeft
            && this.bottomRight == compare.bottomRight;
    }
}