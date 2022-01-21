import {
  AdditionalFilter,
  ContentDataService,
  diametersSortingFunction,
  displayDnDiameters,
  displayInchesDiameters,
  displayMilimetersDiameters,
  dnUnit,
  FilterProperties,
  inchesDataBaseExtension,
  inchUnit,
  mmUnit,
  sortAlphabeticallyWithNumbersFunction,
} from '@hcworkspace/teklamep/contentbrowser/util';
import {
  ComponentPropertyPathConstants,
  PropertyConstants,
  PropertyPath,
} from '@hcworkspace/teklamep/shared/content-service';
import { DropdownFilter, DropdownFilterItem, FilterData, FilterType } from '@hcworkspace/teklamep/shared/filters';
import { Guid } from 'guid-typescript';
import { Observable, Subject } from 'rxjs';
import { first } from 'rxjs/operators';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { CbDropdownFilter, CbSliderFilter } from '../models/content-browser-filters';
import { SelectedPropertyFilter } from '../models/selected-property-filter';

class FiltersLabelsConstants {
  static Manufacturers = 'manufacturers';
  static ProductSeries = 'productSeries';
  static Diameters = 'diameters';
}

export class FilterManager {
  UpdateAvailableFiltersSubject = new Subject<any>();
  selectedPropertyFilters: SelectedPropertyFilter[] = [];
  private readonly filterData: FilterData;
  private readonly dataService: ContentDataService;
  private readonly filterProperties: FilterProperties;
  private readonly contentBrowserFacade: ContentBrowserFacade;

  constructor(
    filterData: FilterData,
    dataService: ContentDataService,
    filterProperties: FilterProperties,
    contentBrowserFacade: ContentBrowserFacade
  ) {
    this.filterData = filterData;
    this.dataService = dataService;
    this.filterProperties = filterProperties;
    this.contentBrowserFacade = contentBrowserFacade;
  }

  /**
   * Try update the main filters - Manufacturers, ProductType, ComponentGroup, Discipline
   * @param filterPropertyPath
   * @param value The value to be updated with
   * @returns True if the any of the mantioned filters were updated, False otherwise
   */
  tryUpdateMainFilters(filters: FilterProperties, filterPropertyPath: string, value: any): boolean {
    if (filterPropertyPath === ComponentPropertyPathConstants.ManufacturerNamePath.path) {
      this.filterProperties.manufacturers = value;
      filters.manufacturers = value;
      return true;
    }
    return false;
  }

  updateAvailableFilterData(selection: any, filter: CbDropdownFilter | CbSliderFilter) {
    const existingFilter = this.selectedPropertyFilters.find(
      (item) => item.propertyPath.path === filter.propertyPath.path
    );
    //Check if the user deselects the entire filter
    if (!selection || (Array.isArray(selection) && !selection.length)) {
      this.selectedPropertyFilters = this.selectedPropertyFilters.filter((item) => item !== existingFilter);
      this.UpdateAvailableFiltersSubject.next({
        filters: this.selectedPropertyFilters,
        selectionFilter: filter,
        resetFilters: true,
      });
    } else if (
      //Check if the user is changing selection
      existingFilter
    ) {
      (existingFilter.values = Array.isArray(selection) ? selection : [selection]),
        this.UpdateAvailableFiltersSubject.next({
          filters: this.selectedPropertyFilters,
          selectionFilter: filter,
          resetFilters: true,
        });
    } else {
      //user is selecting a filter
      const propertyFilter = {
        propertyPath: filter.propertyPath,
        values: Array.isArray(selection) ? selection : [selection],
      };

      this.selectedPropertyFilters.push(propertyFilter);

      this.UpdateAvailableFiltersSubject.next({
        filters: [propertyFilter],
        selectionFilter: filter,
        resetFilters: false,
      });
    }
  }

  private subscribeDropdownFilter(
    dropdownFilter: CbDropdownFilter,
    getDataFunction: Observable<any>,
    sortFunction: (array: any[]) => any[] = (array) => array.sort(),
    getGroupNameFunction: (item: string) => string = () => undefined,
    getDisplayNameFunction: (item: string) => string = (item) => item
  ) {
    this.contentBrowserFacade.isViewCreated$.pipe(first((value) => value === true)).subscribe((_) => {
      getDataFunction.pipe(first()).subscribe(
        (data) =>
          (dropdownFilter.data = sortFunction([...new Set(data)]).map((item: any) => {
            return new DropdownFilterItem(
              Guid.create().toString(),
              getDisplayNameFunction(item),
              item,
              getGroupNameFunction(item)
            );
          })),
        (error) => this.contentBrowserFacade.displayError(error)
      );
    });

    this.UpdateAvailableFiltersSubject.subscribe((data) =>
      this.disableFieldsForDropdownFilter(dropdownFilter, dropdownFilter.propertyPath, data)
    );
  }

  private disableFieldsForDropdownFilter(filter: DropdownFilter, filterPropertyPath: PropertyPath, data: any) {
    if (data.selectionFilter === filter && data.resetFilters === false) {
      return;
    }
    const filterData = filter.data;
    filter.data = [];

    if (data.resetFilters === true || (data.filters.length === 1 && data.filters[0].values.length >= 2)) {
      filterData.forEach((filterItem) => (filterItem.disabled = false));
    }

    const currentFilterSelectedValues = this.selectedPropertyFilters.find(
      (filterData) => filterData.propertyPath.path === filterPropertyPath.path
    )?.values;

    const availableProperties = this.getAvailableProperties(this.selectedPropertyFilters, filterPropertyPath);
    if (currentFilterSelectedValues) {
      availableProperties.push(...currentFilterSelectedValues);
    }

    filterData.forEach(
      (filterItem) =>
        (filterItem.disabled = !availableProperties.includes(filterItem.originalName) || filterItem.disabled)
    );

    filter.data = filterData;
  }

  private getAvailableProperties(filters: SelectedPropertyFilter[], property: PropertyPath) {
    return ContentDataService.components.items
      .filter((item) => {
        let isValid = true;
        for (const propertyFilter of filters) {
          if (propertyFilter.propertyPath.path === property.path) {
            continue;
          }
          if (!isValid) {
            break;
          }
          isValid = propertyFilter.values.includes(this.dataService.getProperty(item, propertyFilter.propertyPath));
        }
        return isValid;
      })
      .map((element) => this.dataService.getProperty(element, property));
  }

  //-------------------------------------------------------------------------------------------------------------------------------------------------
  //-----------------------------------------------------------------------COMMON FILTERS------------------------------------------------------------
  //-------------------------------------------------------------------------------------------------------------------------------------------------

  private createManufacturersFilter() {
    const manufacturersDropdownFilter = new CbDropdownFilter(
      FilterType.CheckboxDropdown,
      FiltersLabelsConstants.Manufacturers,
      ComponentPropertyPathConstants.ManufacturerNamePath
    );
    this.subscribeDropdownFilter(
      manufacturersDropdownFilter,
      this.dataService.getAllManufacturersForFilters(this.filterProperties)
    );

    this.filterData.dataSource.push(manufacturersDropdownFilter);
  }

  private createProductSeriesFilter() {
    const productSeriesDropdownFilter = new CbDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.ProductSeries,
      ComponentPropertyPathConstants.productSeriesPath
    );
    this.subscribeDropdownFilter(
      productSeriesDropdownFilter,
      this.dataService.getAllPropertyValues(this.filterProperties, ComponentPropertyPathConstants.productSeriesPath),
      sortAlphabeticallyWithNumbersFunction
    );
    this.filterProperties.additionalFilters.push(
      new AdditionalFilter(
        PropertyConstants.productSeries,
        PropertyConstants.stabiFilterProductSeries,
        ComponentPropertyPathConstants.productSeriesPath
      )
    );

    this.filterData.dataSource.push(productSeriesDropdownFilter);
  }

  private createDiametersFilter() {
    const diametersDropdownFilter = new CbDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.Diameters,
      ComponentPropertyPathConstants.diameter1DescriptionPath,
      true,
      true
    );
    this.subscribeDropdownFilter(
      diametersDropdownFilter,
      this.dataService.getAllPropertyValues(
        this.filterProperties,
        ComponentPropertyPathConstants.diameter1DescriptionPath
      ),
      diametersSortingFunction,
      (item) => (item.includes(dnUnit) ? dnUnit : item.includes(inchesDataBaseExtension) ? inchUnit : mmUnit),
      (item) =>
        item.includes(dnUnit)
          ? displayDnDiameters(item)
          : item.includes(inchesDataBaseExtension)
          ? displayInchesDiameters(item)
          : displayMilimetersDiameters(item)
    );
    this.filterProperties.additionalFilters.push(
      new AdditionalFilter(
        PropertyConstants.diameter1Description,
        PropertyConstants.stabiFilterDiameter1Description,
        ComponentPropertyPathConstants.diameter1DescriptionPath
      )
    );

    this.filterData.dataSource.push(diametersDropdownFilter);
  }

  //-------------------------------------------------------------------------------------------------------------------------------------------------
  //------------------------------------------------------------------------VALVE FILTERS------------------------------------------------------------
  //-------------------------------------------------------------------------------------------------------------------------------------------------

  createValveFilters() {
    if (this.filterProperties.manufacturers && !this.filterProperties.manufacturers.length) {
      this.createManufacturersFilter();
    }
    this.createProductSeriesFilter();
    this.createDiametersFilter();
  }

  //-------------------------------------------------------------------------------------------------------------------------------------------------
  //------------------------------------------------------------------------PUMP FILTERS------------------------------------------------------------
  //-------------------------------------------------------------------------------------------------------------------------------------------------

  createPumpFilters() {
    if (this.filterProperties.manufacturers && !this.filterProperties.manufacturers.length) {
      this.createManufacturersFilter();
    }
    this.createProductSeriesFilter();
    this.createDiametersFilter();
  }
}
