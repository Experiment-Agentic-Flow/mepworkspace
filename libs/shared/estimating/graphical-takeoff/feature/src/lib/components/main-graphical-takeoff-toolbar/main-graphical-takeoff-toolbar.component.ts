import {
  Component,
  ContentChild,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CANVAS_OBJECT_GROUP_TYPE,
  COMMAND,
  CanvasCommand,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { takeUntil } from 'rxjs/operators';
import { ScalesService } from '../../../../../../annotations/feature/src/lib/services/scales.service';
import { StateService } from '../../application-services/state.service';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolsService } from '../../services/tools.service';
import { GraphicalTakeoffToolbar } from '../canvas-toolbar/graphical-takeoff-toolbar';
import { RenameDrawingMenuDirective } from '../../directives/rename-drawing-menu-dropdown/rename-drawing-menu-dropdown.directive';

@Component({
  selector: 'mep-main-graphical-takeoff-toolbar',
  templateUrl: './main-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./main-graphical-takeoff-toolbar.component.scss'],
})
export class MainGraphicalTakeoffToolbarComponent
  extends GraphicalTakeoffToolbar
  implements OnInit, OnChanges, OnDestroy
  {
    @ViewChild('scaleSelector', { static: false }) scaleSelector;
    @ViewChild('styleSelector') styleSelector: StyleSelectorComponent;
    @ViewChild('layerSelector') layerSelector: LayerSelectorComponent;
    _selectedScaleId: string = '';
    
    @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
    @Input() availableScales: Scale[];
    @Input() isScaleSelectorDisabled = false;
    @Input() scaleDropDownPlaceholderText: string;
    @Input() isMultiPageRunPanelOpen = false;
    @Input() calibrateDrawingButtonText: string;
    
    @Input() disabled = false;
    
    @Input() isAutoCountResultsEnabled: boolean;
    @Input() isAutomateTakeoffPanelOpen: boolean;
    @Input() isDebugToolsEnabled: boolean;
    @Input() isRenameDrawingEnabled: boolean;
    
    @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
    @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
    @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();
    @ContentChild(RenameDrawingMenuDirective) renameDrawingMenuDropdown?: RenameDrawingMenuDirective;
    
    workspaceTools: CanvasCommand[];
    drawingTools: CanvasCommand[];
  debugTools: CanvasCommand[];
  takeoffEditingDisabled = false;
  shortcutToolsReadOnlyExceptCommands = [COMMAND.nextDrawing, COMMAND.previousDrawing];

  constructor(
    activeCanvasService: ActiveCanvasService,
    private legendProcessor: LegendProcessor,
    toolsService: ToolsService,
    private scalesService: ScalesService,
    protected stateService: StateService
  ) {
    super(activeCanvasService, toolsService, false, stateService.featureSaveOverlays$);

    this.workspaceTools = this.toolsService.getWorkspaceTools();
    this.drawingTools = this.toolsService.getDrawingTools();
    this.debugTools = this.toolsService.getDebugTools();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngOnInit(): void {
    this.stateService.selectedDrawing$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeDrawing) => {
      const legendTool = this.modeTools.find((tool) => tool.command === COMMAND.toggleLegend);
      if (legendTool) {
        legendTool.state = this.legendProcessor.isLegendActive(activeDrawing);
      }
    });

    this.scalesService.selectedScale$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedScale) => {
      this._selectedScaleId = selectedScale?.id || '';
      const isIsometric = selectedScale?.scaleType === ScaleType.NoScale;

      this.nonTakeoffTools.forEach((tool) => {
        if ([CANVAS_OBJECT_GROUP_TYPE.dimensionLine as string].includes(tool?.tool?.name)) {
          tool.enabled = !isIsometric;
        }
      });
    });

    this.activeCanvasService.takeoffEditingDisabled$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((takeoffEditingDisabled) => {
        this.takeoffEditingDisabled = takeoffEditingDisabled;

        this.workspaceTools.forEach((tool) => {
          tool.enabled = !takeoffEditingDisabled;
        });

        this.drawingTools.forEach((tool) => {
          if (tool.command === COMMAND.drawingCompare) {
            tool.enabled = !takeoffEditingDisabled;
          }
        });
      });

    //setTimeout to circumvent the ExpressionChangedAfterItWasCheckedError
    setTimeout(() => {
      if (this._selectedScaleId === '' && this.scaleSelector) {
        this.scaleSelector.open();
      }
    }, 500);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.isAutoCountResultsEnabled) {
      this.takeoffTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleAutoCountResults) {
          tool.state = changes.isAutoCountResultsEnabled.currentValue;
        }
      });
    }

    if (changes.isAutomateTakeoffPanelOpen) {
      this.takeoffTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleAutomateTakeoffPanel) {
          tool.state = changes.isAutomateTakeoffPanelOpen.currentValue;
        }
      });
    }

    if (changes.isDebugToolsEnabled) {
      this.debugTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleDebugTools) {
          tool.state = changes.isDebugToolsEnabled.currentValue;
        }
      });
    }

    if (changes.isRenameDrawingEnabled) {
      this.drawingTools.forEach((tool) => {
        if (tool.command === COMMAND.renameCurrentDrawing) {
          tool.state = changes.isRenameDrawingEnabled.currentValue;
        }
      });
    }
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onScaleChanged($event) {
    this.scaleChanged.emit({
      newScale: $event,
      previousScale: this.activeDrawing.scale,
    });
  }

  onScaleSelectorClosed() {
    this.scaleSelector.blur();
  }

  onCalibrateClicked($event) {
    this.scaleSelector.close();
    this.calibrateClickedEvent.emit($event);
  }

  openScaleSelector() {
    if (!this.isScaleSelectorDisabled) {
      this.scaleSelector.open();
    }
  }

  openStyleSelector() {
    this.styleSelector.openStyleSelector();
  }

  openLayerSelector() {
    this.layerSelector.openLayerSelector();
  }

  setActiveLayerAndStyle(layer: LayerNode) {
    this.stateService.setActiveLayer(layer.id);

    if (layer.metadata.styleReferenceId) {
      this.stateService.setActiveStyle(layer.metadata.styleReferenceId);
    }
  }
}
