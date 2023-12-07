import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DataInitializerService } from './data-initializer.service';
import { toolGroupsData } from '../../../../data-access/src/lib/domain/data/tool-items.data';
import { systemSpecification } from '../../../../data-access/src/lib/domain/data/system-spec';
import { HangerSpecification } from '../../../../data-access/src/lib/domain/hanger-specification';
import { of } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

describe('DataInitializerService', () => {
  let service: DataInitializerService;
  let dotNetRequestMessageService: DotNetRequestMessageService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DataInitializerService],
    });
    service = TestBed.inject(DataInitializerService);
    dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
    service.InitializeSystemInfo = () => of([]);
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

  it('should UpdateSystemInfo', () => {
    service.UpdateSystemInfo().subscribe((data) => {
      expect(data).toEqual([]);
    });
  })

  it('should InitializeHangerSpecificationFromJson', () => {
    service.InitializeHangerSpecificationFromJson().subscribe((data) => {
      expect(data).toEqual(systemSpecification['hangerSpecifications'] as HangerSpecification[]);
    });

  })

  it('should send request and return category list', (done) => {
    service.InitializeCategoryList("").subscribe((data) => {
      expect(data).toEqual(null);
      done();
    });
  });

  it('should send request and return fittings list', (done) => {
    service.InitializeFittingsList("", "").subscribe((data) => {
      expect(data).toEqual(null);
      done();
    });
  });

  it('should send request and return root path', (done) => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.InitializeRootPath();
    expect(spy).toHaveBeenCalledWith('GetRootPath');
    done();
  });
})