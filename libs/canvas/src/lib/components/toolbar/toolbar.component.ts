import { Component, OnInit, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChange } from '@angular/core';
import { HotkeysService, Hotkey, ExtendedKeyboardEvent } from 'angular2-hotkeys';
import { CanvasCommand, TOOL_CATEGORY, TOOL_TYPE } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.css']
})
export class ToolbarComponent implements OnInit, OnChanges, OnDestroy {
  @Input() tools: Array<CanvasCommand>;
  @Input() filter: TOOL_CATEGORY = null;
  @Input() keybindings: any;
  @Input() orientation: string;
  @Input() activeCommand: CanvasCommand;
  @Input() readOnly: boolean;

  @Output() toolSelectedEvent = new EventEmitter<CanvasCommand>();
  activeTool: CanvasCommand = null;
  localActiveToolId = null;
  orientationClass = 'btn-group';
  tooltipPosition = 'top';
  constructor(private hotkeysService: HotkeysService) {}

  ngOnInit() {
    if (this.filter) {
      this.tools = this.filterTools(this.filter);
    }

    if (this.orientation && this.orientation === 'vertical') {
      this.orientationClass = 'btn-group-vertical';
      this.tooltipPosition = 'right';
    }

    if (this.keybindings) {
      this.bindKeys(this.tools, this.keybindings);
    }
  }

  ngOnChanges(changes: { [propKey: string]: SimpleChange }) {
    if (this.filter) {
      this.tools = this.filterTools(this.filter);
    }
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        const changedProp = changes[propName];
        if (propName === 'activeCommand') {
          if (!changedProp.currentValue) {
          } else if (changedProp.currentValue.command === 'changeTool') {
            if (this.localActiveToolId) {
              this.resetToolState(this.tools.filter(tool => tool.id === this.localActiveToolId)[0]);
            }
            console.log('toolchanged');
          } else if (
            changedProp.currentValue.command === 'cancelRun' ||
            changedProp.currentValue.command === 'endRun'
          ) {
            console.log('runEndedOrCanceled');
            if (this.localActiveToolId) {
              this.resetToolState(this.tools.filter(tool => tool.id === this.localActiveToolId)[0]);
            }
          }
        }
      }
    }
  }

  filterTools(filter: TOOL_CATEGORY) {
    const filtered = this.tools.filter(tool => tool.category === filter);
    return filtered;
  }

  activateTool(tool: CanvasCommand, $event) {
    if (tool.type === TOOL_TYPE.toggle) {
      // toggle tools track state to change name and icon
      tool.state = !tool.state;
      tool.name = tool.state ? tool.onName : tool.offName;
      tool.cssIcon = tool.state ? tool.onCssIcon : tool.offCssIcon;
      this.localActiveToolId = tool.state ? tool.id : null;
    } else {
      this.localActiveToolId = tool.id;
    }
    // create a copy so angular change detection picks it up instead of getting confused by the array reference never changing

    this.activeTool = Object.assign({}, tool);
    this.toolSelectedEvent.emit(this.activeTool);
  }

  resetToolState(tool: CanvasCommand) {
    if (tool && tool.type === TOOL_TYPE.toggle) {
      // toggle tools track state to change name and icon
      tool.state = !tool.state;
      tool.name = tool.state ? tool.onName : tool.offName;
      tool.cssIcon = tool.state ? tool.onCssIcon : tool.offCssIcon;
    }
    this.localActiveToolId = null;
    this.activeTool = null;
  }

  bindKeys(tools: Array<CanvasCommand>, keybindings) {
    for (const tool of tools) {
      if (tool.hotkey) {
        const binding = keybindings[tool.hotkey];
        this.hotkeysService.add(
          new Hotkey(
            binding,
            (event: KeyboardEvent, combo: string): ExtendedKeyboardEvent => {
              console.log('Combo: ' + combo + ',' + tool.name); // 'Combo: meta+shift+g' or 'Combo: alt+shift+s'
              const e: ExtendedKeyboardEvent = event;
              e.returnValue = false; // Prevent bubbling
              this.activateTool(tool, null);
              return e;
            },
            undefined,
            tool.name
          )
        );
      }
    }
  }

  // TODO: save a reference to the previously added hotkeys in order to remove

  unbindKeys(tools: Array<CanvasCommand>, keybindings) {
    for (const tool of tools) {
      if (tool.hotkey) {
        const binding = keybindings[tool.hotkey];
        this.hotkeysService.remove(
          new Hotkey(
            binding,
            (event: KeyboardEvent, combo: string): ExtendedKeyboardEvent => {
              console.log('Combo: ' + combo + ',' + tool.name); // 'Combo: meta+shift+g' or 'Combo: alt+shift+s'
              const e: ExtendedKeyboardEvent = event;
              e.returnValue = false; // Prevent bubbling
              this.activateTool(tool, null);
              return e;
            },
            undefined,
            tool.name
          )
        );
      }
    }
  }

  ngOnDestroy() {
    if (this.keybindings) {
      this.unbindKeys(this.tools, this.keybindings);
    }
  }
}
