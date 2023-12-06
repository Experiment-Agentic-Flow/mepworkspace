import { RelationshipManagerConfig } from '@hcworkspace/shared/content/distributor/management/data-access';
import { environment } from '../../environments/environment';

export const relationshipManagerConfig: RelationshipManagerConfig = {
  relationshipManagerURI: environment.relationshipManagerURI
}
