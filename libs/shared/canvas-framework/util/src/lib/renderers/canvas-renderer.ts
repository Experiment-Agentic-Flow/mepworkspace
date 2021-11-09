import { Injectable } from '@angular/core';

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

  private getDefaultOptions() {
    return {
      renderFill: this.renderFill_default,
      renderStroke: this.renderStroke_default
    };
  }

  constructor(){
    this.options = this.getDefaultOptions();
  }

  resetOptions() {
    this.options = this.getDefaultOptions();
  }

  private renderFill_default = () => { this.ctx.fill(); };
  private renderStroke_default = () => { this.ctx.stroke(); };

  /**
   * Renders a circle.
   * @param {number} radius
   * @param {string} fill
   * @param {{width:number, color:string}} stroke
   * @param {{x,y}} offset
   */
  renderCircle(radius, fill, stroke, offset = null) {
    if (isNaN(radius) || radius <= 0) throw Error(`Cannot render circles with radius = ${radius}.`)

    if (!offset) offset = {x: 0, y: 0};
    this.setStyle(fill, stroke);

    this.renderPath(() =>{
      this.ctx.arc(offset.x, offset.y, radius, 0, 2 * Math.PI);
    })

    this.renderStyle(fill, stroke);
  }

  /**
   * Renders a circle outline.
   * @param {number} radius
   * @param {{width:number, color:string}} stroke
   * @param {{x,y}} offset
   */
  renderCircleOutline(radius, stroke, offset = null) {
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
   * @param {number} lineLength
   * @param {number} lineThickness
   * @param {string} fill
   * @param {{width:number, color:string}} stroke
   * @param {{x,y}} offset
   */
  renderCross(lineLength, lineThickness, fill, stroke, offset = null) {
    if (isNaN(lineLength) || lineLength <= 0)  {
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

  /**
   * Renders a symmetrical cross rotated at 45 degrees.
   * @param {number} lineLength
   * @param {number} lineThickness
   * @param {string} fill
   * @param {{width:number, color:string}} stroke
   * @param {{x,y}} offset
   */
  renderCrossDiagonal(lineLength, lineThickness, fill, stroke, offset = null) {
    this.renderRotated(45, () => this.renderCross(lineLength, lineThickness, fill, stroke, offset));
  }

  /**
   * Renders a square.
   * @param {number} sideLength
   * @param {string} fill
   * @param {{width:number, color:string}} stroke
   * @param {{x,y}} offset
   */
  renderSquare(sideLength, fill, stroke, offset = null) {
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

  /**
   * Renders a square outline.
   * @param {number} sideLength
   * @param {{width:number, color:string}} stroke
   * @param {{x,y}} offset
   */
  renderSquareOutline(sideLength, stroke, offset = null) {
    this.renderSquare(sideLength, null, stroke, offset);
  }

  /**
   * Renders a triangle.
   * @param {number} sideLength
   * @param {string} fill
   * @param {{width:number, color:string}} stroke
   * @param {{x,y}} offset
   */
  renderTriangle(sideLength, fill, stroke, offset = null) {
    if (isNaN(sideLength) || sideLength <= 0) {
      throw Error(`Cannot render triangles with sideLength = ${sideLength}.`);
    }
    if (!offset) {
      offset = {x: 0, y: 0};
    }

    this.setStyle(fill, stroke);

    const halfLength = sideLength / 2;
    this.renderPath( () => {
      this.ctx.moveTo(offset.x, offset.y - halfLength);
      this.ctx.lineTo(offset.x - halfLength, offset.y + halfLength);
      this.ctx.lineTo(offset.x + halfLength, offset.y + halfLength);
    });

    this.renderStyle(fill, stroke);
  }

  /**
   * Renders a triangle outline.
   * @param {number} sideLength
   * @param {{width:number, color:string}} stroke
   * @param {{x,y}} offset
   */
  renderTriangleOutline(sideLength, stroke, offset = null) {
    this.renderTriangle(sideLength, null, stroke, offset);
  }

  /**
   * Renders a transparent circle.
   * @param {number} radius
   * @param {{x,y}} offset
   */
  renderTransparentCircle(radius, offset = null) {
    this.renderCircle(radius, this.transparentColor, null, offset);
  }

  /**
   * Renders a transparent square.
   * @param {number} sideLength
   * @param {{x,y}} offset
   */
  renderTransparentSquare(sideLength, offset=null) {
    this.renderSquare(sideLength, this.transparentColor, null, offset);
  }

  /**
   * Renders a transparent triangle.
   * @param {number} sideLength
   * @param {{x,y}} offset
   */
  renderTransparentTriangle(sideLength, offset = null) {
    this.renderTriangle(sideLength, this.transparentColor, null, offset);
  }

  /**
   * @param {number} x1
   * @param {number} y1
   * @param {number} x2
   * @param {number} y2
   */
  private renderRectanglePath(x1, y1, x2, y2) {
    this.renderPath( () =>  {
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
  private renderRotated(rotationInDeg, renderCallback) {
    const rotationInRad = rotationInDeg * Math.PI / 180
    this.ctx.rotate(rotationInRad);
    renderCallback();
    this.renderPath(() => this.ctx.moveTo(0,0)); // emtpy path, workaround for rotation not being correctly applied by canvas2svg (see MEPLE-4096)
    this.ctx.rotate(-rotationInRad);
  }

  /**
   * @param {function} render
   */
  private renderPath(render) {
    this.ctx.beginPath();
    render();
    this.ctx.closePath();
  }

  /**
   * Sets the fill and stroke to ctx properties.
   * @param {string} fill
   * @param {{width:number, color:string}} stroke
   */
  private setStyle(fill, stroke) {
    if (!fill && !stroke) throw Error('Cannot render shapes with no fill and no stroke.');

    if (fill) this.ctx.fillStyle = fill;
    if (stroke) {
      this.ctx.strokeStyle = stroke.color;
      this.ctx.lineWidth = stroke.width;
    }
  }

  /**
   * Applies the previously set fill and stroke on the ctx.
   * @param {*} fill
   * @param {*} stroke
   */
  private renderStyle(fill, stroke) {
    if (fill) this.options.renderFill();
    if (stroke) this.options.renderStroke();
  }

  /**
   * @param {number} red 0-255
   * @param {number} green 0-255
   * @param {number} blue 0-255
   * @param {number} alpha 0-1
   */
  private rgba(red, green, blue, alpha) {
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  }
}