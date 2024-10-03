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
    label: '',
    itemDescription: undefined as string,
    counted: true,
    adder: 0,
    elevation: 0,
    totalIsoLength: 0,
    calcLength: 0,
    detailScale: null,
    pointText: null,
  };

  static changeProperties(properties: Partial<ToolStyle>) {
    const props = Object.assign({}, properties);
    if (props.hasOwnProperty('label')) {
      ActiveTool.properties.label = props.label;
    }
    if (props.hasOwnProperty('pointText')) {
      ActiveTool.properties.pointText = props.pointText;
    }
  }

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

    this.properties.label = '';
    this.properties.itemDescription = undefined;
  }
}
