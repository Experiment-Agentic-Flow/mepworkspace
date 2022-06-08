import { Injectable } from '@angular/core';
import { CIRCLE_STYLES } from '@hcworkspace/data-models/estimate-models';
import * as C2S from 'canvas2svg';

@Injectable({
  providedIn: 'root',
})
export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  options;
  private readonly transparentColor = this.rgba(255, 255, 255, 0.01);

  setCanvasContext(canvasContext){
    this.ctx = canvasContext
  }

  private getDefaultOptions(){
    return {
      renderFill: this.renderFill_default,
      renderStroke: this.renderStroke_default
    };
  }

  constructor(){
    this.options = this.getDefaultOptions();
  }

  resetOptions(){
    this.options = this.getDefaultOptions();
  }

  private renderFill_default = () => { this.ctx.fill(); };

  private renderStroke_default = () => { this.ctx.stroke(); };

  renderCircle(radius: number, fill: string, stroke: { width: number, color: string }, offset: { x, y } = null){
    if (isNaN(radius) || radius <= 0) throw Error(`Cannot render circles with radius = ${radius}.`)

    if (!offset) offset = {x: 0, y: 0};
    this.setStyle(fill, stroke);

    this.renderPath(() => {
      this.ctx.arc(offset.x, offset.y, radius, 0, 2 * Math.PI);
    })

    this.renderStyle(fill, stroke);
  }

  renderCircleOutline(radius: number, stroke: { width: number, color: string }, offset: { x, y } = null){
    this.renderCircle(radius, null, stroke, offset);
  }

  /**
   * Renders a symmetrical cross.
   *
   *   lineLength
   * <-------------->
   *
   *      o o o
   *      o   o
   *      o   o
   * o o o     o o o   ^
   * o             o   | lineThickness
   * o o o     o o o   v
   *      o   o
   *      o   o
   *      o o o
   *
   */
  renderCross(lineLength: number, lineThickness: number, fill: string, stroke: { width: number, color: string }, offset: { x, y } = null){
    if (isNaN(lineLength) || lineLength <= 0) {
      throw Error(`Cannot render crosses with lineLength = ${lineLength}.`);
    }
    if (!lineThickness) {
      lineThickness = lineLength / 2;
    }
    if (!offset) {
      offset = {x: 0, y: 0};
    }

    this.setStyle(fill, stroke);

    const halfLength = lineLength / 2;
    const halfThickness = lineThickness / 2;
    this.renderPath(() => {
      this.ctx.moveTo(offset.x - halfLength, offset.y - halfThickness);
      this.ctx.lineTo(offset.x - halfLength, offset.y + halfThickness);
      this.ctx.lineTo(offset.x - halfThickness, offset.y + halfThickness);
      this.ctx.lineTo(offset.x - halfThickness, offset.y + halfLength);
      this.ctx.lineTo(offset.x + halfThickness, offset.y + halfLength);
      this.ctx.lineTo(offset.x + halfThickness, offset.y + halfThickness);
      this.ctx.lineTo(offset.x + halfLength, offset.y + halfThickness);
      this.ctx.lineTo(offset.x + halfLength, offset.y - halfThickness);
      this.ctx.lineTo(offset.x + halfThickness, offset.y - halfThickness);
      this.ctx.lineTo(offset.x + halfThickness, offset.y - halfLength);
      this.ctx.lineTo(offset.x - halfThickness, offset.y - halfLength);
      this.ctx.lineTo(offset.x - halfThickness, offset.y - halfThickness);
    });

    this.renderStyle(fill, stroke);
  }

  renderCrossDiagonal(lineLength: number, lineThickness: number, fill: string, stroke: { width: number, color: string }, offset: { x, y } = null){
    this.renderRotated(45, () => this.renderCross(lineLength, lineThickness, fill, stroke, offset));
  }

  renderSquare(sideLength: number, fill: string, stroke: { width: number, color: string }, offset: { x, y } = null){
    if (isNaN(sideLength) || sideLength <= 0) throw Error(`Cannot render squares with sideLength = ${sideLength}.`)

    if (!offset) offset = {x: 0, y: 0};

    this.setStyle(fill, stroke);

    this.renderRectanglePath(
        offset.x - sideLength / 2,
        offset.y - sideLength / 2,
        offset.x + sideLength / 2,
        offset.y + sideLength / 2
    );

    this.renderStyle(fill, stroke);
  }

  renderSquareOutline(sideLength: number, stroke: { width: number, color: string }, offset: { x, y } = null){
    this.renderSquare(sideLength, null, stroke, offset);
  }

  renderTriangle(sideLength: number, fill: string, stroke: { width: number, color: string }, offset: { x, y } = null){
    if (isNaN(sideLength) || sideLength <= 0) {
      throw Error(`Cannot render triangles with sideLength = ${sideLength}.`);
    }
    if (!offset) {
      offset = {x: 0, y: 0};
    }

    this.setStyle(fill, stroke);

    const halfLength = sideLength / 2;
    this.renderPath(() => {
      this.ctx.moveTo(offset.x, offset.y - halfLength);
      this.ctx.lineTo(offset.x - halfLength, offset.y + halfLength);
      this.ctx.lineTo(offset.x + halfLength, offset.y + halfLength);
    });

    this.renderStyle(fill, stroke);
  }

  renderTriangleOutline(sideLength: number, stroke: { width: number, color: string }, offset: { x, y } = null){
    this.renderTriangle(sideLength, null, stroke, offset);
  }

  renderTransparentCircle(radius: number, offset: { x, y } = null){
    this.renderCircle(radius, this.transparentColor, null, offset);
  }

  renderTransparentSquare(sideLength: number, offset: { x, y } = null){
    this.renderSquare(sideLength, this.transparentColor, null, offset);
  }

  renderTransparentTriangle(sideLength: number, offset: { x, y } = null){
    this.renderTriangle(sideLength, this.transparentColor, null, offset);
  }

  private renderRectanglePath(x1: number, y1: number, x2: number, y2: number){
    this.renderPath(() => {
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x1, y2);
      this.ctx.lineTo(x2, y2);
      this.ctx.lineTo(x2, y1);
    });
  }

  /**
   * @param {number} rotationInDeg The rotation angle, clockwise in degrees.
   * @param {function} renderCallback
   */
  private renderRotated(rotationInDeg: number, renderCallback){
    const rotationInRad = rotationInDeg * Math.PI / 180
    this.ctx.rotate(rotationInRad);
    renderCallback();
    this.renderPath(() => this.ctx.moveTo(0, 0)); // empty path, workaround for rotation not being correctly applied by canvas2svg (see MEPLE-4096)
    this.ctx.rotate(-rotationInRad);
  }

  /**
   * @param {function} render
   */
  private renderPath(render: any){
    this.ctx.beginPath();
    render();
    this.ctx.closePath();
  }

  private setStyle(fill: string, stroke: {width:number, color:string}){
    if (!fill && !stroke) throw Error('Cannot render shapes with no fill and no stroke.');

    if (fill) this.ctx.fillStyle = fill;
    if (stroke) {
      this.ctx.strokeStyle = stroke.color;
      this.ctx.lineWidth = stroke.width;
    }
  }

  /* Applies the previously set fill and stroke on the ctx. */
  private renderStyle(fill: string, stroke: { width: number, color: string }){
    if (fill && this.ctx) { this.ctx.fill();}
    if (stroke && this.ctx) { this.ctx.stroke(); }
}

  /**
   * @param {number} red 0-255
   * @param {number} green 0-255
   * @param {number} blue 0-255
   * @param {number} alpha 0-1
   */
  private rgba(red: number, green: number, blue: number, alpha: number){
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  }

  toSVG(circleStyle, size, fill, stroke, left, top){
    const width = left * 2;
    const height = top * 2;
    let ctx = new C2S(width, height);

    this.setCanvasContext(ctx);
    switch (circleStyle) {
      case CIRCLE_STYLES.circleOutline:
        this.renderTransparentCircle(size / 2, {x: left, y: top});
        this.renderCircleOutline(size / 2, stroke, {x: left, y: top});
        break;
      case CIRCLE_STYLES.cross:
        this.renderCross(size, size / 3, fill, stroke, {x: left, y: top});
        break;
      case CIRCLE_STYLES.crossDiagonal:
        this.renderCrossDiagonal(size, size / 3, fill, stroke,{x: left, y: top});
        break;
      case CIRCLE_STYLES.square:
        this.renderSquare(size, fill, stroke,{x: left, y: top});
        break;
      case CIRCLE_STYLES.squareOutline:
        this.renderTransparentSquare(size,{x: left, y: top});
        this.renderSquareOutline(size, stroke,{x: left, y: top});
        break;
      case CIRCLE_STYLES.triangle:
        this.renderTriangle(size, fill, stroke,{x: left, y: top});
        break;
      case CIRCLE_STYLES.triangleOutline:
        this.renderTransparentTriangle(size,{x: left, y: top});
        this.renderTriangleOutline(size, stroke,{x: left, y: top});
        break;
      case CIRCLE_STYLES.circle:
      default:
        this.renderCircle(size / 2, fill, stroke,{x: left, y: top});
        break;
    }

    const svgOutput = ctx.getSerializedSvg();
    return svgOutput;
  }
}