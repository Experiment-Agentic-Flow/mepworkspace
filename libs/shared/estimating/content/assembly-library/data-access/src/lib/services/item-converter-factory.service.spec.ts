import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { ItemLibraryConverterService } from './item-library-converter.service';
import { TopazAssemblyItemConverterService } from './topaz-assembly-item-converter.service';
import { TopazLibraryConverterService } from './topaz-library-converter.service';
import { WorkbenchAssemblyItemConverterService } from './workbbench-assembly-item-converter.service';
import { ItemConverterFactoryService } from './item-converter-factory.service';

describe('ItemConverterFactoryService ', () => {
  let itemLibraryConverterService: ItemLibraryConverterService;
  let topazLibraryConverterService: TopazLibraryConverterService;
  let topazAssemblyItemConverterService: TopazAssemblyItemConverterService;
  let workbenchAssemblyItemConverterService: WorkbenchAssemblyItemConverterService;

  beforeEach(() => {
    itemLibraryConverterService = MockService(ItemLibraryConverterService);
    topazLibraryConverterService = MockService(TopazLibraryConverterService);
    topazAssemblyItemConverterService = MockService(TopazAssemblyItemConverterService);
    workbenchAssemblyItemConverterService = MockService(WorkbenchAssemblyItemConverterService);
    TestBed.configureTestingModule({
      providers: [
        ItemConverterFactoryService,
        { provide: ItemLibraryConverterService, useValue: itemLibraryConverterService },
        { provide: TopazLibraryConverterService, useValue: topazLibraryConverterService },
        { provide: TopazAssemblyItemConverterService, useValue: topazAssemblyItemConverterService },
        { provide: WorkbenchAssemblyItemConverterService, useValue: workbenchAssemblyItemConverterService },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ItemConverterFactoryService);
    expect(subject).toBeTruthy();
  });

  describe('convertItem', () => {
    it(`should use the itemLibraryConverterService if items catalog is ItemLibrary and return a converted item`, () => {
      const itemLibraryConverterService = TestBed.inject(ItemLibraryConverterService);
      const topazLibraryConverterService = TestBed.inject(TopazLibraryConverterService);
      const topazAssemblyItemConverterService = TestBed.inject(TopazAssemblyItemConverterService);
      const workbenchAssemblyItemConverterService = TestBed.inject(WorkbenchAssemblyItemConverterService);
      jest.spyOn(itemLibraryConverterService, 'convert').mockReturnValue(<any>{ id: '45678' });
      jest.spyOn(topazLibraryConverterService, 'convert').mockReturnValue(<any>{ id: '9101213' });
      jest.spyOn(topazAssemblyItemConverterService, 'convert').mockReturnValue(<any>{ id: '141516' });
      jest.spyOn(workbenchAssemblyItemConverterService, 'convert').mockReturnValue(<any>{ id: '171819' });

      const subject = TestBed.inject(ItemConverterFactoryService);

      const result = subject.convertItem('ItemLibrary', <any>{ id: '1234' });

      expect(itemLibraryConverterService.convert).toHaveBeenCalledWith({ id: '1234' });
      expect(topazLibraryConverterService.convert).not.toHaveBeenCalled();
      expect(topazAssemblyItemConverterService.convert).not.toHaveBeenCalled();
      expect(workbenchAssemblyItemConverterService.convert).not.toHaveBeenCalled();
      expect(result).toEqual({ id: '45678' });
    });

    it(`should use the topazAssemblyItemConverterService if items catalog is Assemblies and return a converted item`, () => {
      const itemLibraryConverterService = TestBed.inject(ItemLibraryConverterService);
      const topazLibraryConverterService = TestBed.inject(TopazLibraryConverterService);
      const topazAssemblyItemConverterService = TestBed.inject(TopazAssemblyItemConverterService);
      const workbenchAssemblyItemConverterService = TestBed.inject(WorkbenchAssemblyItemConverterService);
      jest.spyOn(itemLibraryConverterService, 'convert').mockReturnValue(<any>{ id: '45678' });
      jest.spyOn(topazLibraryConverterService, 'convert').mockReturnValue(<any>{ id: '9101213' });
      jest.spyOn(topazAssemblyItemConverterService, 'convert').mockReturnValue(<any>{ id: '141516' });
      jest.spyOn(workbenchAssemblyItemConverterService, 'convert').mockReturnValue(<any>{ id: '171819' });

      const subject = TestBed.inject(ItemConverterFactoryService);

      const result = subject.convertItem('Assemblies', <any>{ id: '1234' });

      expect(topazLibraryConverterService.convert).not.toHaveBeenCalled();
      expect(topazAssemblyItemConverterService.convert).toHaveBeenCalledWith({ id: '1234' });
      expect(workbenchAssemblyItemConverterService.convert).not.toHaveBeenCalled();
      expect(itemLibraryConverterService.convert).not.toHaveBeenCalled();
      expect(result).toEqual({ id: '141516' });
    });

    it(`should use the workbenchAssemblyItemConverterService if items catalog is AssemblyLibrary and return a converted item`, () => {
      const itemLibraryConverterService = TestBed.inject(ItemLibraryConverterService);
      const topazLibraryConverterService = TestBed.inject(TopazLibraryConverterService);
      const topazAssemblyItemConverterService = TestBed.inject(TopazAssemblyItemConverterService);
      const workbenchAssemblyItemConverterService = TestBed.inject(WorkbenchAssemblyItemConverterService);
      jest.spyOn(itemLibraryConverterService, 'convert').mockReturnValue(<any>{ id: '45678' });
      jest.spyOn(topazLibraryConverterService, 'convert').mockReturnValue(<any>{ id: '9101213' });
      jest.spyOn(topazAssemblyItemConverterService, 'convert').mockReturnValue(<any>{ id: '141516' });
      jest.spyOn(workbenchAssemblyItemConverterService, 'convert').mockReturnValue(<any>{ id: '171819' });

      const subject = TestBed.inject(ItemConverterFactoryService);

      const result = subject.convertItem('AssemblyLibrary', <any>{ id: '1234' });

      expect(topazLibraryConverterService.convert).not.toHaveBeenCalled();
      expect(workbenchAssemblyItemConverterService.convert).toHaveBeenCalledWith({ id: '1234' });
      expect(itemLibraryConverterService.convert).not.toHaveBeenCalled();
      expect(topazAssemblyItemConverterService.convert).not.toHaveBeenCalled();
      expect(result).toEqual({ id: '171819' });
    });

    it(`should use the topazLibraryConverterService if items catalog is anything else and return a converted item`, () => {
      const itemLibraryConverterService = TestBed.inject(ItemLibraryConverterService);
      const topazLibraryConverterService = TestBed.inject(TopazLibraryConverterService);
      const topazAssemblyItemConverterService = TestBed.inject(TopazAssemblyItemConverterService);
      const workbenchAssemblyItemConverterService = TestBed.inject(WorkbenchAssemblyItemConverterService);
      jest.spyOn(itemLibraryConverterService, 'convert').mockReturnValue(<any>{ id: '45678' });
      jest.spyOn(topazLibraryConverterService, 'convert').mockReturnValue(<any>{ id: '9101213' });
      jest.spyOn(topazAssemblyItemConverterService, 'convert').mockReturnValue(<any>{ id: '141516' });
      jest.spyOn(workbenchAssemblyItemConverterService, 'convert').mockReturnValue(<any>{ id: '171819' });

      const subject = TestBed.inject(ItemConverterFactoryService);

      const result = subject.convertItem('other', <any>{ id: '1234' });

      expect(topazLibraryConverterService.convert).toHaveBeenCalledWith({ id: '1234' });
      expect(workbenchAssemblyItemConverterService.convert).not.toHaveBeenCalled();
      expect(itemLibraryConverterService.convert).not.toHaveBeenCalled();
      expect(topazAssemblyItemConverterService.convert).not.toHaveBeenCalled();
      expect(result).toEqual({ id: '9101213' });
    });
  });
});
