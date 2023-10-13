import { CanvasTool, ToolStyle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';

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
    highlighterStroke: '#ffff00',
    baseStroke: '#084a91',
    strokeStyle: '#000',
    strokeWidth: 3,
    highlighterWidth: 20,
    baseVertexStroke: '#084a91',
    radius: 3,
    smallRadius: 3,
    tinyRadius: 2,
    opacity: 1,
    baseFill: '#084a91',
    label: '',
    itemDescription: undefined as string,
    apprentice: false,
    counted: true,
    adder: 0,
    elevation: 0,
    totalIsoLength: 0,
    calcLength: 0,
    detailScale: null,
    linePattern: { name: 'Solid', strokeDashArray: null },
    styleId: 'default',
    circleStyle: CircleStyle.circle as string,
    symbolPointId: null,
    layerId: 'default',
    pointText: null,
  };

  static changeProperties(properties: Partial<ToolStyle>) {
    const props = Object.assign({}, properties);
    if (props.hasOwnProperty('baseFill')) {
      ActiveTool.properties.baseFill = props.baseFill;
    }
    if (props.hasOwnProperty('baseStroke')) {
      ActiveTool.properties.baseStroke = props.baseStroke;
    }
    if (props.hasOwnProperty('strokeWidth')) {
      ActiveTool.properties.strokeWidth = props.strokeWidth;
    }
    if (props.hasOwnProperty('baseVertexStroke')) {
      ActiveTool.properties.baseVertexStroke = props.baseVertexStroke;
    }
    if (props.hasOwnProperty('label')) {
      ActiveTool.properties.label = props.label;
    }
    if (props.hasOwnProperty('highlighterColor')) {
      ActiveTool.properties.highlighterStroke = props.highlighterColor;
    }
    if (props.hasOwnProperty('highlighterWidth')) {
      ActiveTool.properties.highlighterWidth = props.highlighterWidth;
    }
    if (props.hasOwnProperty('linePattern')) {
      ActiveTool.properties.linePattern = props.linePattern;
    }
    if (props.hasOwnProperty('styleId')) {
      ActiveTool.properties.styleId = props.styleId;
    }
    if (props.hasOwnProperty('circleStyle')) {
      ActiveTool.properties.circleStyle = props.circleStyle;
    }
    if (props.hasOwnProperty('radius')) {
      ActiveTool.properties.radius = props.radius;
    }
    if (props.hasOwnProperty('layerId')) {
      ActiveTool.properties.layerId = props.layerId;
    }
    if (props.hasOwnProperty('opacity')) {
      ActiveTool.properties.opacity = props.opacity;
    }
    if (props.hasOwnProperty('pointText')) {
      ActiveTool.properties.pointText = props.pointText;
    }
    if (props.hasOwnProperty('symbolPointId')) {
      ActiveTool.properties.symbolPointId = props.symbolPointId;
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
