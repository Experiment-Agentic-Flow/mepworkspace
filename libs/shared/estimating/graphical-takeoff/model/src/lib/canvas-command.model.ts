import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { CanvasTool } from './canvas-tool';

export interface CanvasCommand {
  id?: string;
  name?: string;
  type: TOOL_TYPE;
  category: TOOL_CATEGORY;
  command?: COMMAND;
  commandsCombo?: COMMAND[];
  commandArgs?: any;
  tool?: CanvasTool;
  takeoff?: boolean;
  executed?: boolean;
  svgIcon?: string;
  offSvgIcon?: string;
  enabled?: boolean;
  callback?: () => void;
  default?: boolean;
  active?: boolean;
  allowAnnotations?: boolean;
  hotkey?: KEY_BINDING_ACTION;
  hotkeysCombo?: KEY_BINDING_ACTION[];
  order?: number;
  offName?: string;
  offEnableTools?: boolean;
  onName?: string;
  onEnableTools?: boolean;
  state?: boolean;
  instructions?: string;
  executeImmediately?: boolean;
  blocking?: boolean;
  invisible?: boolean;
}

export enum TOOL_TYPE {
  debug = 'debug',
}

export enum TOOL_CATEGORY {
  debug = 'debug',
}

export enum COMMAND {
  toggleDebugTools = 'toggleDebugTools',
}
