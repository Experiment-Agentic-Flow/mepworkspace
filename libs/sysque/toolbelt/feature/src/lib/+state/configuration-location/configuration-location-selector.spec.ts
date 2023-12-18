import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as configurationLocationReducer from './configuration-location-reducer';
import { selectFolderPath } from './configuration-location-selector';
import { ConfigurationLocationReturnCodes } from '../../models/configuration-location-return-codes';


describe('Configuration Location Selectors', () => {
  let store: MockStore<configurationLocationReducer.ConfigurationLocationState>;
  let state: configurationLocationReducer.ConfigurationLocationState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({
          initialState: {
            fileName: 'fileName.xlsx',
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    state = {
        folderPath: 'test',
        statusCode: ConfigurationLocationReturnCodes.Success
    };
    store.setState(state);
  });

  it('should select the folder path state', () => {
    const result = selectFolderPath.projector(state);
    expect(result.folderPath).toEqual('test');
    expect(result.statusCode).toEqual(ConfigurationLocationReturnCodes.Success);
  });
});