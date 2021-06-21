import { TestBed } from '@angular/core/testing';
import {FavoriteItemsGridColumnDefinition } from './favorite-items-grid-column-definition';
import { FavoriteItemsGridConfig } from './favorite-items-grid.config';


describe('FavoriteItemsGridConfig', () => {

    const favouriteItemsGridColumnDefinitionMock = {
      itemDescription:{
            dataField: 'description',
        }, 
        manufacturer: {
            dataField: 'manufacturer',
        }, 
        catalogNumber: {
          dataField: 'catalogNumber',
        }, 
        size: {
          dataField: 'size',
        }, 
        itemType: {
          dataField: 'itemType',
        }, 
          sortOrder:{
              dataField: 'sortOrder',
        },
        itemSource: {
          dataField: 'source',
        }, 
    };


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FavoriteItemsGridConfig,
        { provide: FavoriteItemsGridColumnDefinition, useValue: favouriteItemsGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(FavoriteItemsGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns to CustomItem grid for Uk', () => {
    const dataFields = [
      'catalogNumber',
      'description',
      'size',
      'itemType',
      'manufacturer',
      'source',
      'sortOrder'
    ];
    const config = TestBed.inject(FavoriteItemsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(FavoriteItemsGridConfig);

    expect(config.options.toolbarOptions.visible).toEqual(false);   
  });
  
});