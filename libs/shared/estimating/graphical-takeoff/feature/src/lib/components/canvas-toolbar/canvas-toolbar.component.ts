import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { COMMAND, CanvasCommand, TOOL_CATEGORY } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { ExtendedKeyboardEvent, Hotkey, HotkeysService } from 'angular2-hotkeys';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';

@Component({
  selector: 'mep-canvas-toolbar',
  templateUrl: './canvas-toolbar.component.html',
  styleUrls: ['./canvas-toolbar.component.scss'],
})
export class CanvasToolbarComponent implements OnInit, OnChanges, OnDestroy {
  @Input() tools: CanvasCommand[];
  @Input() filter: TOOL_CATEGORY = null;
  @Input() readOnly: boolean;
  @Input() readOnlyExceptCommands: COMMAND[];
  @Input() stackVertical: boolean;

  @Output() toolSelectedEvent = new EventEmitter<CanvasCommand>();
  orientationClass = 'btn-group';

  constructor(
    private hotkeysService: HotkeysService,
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
          this.preventBubbling(e);

          if (tool.enabled && (!this.readOnly || this.readOnlyExceptCommands?.includes(tool.command))) {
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

  private preventBubbling(event: ExtendedKeyboardEvent) {
    // We don't usually want to allow bubbling here - for example if a user sets F11 as a keyboard shortcut, we want to
    // prevent bubbling so that the default browser action of setting full screen is not executed. We want to allow
    // Ctrl+V so that we can handle the 'paste' event in a way that does not require additional browser permissions.

    if (event.code === 'KeyV' && event.ctrlKey) {
      return;
    }

    // prevent bubbling
    event.returnValue = false;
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
