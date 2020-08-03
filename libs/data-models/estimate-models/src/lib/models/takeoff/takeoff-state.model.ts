import { CustomSize } from '@hcworkspace/data-models/estimate-models';
import { AuditTrailRecord } from "./takeoffObjects";
import { TakeoffViewModel, UniqueTakeoffs } from "./takeoff-model";
import { CanvasCommand } from "../canvas/canvasCommand";

export interface TakeoffState {
  canvasMetrics: any;
  auditTrail: AuditTrailRecord[];
  list: TakeoffViewModel[]; // list of Takeoff; analogous to a sql normalized table
  selectedId?: string | number; // which Takeoff record has been selected
  newRun: TakeoffViewModel;
  canvasCommands?: CanvasCommand[]; // incoming canvas commands
  activeCommand?: CanvasCommand; // currently executing canvas command
  loaded: boolean; // has the Takeoff list been loaded, also provides the busy spinner when loading takeoff
  error?: any; // last none error (if any)
  footerPriceTotal?: number; //sum of secondaryPayload priceTotal
  footerLaborTotal?: number; //sum of secondaryPayload laborTotal
  takeoffSaving: boolean; //provides the busy spinner when saving takeoff
  takeoffDeleting: boolean; //provides the busy spinner when deleting takeoff
  runActive: boolean;
  runValid: boolean;
  isTicksheetCollapsed: boolean; // determines if takeoff list is hidden or not
  uniqueLuckinsTakeoffItems: UniqueTakeoffs[];
  customSize :CustomSize;
}

export const TAKEOFF_FEATURE_KEY = 'takeoff';
export interface TakeoffPartialState {
  readonly [TAKEOFF_FEATURE_KEY]: TakeoffState;
}
export const initialTakeoffState: TakeoffState = {
  canvasMetrics: null,
  auditTrail: null,
  list: [],
  newRun: null,
  canvasCommands: [],
  activeCommand: null,
  loaded: false,
  footerPriceTotal: null,
  footerLaborTotal: null,
  takeoffSaving: false,
  takeoffDeleting: false,
  runActive: false,
  runValid: false,
  isTicksheetCollapsed: false,
  uniqueLuckinsTakeoffItems: [],
  customSize : null
};
