import { Vector2 } from 'three';
export class Rect {
    m_XMin;
    m_YMin;
    m_Width;
    m_Height;
    constructor(x, y, width, height) {
        this.m_XMin = x;
        this.m_YMin = y;
        this.m_Width = width;
        this.m_Height = height;
    }
    copy(source) {
        this.m_XMin = source.m_XMin;
        this.m_YMin = source.m_YMin;
        this.m_Width = source.m_Width;
        this.m_Height = source.m_Height;
    }
    get Zero() {
        return new Rect(0, 0, 0, 0);
    }
    get x() {
        return this.m_XMin;
    }
    set x(value) {
        this.m_XMin = value;
    }
    get y() {
        return this.m_YMin;
    }
    set y(value) {
        this.m_YMin = value;
    }
    get position() {
        return new Vector2(this.m_XMin, this.m_YMin);
    }
    set position(value) {
        this.m_XMin = value.x;
        this.m_YMin = value.y;
    }
    get center() {
        return new Vector2(this.x + this.m_Width / 2.0, this.y + this.m_Height / 2.0);
    }
    set center(value) {
        this.m_XMin = value.x - this.m_Width / 2.0;
        this.m_YMin = value.y - this.m_Height / 2.0;
    }
    get xMax() {
        return this.m_Width + this.m_XMin;
    }
    set xMax(value) {
        this.m_Width = value - this.m_XMin;
    }
    get yMax() {
        return this.m_Height + this.m_YMin;
    }
    set yMax(value) {
        this.m_Height = value - this.m_YMin;
    }
    get xMin() {
        return this.m_XMin;
    }
    set xMin(value) {
        const xMax = this.xMax;
        this.m_XMin = value;
        this.m_Width = xMax - this.m_XMin;
    }
    get yMin() {
        return this.m_YMin;
    }
    set yMin(value) {
        const yMax = this.yMax;
        this.m_YMin = value;
        this.m_Height = yMax - this.m_YMin;
    }
    get min() {
        return new Vector2(this.xMin, this.yMin);
    }
    set min(value) {
        this.xMin = value.x;
        this.yMin = value.y;
    }
    get max() {
        return new Vector2(this.xMax, this.yMax);
    }
    set max(value) {
        this.xMax = value.x;
        this.yMax = value.y;
    }
    get width() {
        return this.m_Width;
    }
    set width(value) {
        this.m_Width = value;
    }
    get height() {
        return this.m_Height;
    }
    set height(value) {
        this.m_Height = value;
    }
    get size() {
        return new Vector2(this.m_Width, this.m_Height);
    }
    set size(value) {
        this.m_Width = value.x;
        this.m_Height = value.y;
    }
}
//# sourceMappingURL=Rect.js.map