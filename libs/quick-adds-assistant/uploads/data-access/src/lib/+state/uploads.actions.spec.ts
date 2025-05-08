import * as UploadsActions from './uploads.actions';
import { ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';

describe('Uploads Actions', () => {
  it('should create uploadsEffectsInit action', () => {
    const action = UploadsActions.uploadsEffectsInit();
    expect(action.type).toBe('[Uploads] Init');
  });
});
