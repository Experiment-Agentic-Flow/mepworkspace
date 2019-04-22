
/**
 * Defines a point on a plane.
 */
export class Point {

    private _x: number;
    private _y: number;

    constructor(x: number, y: number) {
        this._x = x;
        this._y = y;
    }

    get x(): number {
        return this._x;
    }

    get y(): number {
        return this._y;
    }

    equals(compare: Point) {
        return this.x == compare.x
            && this.y == compare.y;
    }
}