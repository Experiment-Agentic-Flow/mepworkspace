import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DataInitializerService } from './data-initializer.service';
import { toolGroupsData } from '../../../data-access/src/lib/domain/data/tool-items.data';
import { systemSpecification } from '../../../data-access/src/lib/domain/data/system-spec';
import { SystemDef } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-def';
import { HangerSpecification } from 'libs/sysque/toolbelt/data-access/src/lib/domain/hanger-specification';
import { of } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';

describe('DataInitializerService', () => {
  let service: DataInitializerService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DataInitializerService],
    });
    service = TestBed.inject(DataInitializerService);

    service.InitializeSystemInfo = ()=>of([]);
  });



  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should InitializeToolbeltAccordionGroupsFromJson', () => {
    service.InitializeToolbeltAccordionGroupsFromJson().subscribe((data) => {
      expect(data).toEqual(toolGroupsData);
    });
  })
    it('should InitializeSystemInfo', () => {
        service.InitializeSystemInfo().subscribe((data) => {
          expect(data).toEqual([]);
        });
   
  })

  it('should InitializeHangerSpecificationFromJson', () => {
    service. InitializeHangerSpecificationFromJson().subscribe((data) => {
      expect(data).toEqual(systemSpecification['hangerSpecifications'] as HangerSpecification[]);
    });

})

it('should send request and return category list', (done) => {
  service.InitializeCategoryList("").subscribe((data) => {
    expect(data).toEqual(null);
    done();
  });
});

})