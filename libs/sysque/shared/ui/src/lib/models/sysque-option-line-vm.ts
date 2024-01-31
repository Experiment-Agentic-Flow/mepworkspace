import { Type } from "@angular/core";

export interface SysqueOptionLineVM{
    title: string;
    content: Type<any>;
    expended: boolean;
    enabled: boolean;
  }