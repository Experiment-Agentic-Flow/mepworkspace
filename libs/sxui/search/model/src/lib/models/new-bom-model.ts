import { BomModel } from './bom-model';

export interface AddNewBomModel extends Pick<BomModel, 'projectId' | 'name' | 'applicationName' | 'description'> {}
