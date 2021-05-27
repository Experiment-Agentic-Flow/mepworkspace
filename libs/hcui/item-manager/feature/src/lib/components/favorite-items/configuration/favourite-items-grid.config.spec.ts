import { TestBed } from '@angular/core/testing';
import {FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { FavouriteItemsGridConfig } from './favourite-items-grid.config';

describe('FavouritesGridConfig', () => {

    const favouritesGridColumnDefinitionMock = {
        name:{
            dataField: 'name',
        }, 
        industry: {
            dataField: 'industry',
        }, 
        sortOrder:{
            dataField: 'sortOrder',
        }
      };


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FavouritesGridConfig,
        { provide: FavouritesGridColumnDefinition, useValue: favouritesGridColumnDefinitionMock },
      ],
    });
  });

  it('Should Create', () => {
    const config = TestBed.inject(FavouritesGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns to CustomItem grid for Uk', () => {
    const dataFields = [
      'name',
      'industry',
      'sortOrder'
    ];
    const config = TestBed.inject(FavouritesGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should set the toolbarOptions to the default settings', () => {
    const config = TestBed.inject(FavouritesGridConfig);

    expect(config.options.toolbarOptions.visible).toEqual(false);   
  });
  
});