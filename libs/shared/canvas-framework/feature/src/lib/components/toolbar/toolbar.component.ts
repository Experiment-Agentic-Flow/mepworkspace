import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import {
  CanvasCommand,
  CANVAS_OBJECT_GROUP_TYPE,
  COMMAND,
  TOOL_CATEGORY,
} from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TranslocoService } from '@ngneat/transloco';
import { ExtendedKeyboardEvent, Hotkey, HotkeysService } from 'angular2-hotkeys';
import { take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';

@Component({
  selector: 'canvas-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
})
export class ToolbarComponent implements OnInit, OnChanges, OnDestroy {
  @Input() tools: Array<CanvasCommand>;
  @Input() filter: TOOL_CATEGORY = null;
  @Input() orientation: string;
  @Input() activeCommand: CanvasCommand;
  @Input() readOnly: boolean;
  @Input() stackVertical: boolean;
  @Input() isAutoCountResultsEnabled: boolean;
  @Input() isDebugToolsEnabled: boolean;
  @Input() isIsometric: boolean;
  @Input() isRenameDrawingEnabled: boolean;

  @Output() toolSelectedEvent = new EventEmitter<CanvasCommand>();
  orientationClass = 'btn-group';
  alive = true;

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private hotkeysService: HotkeysService,
    private legendProcessor: LegendProcessor,
    private stateService: StateService,
    private toolHotkeyService: ToolHotkeyService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    if (this.filter) {
      this.tools = this.filterTools(this.filter);
    }

    this.orientationClass = this.stackVertical ? 'btn-group-vertical' : 'btn-group';

    this.stateService.keyboardShortcuts$.pipe(take(1)).subscribe((keybindings) => {
      this.bindKeys(this.tools, keybindings);
    });

    this.activeCanvasService.annotationMode.pipe(takeWhile(() => this.alive)).subscribe((value) => {
      this.tools.forEach((tool) => {
        if (tool.command === COMMAND.toggleMode) {
          tool.state = value === tool.tool?.name;
        }
      });
    });

    this.activeCanvasService.activeTool$.pipe(takeWhile(() => this.alive)).subscribe((value) => {
      this.tools.forEach((tool) => {
        if (tool.command === COMMAND.drawAnnotation) {
          tool.state = value === tool.tool?.name;
        }
      });
    });

    this.activeCanvasService.polarMode$.pipe(takeWhile(() => this.alive)).subscribe((value) => {
      this.tools.forEach((tool) => {
        if (tool.command === COMMAND.togglePolar) {
          tool.state = value;
        }
      });
    });

    this.activeCanvasService.isCrossHairEnabled$.pipe(takeWhile(() => this.alive)).subscribe((value) => {
      this.tools.forEach((tool) => {
        if (tool.command === COMMAND.toggleCrosshair) {
          tool.state = value;
        }
      });
    });

    this.activeCanvasService.toggleAnnotations$.pipe(takeWhile(() => this.alive)).subscribe((value) => {
      this.tools.forEach((tool) => {
        if (tool.command === COMMAND.toggleAnnotations) {
          tool.state = value;
        }
      });
    });

    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe((activeDrawing) => {
      const legendTool = this.tools.find((tool) => tool.command === COMMAND.toggleLegend);
      if (legendTool) {
        legendTool.state = this.legendProcessor.isLegendActive(activeDrawing);
      }
    });

    this.activeCanvasService.pointText$.pipe(takeWhile(() => this.alive)).subscribe((value) => {
      this.tools.forEach((tool) => {
        if (tool.command === COMMAND.togglePointText) {
          tool.state = value;
        }
      });
    });
  }

  ngOnChanges() {
    if (this.filter) {
      this.tools = this.filterTools(this.filter);
    }

    this.tools.forEach((tool) => {
      switch (tool.command) {
        case COMMAND.toggleAutoCountResults:
          tool.state = this.isAutoCountResultsEnabled;
          break;
        case COMMAND.toggleDebugTools:
          tool.state = this.isDebugToolsEnabled;
          break;
        case COMMAND.renameCurrentDrawing:
          tool.state = this.isRenameDrawingEnabled;
      }
    });
  }

  filterTools(filter: TOOL_CATEGORY) {
    const filtered = this.tools.filter((tool) => tool.category === filter);
    return filtered;
  }

  activateTool(tool: CanvasCommand) {
    const activeTool = Object.assign({}, tool);
    this.toolSelectedEvent.emit(activeTool);
    document.getElementById(tool.id)?.blur();
  }

  bindKeys(tools: Array<CanvasCommand>, keybindings: KeyboardShortcuts) {
    if (this.hotkeysService.hotkeys[0].description === 'Show / hide this help menu') {
      this.hotkeysService.hotkeys[0].description = this.translocoService.translate('takeoff.footer.showOrHideHelpMenu');
    }

    tools.forEach((tool) => {
      const binding = this.toolHotkeyService.getHotkeyBindingFromTool(tool, keybindings);
      if (!binding) {
        return;
      }

      const hotkey = new Hotkey(
        binding,
        (event: KeyboardEvent, combo: string): ExtendedKeyboardEvent => {
          const e: ExtendedKeyboardEvent = event;
          e.returnValue = false; // Prevent bubbling
          this.activateTool(tool);
          return e;
        },
        undefined,
        tool.name
      );

      this.toolHotkeyService.addOrReplaceHotkey(hotkey);
    });
  }

  unbindKeys(tools: Array<CanvasCommand>) {
    tools
      .filter((tool) => tool.hotkey || tool.hotkeysCombo)
      .forEach((tool) => {
        const existingHotKey = this.hotkeysService.hotkeys.find((x) => x.description === tool.name);
        if (existingHotKey) {
          this.hotkeysService.remove(existingHotKey);
        }
      });
  }

  disableTool(tool: CanvasCommand) {
    return [CANVAS_OBJECT_GROUP_TYPE.dimensionLine as string].includes(tool?.tool?.name) && this.isIsometric;
  }

  ngOnDestroy() {
    this.unbindKeys(this.tools);
    this.alive = false;
  }
}
