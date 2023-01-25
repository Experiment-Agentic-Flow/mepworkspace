import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import { ToolHotkeyService, ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, TOOL_CATEGORY } from '@hcworkspace/shared/canvas-framework/model';
import { DrawingCompareMode, ManualAlignStep } from '@hcworkspace/shared/estimating/annotations/model';
import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ExtendedKeyboardEvent, Hotkey, HotkeysService } from 'angular2-hotkeys';

@Component({
  selector: 'mep-compare-drawings-toolbar',
  templateUrl: './compare-drawings-toolbar.component.html',
  styleUrls: ['./compare-drawings-toolbar.component.scss'],
})
export class CompareDrawingsToolbarComponent implements OnInit, OnChanges, OnDestroy {
  @Input() originalDrawingName: string;
  @Input() revisedDrawingName: string;
  @Input() drawingCompareMode: DrawingCompareMode;
  @Input() isInManualAlignMode: boolean;
  @Input() manualAlignStep: ManualAlignStep;
  @Input() isNextBtnDisabled: boolean;
  @Input() saveOverlaysEnabled = false;
  @Input() filter: TOOL_CATEGORY = null;
  @Input() readOnly: boolean;

  @Output() cancelDrawingCompareMode = new EventEmitter<void>();

  @Output() activateManualAlignMode = new EventEmitter<void>();
  @Output() manualAlignCancel = new EventEmitter<void>();
  @Output() manualAlignNext = new EventEmitter<void>();
  @Output() copyAllAnnotations = new EventEmitter<void>();
  @Output() saveOverlay = new EventEmitter<void>();
  @Output() toolSelectedEvent = new EventEmitter<CanvasCommand>();

  drawingNamesText: string;
  DrawingCompareMode: any = DrawingCompareMode;
  tools: CanvasCommand[] = [];

  constructor(
    private hotkeysService: HotkeysService,
    private stateService: StateService,
    private toolHotkeyService: ToolHotkeyService,
    private translocoService: TranslocoService,
    private toolsProvider: ToolsProvider,
  ) {
    this.tools.push(this.toolsProvider.undo);
  }
  
  ngOnInit() {
    if (this.originalDrawingName && this.revisedDrawingName) {
      this.drawingNamesText = `${this.originalDrawingName} vs. ${this.revisedDrawingName}`;
    }

    this.stateService.keyboardShortcuts$.pipe(take(1)).subscribe((keybindings) => {
      this.bindKeys(this.tools, keybindings);
    });
  }

  ngOnChanges() {
    if (this.filter) {
      this.tools = this.filterTools(this.filter);
    }
  }

  filterTools(filter: TOOL_CATEGORY) {
    const filtered = this.tools.filter((tool) => tool.category === filter);
    return filtered;
  }

  activateTool(tool: CanvasCommand) {
    const activeTool = Object.assign({}, tool);
    this.toolSelectedEvent.emit(activeTool);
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

            if (tool.enabled && !this.readOnly) {
              this.activateTool(tool);
            }

            return e;
        },
        undefined,
        tool.name
      );

      this.toolHotkeyService.addOrReplaceHotkey(hotkey);
    });
  }

  onCancel(): void {
    if (this.isInManualAlignMode) {
      this.manualAlignCancel.emit();
    }
    else {
      this.cancelDrawingCompareMode.emit();
    }
  }

  onExit(): void {
    this.cancelDrawingCompareMode.emit();
  }

  onManualAlignNext(): void {
    this.manualAlignNext.emit();
  }

  beginManualAlignment(): void {
    this.activateManualAlignMode.emit();
  }

  onCopyAllAnnotations() {
    this.copyAllAnnotations.emit();
  }

  onSaveOverlay(){
    this.saveOverlay.emit();
  }

  private unbindKeys(tools: CanvasCommand[]) {
    tools
      .filter((tool) => tool.hotkey || tool.hotkeysCombo)
      .forEach((tool) => {
        const existingHotKey = this.hotkeysService.hotkeys.find((x) => x.description === tool.name);
        if (existingHotKey) {
          this.hotkeysService.remove(existingHotKey);
        }
      });
  }

  ngOnDestroy() {
    this.unbindKeys(this.tools);
  }
}
