import { TestBed } from '@angular/core/testing';
import { CatalogService } from './catalog.service';
import { of } from 'rxjs';

describe('CatalogService', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CatalogService
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(CatalogService);
    expect(subject).toBeTruthy();
  });

  it('should emit the added catalog', () => {
    const service: CatalogService = TestBed.get(CatalogService);
    const emits = [];
    const contentSearchCatalog: any = { name: 'TEST'};

    service.contentCatalogs$.subscribe((value) => {
      emits.push(value);
    });

    service.addContentCatalog(contentSearchCatalog);
    expect(emits[0][0].name).toEqual('TEST');
  });

  it('should emit the selected catalog', () => {
    const service: CatalogService = TestBed.get(CatalogService);
    const emits = [];
    const contentSearchCatalog: any = { id: '1', name: 'Catalog'};

    service.addContentCatalog(contentSearchCatalog);
    service.selectedCatalog$.subscribe((value) => {
      emits.push(value);
    });

    service.selectContentCatalog('1');
    expect(emits[0].name).toEqual('Catalog');
  });
});
