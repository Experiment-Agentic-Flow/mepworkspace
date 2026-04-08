import { ExportParameters } from './export-parameters.model';
import { Manufacturer } from './manufacturer.model';
import { PublicationType } from './publication-type.model';

export interface GenerateFileWizardModel {
  publicationType: PublicationType;
  manufacturer: Manufacturer;
  exportParameters: ExportParameters;
}
