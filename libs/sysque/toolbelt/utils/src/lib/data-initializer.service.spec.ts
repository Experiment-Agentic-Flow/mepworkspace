import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DataInitializerService } from './data-initializer.service';
import { toolGroupsData } from '../../../data-access/src/lib/domain/data/tool-items.data';
import { systemSpecification } from '../../../data-access/src/lib/domain/data/system-spec';
import { SystemDef } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-def';
import { HangerSpecification } from 'libs/sysque/toolbelt/data-access/src/lib/domain/hanger-specification';

describe('DataInitializerService', () => {
  let service: DataInitializerService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DataInitializerService],
    });
    service = TestBed.inject(DataInitializerService);
  });



  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should InitializeToolbeltAccordionGroupsFromJson', () => {
    service.InitializeToolbeltAccordionGroupsFromJson().subscribe((data) => {
      expect(data).toEqual(toolGroupsData);
    });
  })
    it('should InitializeSystemDefFromJson', () => {
        service. InitializeSystemDefFromJson().subscribe((data) => {
          expect(data).toEqual(systemSpecification['systemDef'] as SystemDef[]);
        });
   
  })


  it('should InitializeHangerSpecificationFromJson', () => {
    service. InitializeHangerSpecificationFromJson().subscribe((data) => {
      expect(data).toEqual(systemSpecification['hangerSpecifications'] as HangerSpecification[]);
    });

})



})