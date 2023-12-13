import { Type } from "@angular/core";

export interface SysqueTabModel{
    component: Type<any>,
    name: string,  
    inputs: Record<string, unknown>
}