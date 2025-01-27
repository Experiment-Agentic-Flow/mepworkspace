import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SortingService {
  static sortDataByProperty<T>(data: T[], sortProperty: keyof T): T[] {
    const collapseWhitespace = (input: string): string => {
      return input.replace(/\s+/g, ' ').trim(); // search for all whitespace and replace with a single space
    };

    const mappedTags = new Map<string, string>();

    data.forEach((tag) => {
      const tagName = tag[sortProperty] as string;
      if (tagName != null && !mappedTags.has(tagName)) {
        mappedTags.set(tagName, collapseWhitespace(tagName));
      }
    });

    data.sort((a, b) => {
      if (a[sortProperty] == null) {
        return 1;
      }

      if (b[sortProperty] == null) {
        return -1;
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
}
