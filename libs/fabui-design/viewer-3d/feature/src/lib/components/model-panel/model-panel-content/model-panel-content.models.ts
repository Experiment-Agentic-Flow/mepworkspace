import { BOMCategory } from '../../bom-panel/bom.models';

export interface ModelPanelBomPart {
  id?: string;
  globalId?: string;
  externalId?: string;
  elementId?: string;
  modelId?: string;
  modelName?: string;
  partNumber?: string;
  name?: string;
  familyName?: string;
  dimensions?: string;
  size?: string;
  Size?: string;
  length?: number;
  Length?: number;
  material?: string;
  Material?: string;
  category?: BOMCategory | string;
  Category?: string;
  type?: string;
  status?: string;
  Status?: string;
  workPackageId?: string;
  workPackageName?: string;
  workPackage?: string;
  assemblyId?: string;
  assemblyName?: string;
  assembly?: string;
  spoolId?: string;
  spoolName?: string;
  spool?: string;
  spoolNumber?: string;
  Spool?: string;
  floor?: string;
  Floor?: string;
  area?: string;
  Area?: string;
  zone?: string;
  Zone?: string;
  system?: string;
  System?: string;
  systemType?: string;
  /** Per-instance "System Name" (e.g. "HWS 20") read from the Mechanical property set. */
  systemName?: string;
  materialType?: string;
  nominalSize?: string | number;
  nominalDiameter?: string | number;
  connectionType?: string;
  ConnectionType?: string;
  connection?: string;
  phase?: string;
  Phase?: string;
  phaseCode?: string;
  properties?: Record<string, unknown>;

  /** Revit UniqueIds for mapping BOM rows to 3D viewer entities via ConnectivityIndexService. */
  revitElementIds?: string[];
}
