import { Component, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CanvasCommand, TOOL_TYPE, TOOL_CATEGORY } from '@hcworkspace/persist';

@Component({
  selector: 'mep-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.css']
})
export class ToolbarComponent implements OnInit, OnChanges {
  @Input() tools: Array<CanvasCommand>;
  @Input() filter: TOOL_CATEGORY = null;
  @Input() orientation: string;
 // @Input() activeToolId: string;
  @Input() readOnly: boolean;


  @Output() toolSelectedEvent = new EventEmitter<CanvasCommand>();
  activeTool: CanvasCommand = null;
  localActiveToolId = null;
  orientationClass = 'btn-group';
  tooltipPosition = 'top';
  constructor() {
  }

  ngOnInit() {
    if (this.filter) {
      this.tools = this.filterTools(this.filter);
    }

    if (this.orientation && this.orientation === 'vertical') {
      this.orientationClass = 'btn-group-vertical';
      this.tooltipPosition = 'right';
    }

  }

  ngOnChanges() {
    if (this.filter) {
      this.tools = this.filterTools(this.filter);
    }
    // if (this.activeToolId !== this.localActiveToolId) {
    //   this.localActiveToolId = this.activeToolId;
    // }
  }

  filterTools(filter: TOOL_CATEGORY) {
    const filtered = this.tools.filter(
      tool => tool.category === filter);
    return filtered;
  }

  activateTool(tool: CanvasCommand, $event) {
    if (tool.type === TOOL_TYPE.toggle) {
      // toggle tools track state to change name and icon
      tool.state = !tool.state;
      tool.name = tool.state ? tool.onName : tool.offName;
      tool.cssIcon = tool.state ? tool.onCssIcon : tool.offCssIcon;
    }
    // create a copy so angular change detection picks it up instead of getting confused by the array reference never changing
    this.localActiveToolId = tool.id;
    this.activeTool = Object.assign({}, tool);
    this.toolSelectedEvent.emit(this.activeTool);
  }

}
