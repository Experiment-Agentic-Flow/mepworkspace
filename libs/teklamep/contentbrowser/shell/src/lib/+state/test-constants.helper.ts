/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { FilterProperties, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';

const newValue = 'test_value';
const newArrayValue = ['t', 'e', 's', 't', '_', 'v', 'a', 'l', 'u', 'e'];
const newId = 'test_id';
const newWarning = {
  name: 'warning',
  type: 'warning',
};
const error = 'error';
const testDiscipline = 'discipline';
const testDisciplines = ['discipline_1', 'discipline_2', 'discipline_3'];
const testComponentGroup = 'componentGroup';
const testComponentGroups = ['componentGroup_1', 'componentGroup_2', 'componentGroup_3'];
const testManufacturer = 'manufacturer';
const testProductType = 'productType';

const testFilterProperties: FilterProperties = {
  manufacturers: [],
  discipline: undefined,
  componentGroup: undefined,
  productType: undefined,
  additionalFilters: [],
};

const testSearchFilterCategory: SearchFilterCategory = {
  id: 'test_id',
  filterKey: undefined,
  filterHeading: undefined,
  filterValue: undefined,
  expanded: false,
  hasChildren: false,
  children: [],
};

const testSearchFilterCategoryBreadCrumbsDiscipline: SearchFilterCategory = {
  ...testSearchFilterCategory,
  id: 'discipline_id',
  filterHeading: 'Discipline',
  hasChildren: true,
  children: [
    {
      ...testSearchFilterCategory,
      id: 'test_id_children_1',
      filterHeading: 'discipline',
      hasChildren: true,
      children: [
        {
          ...testSearchFilterCategory,
          id: 'test_id_children_1.1',
          filterHeading: 'discipline',
          hasChildren: true,
          children: [
            {
              ...testSearchFilterCategory,
              id: 'test_id_children_1.1.1',
              filterHeading: 'discipline',
            },
          ],
        },
      ],
    },
  ],
};

const testSearchFilterCategoryBreadCrumbsSelectedFiltersDiscipline = {
  ...testSearchFilterCategoryBreadCrumbsDiscipline,
  children: [
    {
      ...testSearchFilterCategoryBreadCrumbsDiscipline.children[0],
      filterHeading: 'Discipline',
    },
  ],
};

const testSearchFilterCategoryBreadCrumbsManufacturer: SearchFilterCategory = {
  ...testSearchFilterCategory,
  id: 'manufacturer_id',
  filterHeading: 'Manufacturer',
  hasChildren: true,
  children: [
    {
      ...testSearchFilterCategory,
      id: 'test_id_children_1',
      filterHeading: 'manufacturer',
      hasChildren: true,
      children: [
        {
          ...testSearchFilterCategory,
          id: 'test_id_children_1.1',
          filterHeading: 'manufacturer',
          hasChildren: true,
          children: [
            {
              ...testSearchFilterCategory,
              id: 'test_id_children_1.1.1',
              filterHeading: 'manufacturer',
              hasChildren: true,
              children: [],
            },
          ],
        },
      ],
    },
  ],
};

const testSearchFilterCategoryBreadCrumbsSelectedFiltersManufacturer = {
  ...testSearchFilterCategoryBreadCrumbsManufacturer,
  children: [
    {
      ...testSearchFilterCategoryBreadCrumbsManufacturer.children[0],
      filterHeading: 'Manufacturers',
      children: [
        {
          ...testSearchFilterCategoryBreadCrumbsManufacturer.children[0].children[0],
          filterHeading: 'manufacturers',
          children: [
            {
              ...testSearchFilterCategoryBreadCrumbsManufacturer.children[0].children[0].children[0],
              filterHeading: 'manufacturers',
            },
          ],
        },
      ],
    },
  ],
};

export const testHelperUtil = {
  newValue,
  newArrayValue,
  newId,
  newWarning,
  error,
  testDiscipline,
  testDisciplines,
  testComponentGroup,
  testComponentGroups,
  testManufacturer,
  testProductType,
  testSearchFilterCategory,
  testFilterProperties,
  testSearchFilterCategoryBreadCrumbsDiscipline,
  testSearchFilterCategoryBreadCrumbsSelectedFiltersDiscipline,
  testSearchFilterCategoryBreadCrumbsManufacturer,
  testSearchFilterCategoryBreadCrumbsSelectedFiltersManufacturer,
};
