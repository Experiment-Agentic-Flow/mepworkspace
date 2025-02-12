import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SortingService {
  static sortDataByProperty<T>(data: T[], sortProperty: keyof T): T[] {
    const mappedTags = new Map<string, string>();

    data.forEach((tag) => {
      const tagName = tag[sortProperty] as string;
      if (tagName != null && !mappedTags.has(tagName)) {
        mappedTags.set(tagName, collapseWhitespace(tagName));
      }
    });

    data.sort((a, b) => {
      if (a[sortProperty] == null) {
        return -1;
      }

      if (b[sortProperty] == null) {
        return 1;
      }

      return mappedTags
        .get(a[sortProperty] as string)
        .toLowerCase()
        .localeCompare(mappedTags.get(b[sortProperty] as string).toLowerCase(), undefined, {
          numeric: true,
          sensitivity: 'base',
        });
    });

    return data;
  }

  static sortDataByMultipleProperties<T>(data: T[], sortProperties: string[]) {
    if(sortProperties == null || sortProperties.length === 0) 
      return;

    const areDistinctValues = Array.from(new Set(sortProperties)).length === sortProperties.length;

    if (areDistinctValues) {
      const mappedTags = new Map<string, string>();

      data.forEach((tag) => {
        sortProperties.forEach((sortProperty) => {
          if (tag[sortProperty] != null && !mappedTags.has(tag[sortProperty])) {
            mappedTags.set(tag[sortProperty], collapseWhitespace(tag[sortProperty]));
          }
        });
      });

      return data.sort((a, b) => {
        for (let sortProperty of sortProperties) {
          if (a[sortProperty] == null) {
            return -1;
          }

          if (b[sortProperty] == null) {
            return 1;
          }

          const x = mappedTags.get(a[sortProperty] as string).toLowerCase();
          const y = mappedTags.get(b[sortProperty] as string).toLowerCase();

          if (x !== y) {
            return x.localeCompare(y, undefined, {
              numeric: true,
              sensitivity: 'base',
            });
          }
        }
      });
    }

    return;
  }
}

function collapseWhitespace(input: string): string {
  return input.replace(/\s+/g, ' ').trim(); // search for all whitespace and replace with a single space
}
