import { CanvasTool, ToolStyle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

export default class ActiveTool {
  private static canvasTool: CanvasTool = {
    name: '',
    selectMode: false,
    groupMode: true,
    groupId: '',
    takeoffId: '',
    secondarySearchArea: null,
    pointStyleSVG: '',
    drawingCompare: false,
    paused: false,
  };

  static get tool(): CanvasTool {
    return ActiveTool.canvasTool;
  }

  static properties = {
    id: null,
    itemDescription: undefined as string,
    counted: true,
    adder: 0,
    elevation: 0,
    totalIsoLength: 0,
    calcLength: 0,
    detailScale: null,
  };

  static changeProperties(properties: Partial<ToolStyle>) {}

  static setTool(tool: CanvasTool) {
    this.canvasTool = tool;
    if (this.setToolCallback) {
      this.setToolCallback(tool);
    }
  }

  static setToolCallback: (tool) => void;

  static setDefaultTool() {
    this.setTool({
      name: '',
      selectMode: false,
      groupMode: true,
      groupId: '',
      takeoffId: '',
    });

    this.properties.itemDescription = undefined;
  }
}
