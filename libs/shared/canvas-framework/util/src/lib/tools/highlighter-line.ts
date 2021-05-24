import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import Connection, { ObjectConnection } from '../core/connection';
import DataSerializer from '../core/data-serializer';
import ObjectFactory from '../core/object-factory';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { AnnotationTool } from './tool.annotation';

export default class HighlighterLineTool extends AnnotationTool {
  private runStarted = false;
  private readonly lines = [];
  private readonly objectsToSave = [];

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    this.runStarted = true;

    if (this.options.groupId === '') {
      this.options.groupId = Utilities.generateGuid();
    }

    const pointer = this.canvas.getPointer(event.e);

    const circle = this.buildCircle(pointer);
    const line = this.buildLine(pointer);

    const connections: ObjectConnection[] = [{ attach: 'start', line }];
    const previousLine = this.lines[this.lines.length - 2];
    if (previousLine) {
      connections.push({
        attach: 'end',
        line: previousLine,
      });
    }
    Connection.connect(circle, connections);

    this.objectsToSave.push(circle);
    this.canvas.add(circle);
    this.objectsToSave.push(line);
    this.canvas.add(line);

    ActiveRun.run = this.objectsToSave;
    this.canvas.requestRenderAll();
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    const line = this.lines[this.lines.length - 1];

    const pCoords = PolarUtils.getPointerOrPolarCoords(event, line.x1, line.y1);
    line.set({ x2: pCoords.x, y2: pCoords.y }).set('scaleX', 1).set('scaleY', 1);
    line.setCoords();

    if (DisconnectUtils.isDisconnectActive()) {
      line.counted = false;
      line.length = 0;
      line.opacity = 0;
    } else {
      line.counted = true;
    }

    this.canvas.requestRenderAll();
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      this.endRun();
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun();
    }
  }

  endRun() {
    if (!(this.objectsToSave.length > 0 && this.lines.length >= 2)) {
      return;
    }

    const line = this.objectsToSave.pop();
    this.objectsToSave[this.objectsToSave.length - 1].removeConnection(line.id);
    this.canvas.remove(line);

    DataSerializer.saveObjects([...this.objectsToSave], {
      isNew: true,
      unCount: false,
      notify: false,
    });

    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun() {
    this.canvas.remove(...this.objectsToSave);
    this.canvas.requestRenderAll();

    this.resetToolState();

    CallbackHandler.invoke({
      name: Constants.CALLBACK.cancelRunCallBack,
      type: 'notify',
      data: { external: true },
    });
  }

  private buildLine(pointer: { x: number; y: number }) {
    const disconnect = DisconnectUtils.isDisconnectActive();

    let points: [number, number, number, number];
    if (!disconnect && this.lines.length > 0 && PolarUtils.isPolarActive()) {
      // TODO:  ^why not disconnected?           ^ why polar?
      const line = this.lines[this.lines.length - 1];
      points = [line.x2, line.y2, pointer.x, pointer.y];
    } else {
      points = [pointer.x, pointer.y, pointer.x, pointer.y];
    }

    const color = ActiveTool.properties.highlighterStroke || ActiveTool.properties.stroke;

    this.options.ordinal++;
    this.options.stroke = color;
    this.options.opacity = Config.STYLE_OPTIONS.highlighterOpacity;

    const line = ObjectFactory.buildLine(this.options, points) as any;

    line.baseStroke = color;
    line.strokeWidth = ActiveTool.properties.highlighterWidth || ActiveTool.properties.strokeWidth;

    if (disconnect) {
      line.counted = false;
      line.opacity = 0;
      line.length = 0;
    }

    this.lines.push(line);
    return line;
  }

  private buildCircle(pointer: { x: number; y: number }) {
    this.options.ordinal++;

    let left: number, top: number;
    if (this.lines.length < 1) {
      left = pointer.x;
      top = pointer.y;
    } else {
      const line = this.lines[this.lines.length - 1];
      left = line.x2;
      top = line.y2;
    }
    const circle = ObjectFactory.buildCircle(this.options, left, top) as any;

    // almost invisble, but with just enough opacity to be selectable
    circle.counted = false;
    circle.opacity = 0.01;

    return circle;
  }

  protected resetToolState() {
    this.objectsToSave.length = 0;
    this.lines.length = 0;
    this.runStarted = false;

    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: Constants.GROUP_TYPE.highlighterLine,
      lockScalingX: false,
      lockScalingY: false,
      ordinal: 0,
      circleStyle: 'circle',
      strokeDashArray: null,
      detailScaleMultiplier: null,
    };
  }

  isActive(): boolean {
    return ActiveTool.tool?.name === Constants.GROUP_TYPE.highlighterLine;
  }
}
