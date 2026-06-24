import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, EMPTY, throwError } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EditAssembliesHeaderComponent } from './edit-assemblies-header.component';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AssembliesFacade, Assembly, LibraryData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { MockComponent } from 'ng-mocks';
import { TextInputComponent, CustomCheckBoxComponent, TextInputLogic, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { AssemblyMember, AssemblyMemberType, AssemblyDto, CostLibraryAssemblyService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';


describe('EditAssembliesHeaderComponent', () => {
  let component: EditAssembliesHeaderComponent;
  let fixture: ComponentFixture<EditAssembliesHeaderComponent>;

  const assembliesFacadeStub = <any>{
    addAssembly: (value: any) => {},
    get createdAssembly$() {
      return of(undefined);
    },
    get assembliesByLibraryId$() {
      return of(null);
    },
    updateAssembly(id: string) {
      return of([]);
    },
    clearAssembly() {
      return EMPTY;
    },
    loadAssembliesByLibraryId() {},
    get uploadedImage$() {
      return of("")
    },
    get uploadedImageError$() {
      return of("")
    },
    get deletedImage$() {
      return of(true);
    },
    get error$() {
      return of("");
    },
    get downloadedImage$() {
      return of([]);
    },
    get downloadedImageError$() {
      return of("");
    },
    get createAssemblyError$() {
      return of("error");
    },
    get deletedImageError$() {
      return of("error");
    },
    get loadAssembliesError$() {
      return of("error");
    },
    downloadImage() {},
    uploadImage() {},
    deleteImage() {},
    clearAssemblyError() {}
  };

  const costLibraryAssemblyServiceStub = <any>{
    deleteImage(formData) {
      return of();
    }
  };

  const routerStub = <any>{
    navigate() {},
    get queryParams() {
      return of({ isNotFound: false })
    },
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        EditAssembliesHeaderComponent,
        MockComponent(TextInputComponent),
        MockComponent(CustomCheckBoxComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, RouterTestingModule
      ],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: CostLibraryAssemblyService, useFactory: () => costLibraryAssemblyServiceStub },
        { provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.restoreAllMocks();
    fixture = TestBed.createComponent(EditAssembliesHeaderComponent);
    component = fixture.componentInstance;
    component.assemblyNameLogic = new TextInputLogic();
    component.assemblyCodeLogic = new TextInputLogic();
    component.assemblyNameLogic.value = 'Name';
    const library = new LibraryData();
    library.id = '11';
    library.items = [];
    library.wbsHierarchies = [];
    library.units = [];
    component.library = library;
    fixture.detectChanges();
  });
  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setFile', () => {
    it('should emit itemsLoaded and set file when valid file selected, and show snackbar when filename is too long', () => {
      component.setFile({ target: {} });

      component.file = 'file';
      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      const emitSpy = jest.spyOn(component.itemsLoaded, 'emit');
      component.setFile({ target: { files: file } });
      expect(component.file).toBeDefined();
      expect(emitSpy).toHaveBeenCalled();

      component.myFileInput = { nativeElement: document.createElement('div') } as ElementRef;
      const file1: FileList = { [0]: new File(new Array('hi'), 'NewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFile.png'), length: 1, item: null };
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');

      component.setFile({ target: { files: file1 } });
      expect(component.file).toBe(null);
      expect(snackbarSpy).toHaveBeenCalled();
    });
  });

  describe('setImageFile', () => {
    it('should set file to null when no files, set file when valid image provided, and not filter non-image files', () => {
      component.setImageFile({ target: {} });
      expect(component.file).toBeNull();

      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      component.setImageFile({ target: { files: file } });
      expect(component.file).toBe(file[0]);

      const file1: FileList = { [0]: new File(new Array('hi'), 'NewFile.doc'), length: 1, item: null };
      component.setImageFile({ target: { files: file1 } });
      expect(component.file).toEqual(file1[0]);
    });
  });

  describe('initialization', () => {
    it('should update assembly id when createdAssembly$ emits', () => {
      const assembly = new AssemblyDto();
      assembly.id = '12';

      jest.spyOn(assembliesFacadeStub, 'createdAssembly$', 'get').mockReturnValue(of(assembly) as any);
      component.ngOnInit();
      expect(component.assembly.id).toBe('12');
    });

    it('should load assemblies into component when assembliesByLibraryId$ emits', () => {
      const assembly = new AssemblyDto();
      assembly.id = '12';
      assembly.description = 'test'
      assembly.libraryId = '1';
      const assemblies = [assembly];
      const assemblyKeys: {code: string, description: string}[] = [{code: assembly.code, description: assembly.description}];
      
      const spy = jest.spyOn(assembliesFacadeStub, 'assembliesByLibraryId$', 'get').mockReturnValue(of(assemblies) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
      expect(component.assemblyKeys).toEqual(expect.arrayContaining(assemblyKeys));
    });

    it('should navigate away when error$ emits and assembly is not new', () => {
      component.assembly = new Assembly();
      component.assembly.id = '12';
      component.assembly.description = 'test'
      component.assembly.libraryId = '1';

      const router = TestBed.inject(Router);
      const route = jest.spyOn(router, 'navigate');
      jest.spyOn(assembliesFacadeStub, 'error$', 'get').mockReturnValue(of('error') as any);
      component.ngOnInit();
      expect(route).toHaveBeenCalledWith(expect.anything(), { queryParams: { isNotFound: true } });
    })

    it('should navigate away when loadAssembliesError$ emits an error', () => {
      component.assembly = new Assembly();
      component.assembly.id = '12';
      component.assembly.description = 'test'
      component.assembly.libraryId = '1';

      const router = TestBed.inject(Router);
      const route = jest.spyOn(router, 'navigate');
      jest.spyOn(assembliesFacadeStub, 'loadAssembliesError$', 'get').mockReturnValue(of('error') as any);
      component.ngOnInit();
      expect(route).toHaveBeenCalledWith(expect.anything(), { queryParams: { isNotFound: true } });
    })

    it('should handle uploadedImage, deletedImage, and downloadedImage streams when imageId is absent', () => {
      jest.spyOn(assembliesFacadeStub, 'uploadedImage$', 'get').mockReturnValue(of(undefined) as any);
      component.ngOnInit();
      expect(component.assembly.imageId).toBeNull();

      jest.spyOn(assembliesFacadeStub, 'deletedImage$', 'get').mockReturnValue(of(undefined) as any);
      component.ngOnInit();

      component.assembly.imageId = "1234";
      jest.spyOn(assembliesFacadeStub, 'downloadedImage$', 'get').mockReturnValue(of(undefined) as any);
      component.ngOnInit();
      expect(component.assembly.imageId).toBeDefined();
    });

    //TODO: fix it
    xit('should validate error', () => {
      jest.spyOn(TestBed.inject(AssembliesFacade), 'createAssemblyError$', 'get').mockReturnValue(throwError('error') as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      jest.spyOn(TestBed.inject(AssembliesFacade), 'uploadedImageError$', 'get').mockReturnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      jest.spyOn(TestBed.inject(AssembliesFacade), 'deletedImageError$', 'get').mockReturnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      jest.spyOn(TestBed.inject(AssembliesFacade), 'downloadedImageError$', 'get').mockReturnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('assemblyNameEditingComplete', () => {
    it('should create new assembly and set wbsItemsByCode when assembly has no id', () => {
      component.assembly = new Assembly();
      component.assembly.id = undefined;
      component.assembly.description = "desc";
      component.assemblyNameLogic.value = 'Description';
      component.library = new LibraryData();
      component.library.id = '123';
      component.assembly.wbsItemsByCode = undefined;
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly');
      component.assemblyNameEditingComplete();
      expect(component.assembly.description).toEqual(component.assemblyNameLogic.value);
      expect(component.assembly.wbsItemsByCode).toBeDefined();
      expect(addSpy).toHaveBeenCalled();

      component.assembly.description = "Description";
      component.assemblyNameLogic.value = 'Description';
      component.assemblyNameEditingComplete();
      expect(component.assembly.description).toBeDefined();
    });
  });

  describe('createOrUpdateAssembly', () => {
    it('should call updateAssembly on facade when assembly has existing id and file is selected', () => {
      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.note = 'note'
      component.assemblyNameLogic.value = 'Name';
      component.assemblyCodeLogic.value = 'Code';
      component.memo = 'memo';
      component.library = new LibraryData();
      component.library.id = '123';

      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      component.setImageFile({ target: { files: file } });
      expect(component.file).toBe(file[0]);
      expect(component.toolTipAssemblyCode).toBe("Code");
      expect(component.toolTipNote).toBe("memo");
      const spy = jest.spyOn(assembliesFacadeStub, 'updateAssembly');

      component.createOrUpdateAssembly();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('updateAssembly', () => {
    it('should clear assembly code and note when values are changed to empty strings', () => {
      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.note = 'memo'
      component.assembly.description = 'Name';
      component.assembly.code = 'Code';
      component.assemblyNameLogic.value = 'Name';
      component.assemblyCodeLogic.value = '';
      component.memo = '';
      component.library = new LibraryData();
      component.library.id = '123';
      component.file = undefined;

      const updateSpy = jest.spyOn(assembliesFacadeStub, 'updateAssembly');
      component.createOrUpdateAssembly();
      expect(component.assembly.code).toBe('');
      expect(component.assembly.note).toBe('');
      expect(updateSpy).toHaveBeenCalledWith('456', expect.any(Object));

      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.note = ''
      component.assembly.description = 'Name';
      component.assembly.code = 'Code';
      component.assemblyNameLogic.value = 'Name';
      component.assemblyCodeLogic.value = 'Code';
      component.memo = '';
      component.library = new LibraryData();
      component.library.id = '123';
      component.file = undefined;

      component.createOrUpdateAssembly();
      expect(component.assembly.code).toBe('Code');

      component.assembly = new Assembly();
      component.assembly.id = undefined;
      component.fileRemoved = true;
      component.updateAssembly();
      expect(component.assembly.isNewAssembly).toBeTruthy();
    });
  });

  describe('assemblyCodeEditingComplete', () => {
    it('should update assembly code on facade when code value has changed', () => {
      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.description = 'Name';
      component.assembly.code = 'AssemblyCode';
      component.assemblyCodeLogic.value = 'AssemblyCode';

      const updateSpy = jest.spyOn(assembliesFacadeStub, 'updateAssembly');
      component.assemblyCodeEditingComplete(); // no-op: code value matches assembly.code
      expect(updateSpy).not.toHaveBeenCalled();

      component.assemblyCodeLogic.value = 'Code';
      component.assemblyCodeEditingComplete();
      expect(updateSpy).toHaveBeenCalledWith('456', expect.any(Object));
      expect(component.assembly.code).toBe('Code');
    })
  });

  describe('checkBoxClicked', () => {
    it('should remove key when it exists and add key when it does not exist', () => {
      component.checkedAssemblyItemsKeys = ['1', '2', '3']
      component.checkBoxClicked('1');
      expect(component.checkedAssemblyItemsKeys.length).toBe(2);
      expect(component.checkedAssemblyItemsKeys).not.toContain('1');

      component.checkBoxClicked('0');
      expect(component.checkedAssemblyItemsKeys.length).toBe(3);
      expect(component.checkedAssemblyItemsKeys).toContain('0');

      component.checkedAssemblyItemsKeys = undefined;
      component.checkBoxClicked('0');
      expect(component.checkedAssemblyItemsKeys).toBe(undefined);
    })
  });

  describe('validateAssemblyNameBlur', () => {
    it('should set error, disable checkbox, and return false when assembly name is invalid or duplicate', () => {
      component.validateAssemblyNameBlur();

      component.assemblyNameLogic.value = undefined;
      component.validateAssemblyNameBlur();
      expect(component.assemblyNameLogic.hasError).toBeTruthy();
      expect(component.isDisabledCheckbox).toBeTruthy();
      expect(component.assemblyNameLogic.validateBlur()).toBeFalsy();
      expect(component.toolTipAssemblyCode).toBe('');

      component.assemblyNameLogic.value = 'Test';
      component.validateAssemblyNameBlur();
      expect(component.assemblyNameLogic.hasError).toBeFalsy();
      expect(component.assemblyNameLogic.validateBlur()).toBeTruthy();

      component.assemblyNameLogic.value = 'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      component.validateAssemblyNameBlur();
      expect(component.assemblyNameLogic.hasError).toBeTruthy();

      const assembly = new AssemblyDto();
      assembly.description = 'Duplicate 1';
      assembly.code = '1';
      component.assemblyKeys = [{ code: assembly.code, description: assembly.description}];

      const assembly2 = new Assembly();
      assembly2.code = '1';
      component.assembly = assembly2;

      component.assemblyNameLogic.value = 'Duplicate 1';
      component.validateAssemblyNameBlur();
      expect(component.assemblyNameLogic.hasError).toBeTruthy();

      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.note = 'memo'
      component.assembly.description = 'Duplicate 12';
      component.assembly.code = 'Code';

      component.assemblyNameLogic.value = 'Duplicate 12';
      component.validateAssemblyNameBlur();
      expect(component.assemblyNameLogic.errorCode).toBe('');

      component.assemblyNameLogic.value = '';
      component.validateAssemblyNameBlur();
      expect(component.assemblyNameLogic.hasError).toBeTruthy();
    });
  });

  describe('validateAssemblyNameKey', () => {
    it('should clear error when valid assembly name key is pressed', () => {
      component.assemblyNameLogic.value = 'Test';
      component.validateAssemblyNameKey();
      expect(component.assemblyNameLogic.hasError).toBeFalsy();
    });
  });

  describe('validateAssemblyCodeKey', () => {
    it('should set error when code exceeds max length and clear error when valid', () => {
      component.assemblyCodeLogic.value = '';
      component.validateAssemblyCodeKey();
      expect(component.assemblyCodeLogic.errorCode).toBe('');

      component.assemblyCodeLogic.value = 'Test';
      component.validateAssemblyCodeKey();
      expect(component.assemblyCodeLogic.hasError).toBeFalsy();

      component.assemblyCodeLogic.value = 'very Large value to test Code validation';
      component.validateAssemblyCodeKey();
      expect(component.assemblyCodeLogic.hasError).toBeTruthy();
    });
  });

  describe('validateAssemblyCodeBlur', () => {
    it('should set error when code exceeds max length and return true when code is valid', () => {
      component.assemblyCodeLogic.value = '';
      component.validateAssemblyCodeBlur();
      expect(component.assemblyCodeLogic.errorCode).toBe('');

      component.assemblyCodeLogic.value = 'Test';
      component.validateAssemblyCodeBlur();
      expect(component.assemblyCodeLogic.hasError).toBeFalsy();
      expect(component.assemblyCodeLogic.validateBlur()).toBeTruthy();

      component.assemblyCodeLogic.value = 'very Large value to test Code validation';
      component.validateAssemblyCodeBlur();
      expect(component.assemblyCodeLogic.hasError).toBeTruthy();
      expect(component.assemblyCodeLogic.validateBlur()).toBeFalsy();
    });
  });

  describe('setAssembly', () => {
    it('setAssembly data', ()=> { // COVERAGE_ONLY
      const assembly = new Assembly();
      assembly.id = '1';
      assembly.code = '1';
      const assemblyMember = new AssemblyMember();
      const assemblyMembers = [];
      assemblyMember.description = 'test';
      assemblyMember.formulaDefinition = 'sqft * 2';
      assemblyMember.memberType = AssemblyMemberType.Item;
      //assemblyMember.memberTypeName = 'item';
      assemblyMembers.push(assemblyMember);
      assembly.members = assemblyMembers;

      component.setAssembly = assembly;
      expect(component.assembly).toBeDefined();
    });
  });

  describe('emitAssemblyToggle on ngOnInit', () => {
    it('should emit assemblyToggle during ngOnInit', () => {
      const spy = jest.spyOn(component.assemblyToggle, 'emit');
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('updateAssembly clone emit', () => {
    it('should emit assemblyChanged with a clone when assembly description changes', () => {
      component.assembly = new Assembly();
      component.assembly.id = '789';
      component.assembly.description = 'Original Name';
      component.assemblyNameLogic.value = 'Updated Name';
      component.assemblyCodeLogic.value = '';
      component.memo = '';
      component.file = undefined;

      const emitSpy = jest.spyOn(component.assemblyChanged, 'emit');

      component.updateAssembly();

      expect(emitSpy).toHaveBeenCalled();
      const emitted = emitSpy.mock.calls[0][0] as Assembly;
      expect(emitted).not.toBe(component.assembly);
      expect(emitted.description).toBe('Updated Name');
    });
  });

  describe('createdAssembly$ assemblyChanged emit', () => {
    it('should emit assemblyChanged with the loaded assembly when createdAssembly$ emits', () => {
      const dto = new AssemblyDto();
      dto.id = '42';
      dto.libraryId = '11';
      jest.spyOn(assembliesFacadeStub, 'createdAssembly$', 'get').mockReturnValue(of(dto) as any);
      const emitSpy = jest.spyOn(component.assemblyChanged, 'emit');

      component.ngOnInit();

      expect(emitSpy).toHaveBeenCalled();
      const emitted = emitSpy.mock.calls[0][0] as Assembly;
      expect(emitted.id).toBe('42');
    });
  });

  describe('general', () => {
    beforeEach(() => {
      document.body.innerHTML = '<input id="file" />';
    });

    afterEach(() => {
      document.body.innerHTML = '';
    });

    it('should handle file browse, image div click, and file removal correctly', () => {
      const event = { stopImmediatePropagation: () => {} } as MouseEvent;
      const spy = jest.spyOn(event, 'stopImmediatePropagation');
      component.fileBrowse(event);
      expect(spy).toHaveBeenCalled();
      component.onAddImageDivClick(event);

      component.file = {};
      component.fileBrowse(event); // else path: file exists, stopImmediatePropagation not called again
      component.onAddImageDivClick(event);

      const service = TestBed.inject(CostLibraryAssemblyService);
      let deleteSpy = jest.spyOn(service, 'deleteImage').mockReturnValue(of(true) as any);
      component.fileRemove(event);
      expect(component.file).toBeNull();

      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');
      jest.spyOn(component.itemsLoaded, 'emit');
      deleteSpy.mockReturnValue(throwError('error'));
      component.imgSrc = 'some-image'; // reset so fileRemove condition is entered
      component.fileRemove(event); // error path: snackbar shown
      expect(component.fileRemoved).toBeTruthy();
      expect(snackbarSpy).toHaveBeenCalled();
    });

    it('onAddImageDivClick should open the file browser when there is no file or image yet', () => {
      component.file = undefined;
      component.imgSrc = undefined;
      const spy = jest.spyOn(component, 'fileBrowse').mockImplementation(() => undefined);

      component.onAddImageDivClick({} as MouseEvent);

      expect(spy).toHaveBeenCalled();
    });

    it('getSourceFromReader should return the reader string result, or empty string otherwise', () => {
      (component as any)._reader = { result: 'data:image/png;base64,abc' };
      expect((component as any).getSourceFromReader()).toBe('data:image/png;base64,abc');

      (component as any)._reader = { result: new ArrayBuffer(8) };
      expect((component as any).getSourceFromReader()).toBe('');
    });
  });

});
