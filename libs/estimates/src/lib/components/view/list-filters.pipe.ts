import { Pipe, PipeTransform } from '@angular/core';

export const applyFilter = (list: any[], filterMap: { [key: string]: any }, matcher: (itemValue: string, filterValue: string) => boolean)=> {
  if (!filterMap) return list;
  
  return list.filter((item: { [key: string]: string }) => {
    return Object.keys(filterMap).every(key => {
      return (filterMap[key] || filterMap[key] === false) ? matcher(item[key], filterMap[key]) : true;
    });
  });
}

@Pipe({ name: 'startsWith' })
export class StartsWithPipe implements PipeTransform {
  transform(list: any[], filterMap: { [key: string]: any }): any[] {
    return applyFilter(list, filterMap, (itemValue, filterValue) => {
        return itemValue.toLowerCase().startsWith(filterValue.toLowerCase());
    });
  }
}

@Pipe({ name: 'contains' })
export class ContainsPipe implements PipeTransform {
  transform(list: any[], filterMap: { [key: string]: any }): any[] {
    return applyFilter(list, filterMap, (itemValue, filterValue) => {
      return itemValue.toLocaleLowerCase().indexOf(filterValue.toLocaleLowerCase()) !== -1
    });
  }
}

