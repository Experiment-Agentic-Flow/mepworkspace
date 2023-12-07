import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import Constants from '../config/constants';
import { ObjectEventsProcessor } from './object-events.processor';

@Injectable({
  providedIn: 'root',
})
export default class ObjectEventsHandler {
  constructor(private processor: ObjectEventsProcessor) {}

  bindObjectEvents() {
    const processor = this.processor;

    ActiveCanvas.canvas.on(Constants.EVENTS.newObjectAdded, function (object) {
      processor.onNewObjectAdded(object);
    });
    ActiveCanvas.foregroundCanvas.on(Constants.EVENTS.newObjectAdded, function (object) {
      processor.onNewObjectAdded(object);
    });
    ActiveCanvas.canvas.on('object:moving', function (e) {
      processor.onObjectsMoving(e);
    });
    ActiveCanvas.canvas.on('object:modified', function (args) {
      processor.onObjectsModified(args);
    });
    ActiveCanvas.canvas.on('key:up', function (event) {
      processor.onKeyUp(event);
    });
    ActiveCanvas.canvas.on('object:added', function (e) {
      processor.onObjectAdded(e);
    });
    ActiveCanvas.foregroundCanvas.on('object:added', function (e) {
      processor.onObjectAdded(e);
    });
    ActiveCanvas.canvas.on('selection:updated', function (e) {
      processor.onObjectSelected(e as any);
    });
    ActiveCanvas.canvas.on('selection:cleared', function () {
      processor.onSelectionCleared();
    });
    ActiveCanvas.canvas.on('selection:created', function (e) {
      processor.onObjectSelected(e as any);
    });
    ActiveCanvas.canvas.on('mouse:down', function (e) {
      processor.onMouseDown(e);
    });
    ActiveCanvas.canvas.on('mouse:dblclick', function (e) {
      processor.onMouseDoubleClick(e);
    });
  }
}
