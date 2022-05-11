//Basically this pipe for search the text from the list; FieldListComponent uses it
import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
  name: 'search'
})
export class SearchPipe implements PipeTransform {
  transform(items: any[], searchText: string, searchTextLength: number, ...fields: string[]  /* Added for multiple field search */): any[] {
    if (!items) return [];
    if (!searchText || searchText.trim().length < searchTextLength) return items;
    searchText = searchText.trim().toLowerCase();
    const found = items.filter(it => {
      return this.searchTextByFields(it, searchText, ...fields);
    });
    return found;
  }

  private searchTextByFields(item: any, searchText: string, ...fields: string[]): boolean {
    if (!item) return false;

    return fields.any(field => item[field] && item[field].toString().trim().toLowerCase().includes(searchText));
  }
}