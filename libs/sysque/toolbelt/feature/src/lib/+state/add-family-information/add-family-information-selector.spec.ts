/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { AddFamilyInformationState } from "./add-family-information-reducer";
import { TestBed } from "@angular/core/testing";
import { AddFamilyInformationReturnCodes } from "../../models/family-information-model";
import { selectOpenPdfFile, selectPdfLocationPath, selectUserCustomImage } from "./add-family-information-selector";

describe('AddFamilyInformationSelector', () => {
  let store: MockStore<AddFamilyInformationState>;
  let state: AddFamilyInformationState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({
          initialState: {
            saveResponse: AddFamilyInformationReturnCodes.NoMessage,
            pdfLocationPath: 'test',
            openPdfFile: 7 as AddFamilyInformationReturnCodes
          }
        })
      ]
    });

    store = TestBed.inject(MockStore);
    state = {
      pdfLocationPath: 'test',
      openPdfFile: 7 as AddFamilyInformationReturnCodes,
      userCustomImage: 'test'
    };
    store.setState(state);
  });

  it('should select the pdfLocationPath', () => {
    const result = selectPdfLocationPath.projector(state);

    expect(result).toEqual('test');
  });

  it('should select the openPdfFile', () => {
    const result = selectOpenPdfFile.projector(state);

    expect(result).toEqual(7 as AddFamilyInformationReturnCodes);
  });

  it('should select the userCustomImage', () => {

    // Act
    const result = selectUserCustomImage.projector(state);

    // Assert
    expect(result).toEqual('test');
  });
});