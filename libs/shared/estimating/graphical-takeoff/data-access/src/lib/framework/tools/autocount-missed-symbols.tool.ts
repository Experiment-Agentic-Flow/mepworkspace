import { Injectable, Injector } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { FabricReviewCircle, MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { IEvent } from 'fabric/fabric-impl';
import ActiveTool from '../+state/active-tool';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants, { REVIEW_COLOR } from '../config/constants';
import Calculate from '../core/calculate';
import { CancelRunCallBackData } from '../core/callback.data';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { CanvasToolHandler } from './tool.annotation';

@Injectable({
  providedIn: 'root',
})
export class AutocountMissedSymbolsToolHandler extends CanvasToolHandler {
  protected readonly addedMissedSymbols: FabricReviewCircle[] = [];

  private readonly autocountApi = this.injector.get(AutocountApi);
  private readonly calculate = this.injector.get(Calculate);
  private readonly objectFactory = this.injector.get(ObjectFactory);

  constructor(private injector: Injector) {
    super(injector.get(SharedGraphicalTakeoffFacade), injector.get(Utilities));
  }

  isActive(): boolean {
    const tool = ActiveTool.tool;
    return super.isActive() && tool?.name === MiscFabricGroupType.autocountMissedSymbol;
  }

  onMouseUp(ev: IEvent<MouseEvent>) {
    const mouseEvent = ev.e;
    if (mouseEvent.button !== 0) {
      // not left click
      return;
    }

    const pointer = this.canvas.getPointer(mouseEvent);
    const pointerPoint = new fabric.Point(pointer.x, pointer.y);

    const clickedAddedMissedSymbol = this.addedMissedSymbols.find((symbol) =>
      symbol.containsPoint(pointerPoint, undefined, true, true)
    );

    if (clickedAddedMissedSymbol) {
      this.removeAddedMissedSymbol(clickedAddedMissedSymbol);
    } else {
      this.addMissedSymbol(pointer);
    }
  }

  private addMissedSymbol(pointer: { x: number; y: number }) {
    const activeAutoCountContext = this.autocountApi.activeContext();
    let radius = 50;
    if (activeAutoCountContext.type === AutocountContextType.AddingMissedSymbols) {
      radius = activeAutoCountContext.radius || radius;
    }

    const missedSymbol = this.objectFactory.buildCircleForReview(this.options, pointer.x, pointer.y, radius);

    this.addedMissedSymbols.push(missedSymbol);
    this.missedSymbolsChanged();

    this.canvas.add(missedSymbol);
    this.canvas.requestRenderAll();
  }

  private removeAddedMissedSymbol(addedMissedSymbol: FabricReviewCircle) {
    this.addedMissedSymbols.splice(this.addedMissedSymbols.indexOf(addedMissedSymbol), 1);
    this.missedSymbolsChanged();

    this.canvas.remove(addedMissedSymbol);
    this.canvas.requestRenderAll();
  }

  private missedSymbolsChanged() {
    const missedSymbolsPatternCoords = this.addedMissedSymbols.map((symbol) => {
      const result = this.calculate.getPatternCoordsFromCanvasCoords(symbol.left, symbol.top);
      return result;
    });
    this.autocountApi.pendingMissedSymbolsChanged(missedSymbolsPatternCoords);
  }

  onKeyDown(event) {
    if ((event as KeyboardEvent).which === Constants.KEY_CODES.Enter) {
      this.autocountApi.toggleAddingMissedSymbols();
    }
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    this.canvas.remove(...this.addedMissedSymbols);
    this.canvas.requestRenderAll();

    this.addedMissedSymbols.length = 0;

    const data = {
      isExternal: args.isExternal,
    };

    this.resetToolState();

    return data;
  }

  protected getDefaultOptions() {
    const options: Partial<FabricReviewCircle> = {
      groupType: MiscFabricGroupType.autocountMissedSymbol,
      stroke: REVIEW_COLOR.borderGreen,
      vertexStroke: REVIEW_COLOR.borderGreen,
      fill: REVIEW_COLOR.fillGreen,
      baseFill: REVIEW_COLOR.fillGreen,
    };
    return options;
  }
}
