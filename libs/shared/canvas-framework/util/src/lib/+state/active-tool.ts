import { SecondarySearchArea } from '@hcworkspace/shared/autocount/model';
import Constants from '../config/constants';

export interface CanvasTool {
  name: string;
  selectMode: boolean;
  groupMode: boolean;
  takeoffId?: string;
  groupId?: string;
  takeoffItem?: any;
  isAddition?: boolean;
  activeSymbolPath?: string;
  svgWidth?: number;
  svgHeight?: number;
  continuedRun?: boolean;
  //todo refactor out runinfo and drawing counts for a better continued drawing implementation
  runInfo?: any;
  drawingCounts?: any;
  secondarySearchArea?: SecondarySearchArea;
  pointStyleSVG?: string;
  drawingCompare?: boolean; 
  paused?: boolean;
}

export default class ActiveTool {
  private static canvasTool: CanvasTool = {
    name: '',
    selectMode: false,
    groupMode: true,
    groupId: '',
    takeoffId: '',
    takeoffItem: null,
    secondarySearchArea: null,
    pointStyleSVG: '',
    drawingCompare: false,
    paused: false    
  };

  static get tool(): CanvasTool {
    return ActiveTool.canvasTool;
  }

  static properties = {
    id: null,
    stroke: '#084a91',
    highlighterStroke: '#ffff00',
    baseStroke: '#084a91',
    strokeStyle: '#000',
    strokeWidth: 3,
    highlighterWidth: 20,
    vertexStroke: '#084a91',
    baseVertexStroke: '#084a91',
    radius: 3,
    smallRadius: 3,
    tinyRadius: 2,
    opacity: 1,
    fill: '#084a91',
    baseFill: '#084a91',
    label: '',
    apprentice: false,
    counted: true,
    adder: 0,
    elevation: 0,
    totalIsoLength: 0,
    calcLength: 0,
    detailScale: null,
    linePattern: { name: 'Solid', strokeDashArray: null },
    styleId: 'default',
    circleStyle: Constants.CIRCLE_STYLES.circle,
    symbolPointId: null,
    layerId: 'default',
    pointText: null
  };

  static changeProperties(properties) {
    const props = Object.assign({}, properties);
    if (props.hasOwnProperty('fill')) {
      ActiveTool.properties.baseFill = ActiveTool.properties.fill = props.fill;
    }
    if (props.hasOwnProperty('stroke')) {
      ActiveTool.properties.baseStroke = ActiveTool.properties.stroke = props.stroke;
    }
    if (props.hasOwnProperty('strokeWidth')) {
      ActiveTool.properties.strokeWidth = props.strokeWidth;
    }
    if (props.hasOwnProperty('vertexStroke')) {
      ActiveTool.properties.baseVertexStroke = ActiveTool.properties.vertexStroke = props.vertexStroke;
    }
    if (props.hasOwnProperty('label')) {
      ActiveTool.properties.label = props.label;
    }
    if (props.hasOwnProperty('highlighterColor')) {
      ActiveTool.properties.highlighterStroke = props.highlighterColor
    }
    if (props.hasOwnProperty('highlighterWidth')) {
      ActiveTool.properties.highlighterWidth = props.highlighterWidth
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
    if (props.hasOwnProperty('pointText')){
      ActiveTool.properties.pointText = props.pointText;
    }
    if (props.hasOwnProperty('symbolPointId')){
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
      takeoffItem: null,
    });

    this.properties.label = '';
  }
}
