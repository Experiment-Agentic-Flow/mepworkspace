import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Pipe({
  name: 'searchProperty',
})
export class searchPropertyPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(property: any, searchText: string): any {
    if (!property) {
      return searchText;
    }
    if (!searchText) {
      return property;
    }
    searchText = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(searchText, 'gi');
    let result = property.replace(regex, (match) => `<span style='background-color:#337ab7;color:white'>${match}</span>`);
    return this.sanitizer.bypassSecurityTrustHtml(result);
  }
}
