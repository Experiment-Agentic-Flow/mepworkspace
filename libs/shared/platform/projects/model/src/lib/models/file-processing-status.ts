/**Valid extension to check against processing status for an uploaded file */
export type ValidFileProcessingFormats = 
  'trb' |
  'pdf' |
  'thumbnail' |
  'geojson' |
  'bsq' |
  'f3d';

/**
 * Interface for the response from GetprocessingstatusofaFile
 * https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Files/GetprocessingstatusofaFile
 */
export interface FileProcessingStatus {
  /** The id of the file in question */
  fileId: string;
  /** Status has 0-100 for valid values and negative for processing error */
  status: number;
}

export const ProcessedStatusCode = 100
