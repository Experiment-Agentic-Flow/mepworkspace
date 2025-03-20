import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
  name: 'nonDeleted',
  standalone: false
})
export class NonDeletedPipe implements PipeTransform {
  transform(items: any[], property: string): any[] {
    if (!items) return [];
    return items.filter(item => (property ? this.getPropertyValue(item, property) : item.isDeleted) !== true);
  }

  getPropertyValue(item, property) {
    let value = item;

    if (value && property) {
      for (const result of property.split('.')) {
        value = value[result];
      }
    }
    return value;
  }
}
