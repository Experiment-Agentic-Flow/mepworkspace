import { Injectable } from '@angular/core';
import { HangerSpecification} from '../../../data-access/src/lib/domain/hanger-specification';
import {  SystemDef } from '../../../data-access/src/lib/domain/system-def';
import { systemSpecification } from '../../../data-access/src/lib/domain/data/system-spec';
import { toolGroupsData } from '../../../data-access/src/lib/domain/data/tool-items.data';
import { Observable, of } from 'rxjs';
import { ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';


@Injectable({
  providedIn: 'root',
})
export class DataInitializerService {

  InitializeToolbeltAccordionGroupsFromJson():Observable<ToolGroup[]> {
    const result: ToolGroup[] = toolGroupsData;
    return of(result);
  }

  InitializeSystemDefFromJson(): Observable<SystemDef[]> {
    const result: SystemDef[] = systemSpecification['systemDef'] as SystemDef[];
    return of(result);
  }

  InitializeHangerSpecificationFromJson(): Observable<HangerSpecification[]> {
    const result: HangerSpecification[] = systemSpecification['hangerSpecifications'] as HangerSpecification[];
    return of(result);
  }
}
