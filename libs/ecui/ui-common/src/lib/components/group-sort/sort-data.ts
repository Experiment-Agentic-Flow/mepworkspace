import { Guid } from 'guid-typescript';

export class SortData {
  public name: string;
  public id: string;
  public disabled: boolean;
  constructor(
    public categoryName: string,
    public iconName: string,
    public members?: any[],
    public memberNameProperty?: string,
    public memberKeyProperty?: string,
    isDisabled: boolean = false
  ) {
    this.id = Guid.create().toString();
    this.name = categoryName;
    this.disabled = isDisabled;
  }
}
