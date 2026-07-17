import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
import { EstimateError } from '../models/model';

export const ESTIMATES_FEATURE_KEY = 'estimates';

/**
 * Interface for the 'Estimates' data used in
 *  - EstimatesState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

export interface EstimatesState {
  estimateList: MEPEstimateDto[]; // list of Estimates; analogous to a sql normalized table
  selectedEstimate?: MEPEstimateDto; // which Estimates record has been selected
  loaded: boolean; // has the Estimates list been loaded
  error?: EstimateError; // last none error (if any)
  deletedEstimateId?: string;
  createdEstimateId?: string;
  updated?: MEPEstimateDto;
  selectedId?: string;
  isCanvasTabOpening?: boolean;
}

export interface EstimatesPartialState {
  readonly [ESTIMATES_FEATURE_KEY]: EstimatesState;
}

export const initialEstimatesState: EstimatesState = {
  estimateList: [],
  loaded: false,
  selectedId: null,
  selectedEstimate: null,
  deletedEstimateId: null,
  createdEstimateId: null,
  updated: null,
  error: null,
  isCanvasTabOpening: false,
};
