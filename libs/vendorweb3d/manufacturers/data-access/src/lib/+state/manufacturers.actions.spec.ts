import * as ManufacturersActions from './manufacturers.actions';
import { manufacturersMockData } from '@hcworkspace/vendorweb3d/manufacturers/model';

describe('Manufacturers Actions', () => {
  it('should create loadManufacturers action', () => {
    const props = {
      pageNum: 1,
      pageSize: 10,
      apiVer: '1.0',
    };
    const action = ManufacturersActions.loadManufacturers(props);

    expect(action.type).toBe('[Manufacturers] Load Manufacturers');
  });

  it('should create loadManufacturersSuccess action with payload', () => {
    const result = manufacturersMockData;
    const action = ManufacturersActions.loadManufacturersSuccess({ manufacturersData: manufacturersMockData });

    expect(action.type).toBe('[Manufacturers] Load Manufacturers Success');
    expect(action.manufacturersData).toEqual(result);
  });

  it('should create loadManufacturersFailure action with payload', () => {
    const errorMessage = 'Error loading manufacturers';
    const action = ManufacturersActions.loadManufacturersFailure({ errorMessage });

    expect(action.type).toBe('[Manufacturers] Load Manufacturers Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create manufecturersEffectsInit action', () => {
    const action = ManufacturersActions.manufecturersEffectsInit();
    expect(action.type).toBe('[Manufacturers] Init');
  });
});
