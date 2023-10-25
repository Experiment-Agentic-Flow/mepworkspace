import { TestBed } from "@angular/core/testing";
import { ContentListGridColumnDefinition } from "./content-list-grid-column-definition";
import { ContentListGridConfig } from "./content-list-grid.config";

describe('ContentListGridConfig', () => {
  const contentListGridColumnDefinitionMock = {
    name: {
      dataField: 'name',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentListGridColumnDefinition,
        { provide: ContentListGridColumnDefinition, useValue: contentListGridColumnDefinitionMock }
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(ContentListGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the columns to the content list grid', () => {
    const dataFields = ['name'];
    const config = TestBed.inject(ContentListGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  
  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(ContentListGridConfig);

    expect(config.options.toolbarOptions.visible).toEqual(false);
  });

  describe('getGridOptions', () => {
    it('should return the grid options', () => {
      const config = TestBed.inject(ContentListGridConfig);
      expect(config.getGridOptions()).toEqual(config.options);
    });
  });

});