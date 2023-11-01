import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';

export interface AddNewBomModel extends Pick<BomModel, 'projectId' | 'name' | 'applicationName' | 'description'> {}
