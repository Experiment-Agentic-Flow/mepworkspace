import { map } from 'rxjs/operators';
import { MockProviderService } from './mock-provider.service';
import { ContentSearchFilter } from '../models/content-search-filter';

const manufacturerQuery = (mockProviderService: MockProviderService) => {

  return mockProviderService.getManufacturers().pipe(
    map((manufacturers: any[]) => {
      const filterOptions = manufacturers.map(m => <ContentSearchFilter>({
        filterHeading: m.name,
        filterField: 'manufacturer',
        filterValue: m.id
      }));
      return filterOptions;
    })
  );
};

const manufacturersFilter = (mockProviderService: MockProviderService) => ({
  filterHeading: 'Manufacturers',
  hasChildren: true,
  fetchChildren: () => manufacturerQuery(mockProviderService)
});

export const mockProviderFilters = {
  manufacturersFilter
};
