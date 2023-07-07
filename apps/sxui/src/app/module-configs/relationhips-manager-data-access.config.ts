import { RelationshipsManagerDataAccessConfig } from '@hcworkspace/sxui/manage-contractors/data-access';
import { environment } from '../../environments/environment';

export const relationshipsManagerDataAccessConfig: RelationshipsManagerDataAccessConfig = {
  relationshipsManagerUrl: environment.relationshipsManagerUrl
};
