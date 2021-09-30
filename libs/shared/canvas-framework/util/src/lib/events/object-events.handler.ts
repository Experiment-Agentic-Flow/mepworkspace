import { Injectable } from '@angular/core';
import { extend } from 'jquery';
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
      processor.onObjectMoving(e);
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
      processor.onObjectSelected(e);
    });
    ActiveCanvas.canvas.on('selection:cleared', function () {
      processor.onSelectionCleared();
    });
    ActiveCanvas.canvas.on('selection:created', function (e) {
      processor.onObjectSelected(e);
    });
    ActiveCanvas.canvas.on('mouse:down', function (e) {
      processor.onMouseDown(e);
    });
  }

  unbindObjectEvents() {
    ActiveCanvas.canvas?.off(Constants.EVENTS.newObjectAdded);
    ActiveCanvas.foregroundCanvas?.off(Constants.EVENTS.newObjectAdded);
    ActiveCanvas.canvas?.off('object:moving');
    ActiveCanvas.canvas?.off('object:modified');
    ActiveCanvas.canvas?.off('key:up');
    ActiveCanvas.canvas?.off('object:added');
    ActiveCanvas.foregroundCanvas?.off('object:added');
    ActiveCanvas.canvas?.off('selection:updated');
    ActiveCanvas.canvas?.off('selection:cleared');
    ActiveCanvas.canvas?.off('selection:created');
    ActiveCanvas.canvas?.off('mouse:down');
  }
}
