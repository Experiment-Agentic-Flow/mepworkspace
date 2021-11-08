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

  renderFill_default = () => this.ctx.fill;
  renderStroke_default = () => this.ctx.stroke;

  renderCircle(radius, fill, stroke, offset = null) {
    if (isNaN(radius) || radius <= 0) throw Error(`Cannot render circles with radius = ${radius}.`)

    if (!offset) offset = {x: 0, y: 0};
    this.setStyle(fill, stroke);

    this.renderPath(() =>{
      this.ctx.arc(offset.x, offset.y, radius, 0, 2 * Math.PI);
    })

    this.renderStyle(fill, stroke);
  }

  renderCircleOutline(radius, stroke, offset = null) {
    this.renderCircle(radius, null, stroke, offset);
  }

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

  renderCrossDiagonal(lineLength, lineThickness, fill, stroke, offset = null) {
    this.renderRotated(45, () => this.renderCross(lineLength, lineThickness, fill, stroke, offset));
  }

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

  renderSquareOutline(sideLength, stroke, offset = null) {
    this.renderSquare(sideLength, null, stroke, offset);
  }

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

  renderTriangleOutline(sideLength, stroke, offset = null) {
    this.renderTriangle(sideLength, null, stroke, offset);
  }

  renderTransparentCircle(radius, offset = null) {
    this.renderCircle(radius, this.transparentColor, null, offset);
  }

  renderTransparentSquare(sideLength, offset=null) {
    this.renderSquare(sideLength, this.transparentColor, null, offset);
  }

  renderTransparentTriangle(sideLength, offset = null) {
    this.renderTriangle(sideLength, this.transparentColor, null, offset);
  }


  renderRectanglePath(x1, y1, x2, y2) {
    this.renderPath( () =>  {
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x1, y2);
      this.ctx.lineTo(x2, y2);
      this.ctx.lineTo(x2, y1);
    });
  }
  renderRotated(rotationInDeg, renderCallback) {
    const rotationInRad = rotationInDeg * Math.PI / 180
    this.ctx.rotate(rotationInRad);
    renderCallback();
    this.renderPath(() => this.ctx.moveTo(0,0)); // emtpy path, workaround for rotation not being correctly applied by canvas2svg (see MEPLE-4096)
    this.ctx.rotate(-rotationInRad);
  }
  renderPath(render) {
    this.ctx.beginPath();
    render();
    this.ctx.closePath();
  }

  private setStyle(fill, stroke) {
    if (!fill && !stroke) throw Error('Cannot render shapes with no fill and no stroke.');

    if (fill) this.ctx.fillStyle = fill;
    if (stroke) {
      this.ctx.strokeStyle = stroke.color;
      this.ctx.lineWidth = stroke.width;
    }
  }

  private renderStyle(fill, stroke) {
    if (fill) this.options.renderFill();
    if (stroke) this.options.renderStroke();
  }

  private rgba(red, green, blue, alpha) {
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  }
}