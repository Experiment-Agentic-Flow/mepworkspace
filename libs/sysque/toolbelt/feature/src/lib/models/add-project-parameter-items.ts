/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface ProjectParameterDataItems {
  projectParameterDataItems: ProjectParameterData;
}

export interface ProjectParameterData {
  discipline: string[];
  common: string[];
  structural: string[];
  HVAC: string[];
  energy: string[];
  Electrical: string[];
  Piping: string[];
  Infrastructure: string[];
}
