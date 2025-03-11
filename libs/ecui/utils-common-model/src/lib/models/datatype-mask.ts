import { DataType } from './models.model';

// bitmap representation of DataType, suitable for representing a set of DataTypes

export enum DataTypeMask {
  // tslint:disable: no-bitwise
  None = 0,
  Object = 1 << DataType.Object,
  String = 1 << DataType.String,
  Number = 1 << DataType.Number,
  Date = 1 << DataType.Date,
  Boolean = 1 << DataType.Boolean,
  All = (1 << DataType.String) | (1 << DataType.Number) | (1 << DataType.Date) | (1 << DataType.Boolean),
  AllButBoolean = (1 << DataType.String) | (1 << DataType.Number) | (1 << DataType.Date) | (1 << DataType.Object)
}
