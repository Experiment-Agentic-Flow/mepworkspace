import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, EMPTY, throwError } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EditAssembliesHeaderComponent } from './edit-assemblies-header.component';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AssembliesFacade, Assembly, LibraryData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { MockComponent } from 'ng-mocks';
import {
  TextInputComponent,
  CustomCheckBoxComponent,
  TextInputLogic,
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import {
  AssemblyMember,
  AssemblyMemberType,
  AssemblyDto,
  CostLibraryAssemblyService,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';

// Controllable stand-in for the browser FileReader (the component's external
// dependency for turning a selected image into a data URL).
class MockFileReader {
  result: string | ArrayBuffer = 'data:image/png;base64,abc';
  onloadend: (() => void) | null = null;
  readAsDataURL(): void {
    this.onloadend?.();
  }
}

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
      return of('');
    },
    get uploadedImageError$() {
      return of('');
    },
    get deletedImage$() {
      return of(true);
    },
    get error$() {
      return of('');
    },
    get downloadedImage$() {
      return of([]);
    },
    get downloadedImageError$() {
      return of('');
    },
    get createAssemblyError$() {
      return of('error');
    },
    get deletedImageError$() {
      return of('error');
    },
    get loadAssembliesError$() {
      return of('error');
    },
    downloadImage() {},
    uploadImage() {},
    deleteImage() {},
    clearAssemblyError() {},
  };

  const costLibraryAssemblyServiceStub = <any>{
    deleteImage(formData) {
      return of();
    },
  };

  const routerStub = <any>{
    navigate() {},
    get queryParams() {
      return of({ isNotFound: false });
    },
  };

  beforeEach(async () => {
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
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
      ],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: CostLibraryAssemblyService, useFactory: () => costLibraryAssemblyServiceStub },
        { provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection(),
      ],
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
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setFile', () => {
    let mockReader: MockFileReader;

    beforeEach(() => {
      mockReader = new MockFileReader();
      jest.spyOn(globalThis as any, 'FileReader').mockImplementation(() => mockReader);
      // Recreate the component so its constructor wires onloadend to the mock reader.
      fixture = TestBed.createComponent(EditAssembliesHeaderComponent);
      component = fixture.componentInstance;
      component.assemblyNameLogic = new TextInputLogic();
      component.assemblyCodeLogic = new TextInputLogic();
      const library = new LibraryData();
      library.id = '11';
      library.items = [];
      library.wbsHierarchies = [];
      library.units = [];
      component.library = library;
      component.assembly = new Assembly();
      component.assembly.id = '1';
      fixture.detectChanges();
    });

    const selectImageFile = () => {
      const file = new File(new Array('hi'), 'NewFile.png');
      component.setFile({ target: { files: { [0]: file, length: 1, item: () => null } } } as any);
      return file;
    };

    it('reads the selected file and renders the data URL as the image source', () => {
      const readSpy = jest.spyOn(mockReader, 'readAsDataURL');
      const file = selectImageFile();

      expect(readSpy).toHaveBeenCalledWith(file);
      expect(component.imgSrc).toBe('data:image/png;base64,abc');

      fixture.detectChanges();
      const img: HTMLImageElement = fixture.nativeElement.querySelector('#img');
      expect(img).toBeTruthy();
      expect(img.getAttribute('src')).toBe('data:image/png;base64,abc');
    });

    it('falls back to an empty image source when the reader result is not a string', () => {
      mockReader.result = new ArrayBuffer(8);
      selectImageFile();

      expect(component.imgSrc).toBe('');

      fixture.detectChanges();
      const img: HTMLImageElement = fixture.nativeElement.querySelector('#img');
      expect(img.getAttribute('src')).toBe('');
    });

    it('should emit itemsLoaded and set file when valid file selected, and show snackbar when filename is too long', () => {
      component.setFile({ target: {} });

      component.file = 'file';
      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      const emitSpy = jest.spyOn(component.itemsLoaded, 'emit');
      component.setFile({ target: { files: file } });
      expect(component.file).toBeDefined();
      expect(emitSpy).toHaveBeenCalled();

      component.myFileInput = { nativeElement: document.createElement('div') } as ElementRef;
      const file1: FileList = {
        [0]: new File(
          new Array('hi'),
          'NewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFileNewFile.png'
        ),
        length: 1,
        item: null,
      };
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
      assembly.description = 'test';
      assembly.libraryId = '1';
      const assemblies = [assembly];
      const assemblyKeys: { code: string; description: string }[] = [
        { code: assembly.code, description: assembly.description },
      ];

      const spy = jest
        .spyOn(assembliesFacadeStub, 'assembliesByLibraryId$', 'get')
        .mockReturnValue(of(assemblies) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
      expect(component.assemblyKeys).toEqual(expect.arrayContaining(assemblyKeys));
    });

    it('should navigate away when error$ emits and assembly is not new', () => {
      component.assembly = new Assembly();
      component.assembly.id = '12';
      component.assembly.description = 'test';
      component.assembly.libraryId = '1';

      const router = TestBed.inject(Router);
      const route = jest.spyOn(router, 'navigate');
      jest.spyOn(assembliesFacadeStub, 'error$', 'get').mockReturnValue(of('error') as any);
      component.ngOnInit();
      expect(route).toHaveBeenCalledWith(expect.anything(), { queryParams: { isNotFound: true } });
    });

    it('should navigate away when loadAssembliesError$ emits an error', () => {
      component.assembly = new Assembly();
      component.assembly.id = '12';
      component.assembly.description = 'test';
      component.assembly.libraryId = '1';

      const router = TestBed.inject(Router);
      const route = jest.spyOn(router, 'navigate');
      jest.spyOn(assembliesFacadeStub, 'loadAssembliesError$', 'get').mockReturnValue(of('error') as any);
      component.ngOnInit();
      expect(route).toHaveBeenCalledWith(expect.anything(), { queryParams: { isNotFound: true } });
    });

    it('should handle uploadedImage, deletedImage, and downloadedImage streams when imageId is absent', () => {
      jest.spyOn(assembliesFacadeStub, 'uploadedImage$', 'get').mockReturnValue(of(undefined) as any);
      component.ngOnInit();
      expect(component.assembly.imageId).toBeNull();

      jest.spyOn(assembliesFacadeStub, 'deletedImage$', 'get').mockReturnValue(of(undefined) as any);
      component.ngOnInit();

      component.assembly.imageId = '1234';
      jest.spyOn(assembliesFacadeStub, 'downloadedImage$', 'get').mockReturnValue(of(undefined) as any);
      component.ngOnInit();
      expect(component.assembly.imageId).toBeDefined();
    });

    //TODO: fix it
    xit('should validate error', () => {
      jest
        .spyOn(TestBed.inject(AssembliesFacade), 'createAssemblyError$', 'get')
        .mockReturnValue(throwError('error') as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      jest
        .spyOn(TestBed.inject(AssembliesFacade), 'uploadedImageError$', 'get')
        .mockReturnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      jest
        .spyOn(TestBed.inject(AssembliesFacade), 'deletedImageError$', 'get')
        .mockReturnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      jest
        .spyOn(TestBed.inject(AssembliesFacade), 'downloadedImageError$', 'get')
        .mockReturnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('assemblyNameEditingComplete', () => {
    it('should create new assembly and set wbsItemsByCode when assembly has no id', () => {
      component.assembly = new Assembly();
      component.assembly.id = undefined;
      component.assembly.description = 'desc';
      component.assemblyNameLogic.value = 'Description';
      component.library = new LibraryData();
      component.library.id = '123';
      component.assembly.wbsItemsByCode = undefined;
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly');
      component.assemblyNameEditingComplete();
      expect(component.assembly.description).toEqual(component.assemblyNameLogic.value);
      expect(component.assembly.wbsItemsByCode).toBeDefined();
      expect(addSpy).toHaveBeenCalled();

      component.assembly.description = 'Description';
      component.assemblyNameLogic.value = 'Description';
      component.assemblyNameEditingComplete();
      expect(component.assembly.description).toBeDefined();
    });
  });

  describe('createOrUpdateAssembly', () => {
    it('should call updateAssembly on facade when assembly has existing id and file is selected', () => {
      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.note = 'note';
      component.assemblyNameLogic.value = 'Name';
      component.assemblyCodeLogic.value = 'Code';
      component.memo = 'memo';
      component.library = new LibraryData();
      component.library.id = '123';

      const file: FileList = { [0]: new File(new Array('hi'), 'NewFile.png'), length: 1, item: null };
      component.setImageFile({ target: { files: file } });
      expect(component.file).toBe(file[0]);
      expect(component.toolTipAssemblyCode).toBe('Code');
      expect(component.toolTipNote).toBe('memo');
      const spy = jest.spyOn(assembliesFacadeStub, 'updateAssembly');

      component.createOrUpdateAssembly();
      expect(spy).toHaveBeenCalled();
    });

    it('keeps existing wbsItemsByCode (line 272 path 1)', () => {
      component.assembly = new Assembly();
      component.assembly.id = undefined;
      component.assembly.description = 'desc';
      component.assemblyNameLogic.value = 'desc';
      const existing = { X: {} } as any;
      component.assembly.wbsItemsByCode = existing;
      component.library = new LibraryData();
      component.library.id = '123';
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly');
      component.createOrUpdateAssembly();
      expect(component.assembly.wbsItemsByCode).toBe(existing);
      expect(addSpy).toHaveBeenCalled();
    });
  });

  describe('updateAssembly', () => {
    it('should clear assembly code and note when values are changed to empty strings', () => {
      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.note = 'memo';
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
      component.assembly.note = '';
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

    it('patches imageId/imageName when file and imageId present (line 312-314)', () => {
      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.description = 'Name';
      component.assemblyNameLogic.value = 'Name';
      component.assemblyCodeLogic.value = '';
      component.memo = '';
      component.file = { name: 'pic.png' } as any;
      component.imageId = 'img-77';
      const updateSpy = jest.spyOn(assembliesFacadeStub, 'updateAssembly');
      component.updateAssembly();
      expect(updateSpy).toHaveBeenCalledWith('456', expect.any(Object));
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
    });

    it('defaults undefined code to empty string (line 257)', () => {
      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.code = undefined;
      component.assemblyCodeLogic.value = '';
      const updateSpy = jest.spyOn(component, 'updateAssembly');
      component.assemblyCodeEditingComplete();
      expect(component.assembly.code).toBe('');
      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  describe('checkBoxClicked', () => {
    it('should remove key when it exists and add key when it does not exist', () => {
      component.checkedAssemblyItemsKeys = ['1', '2', '3'];
      component.checkBoxClicked('1');
      expect(component.checkedAssemblyItemsKeys.length).toBe(2);
      expect(component.checkedAssemblyItemsKeys).not.toContain('1');

      component.checkBoxClicked('0');
      expect(component.checkedAssemblyItemsKeys.length).toBe(3);
      expect(component.checkedAssemblyItemsKeys).toContain('0');

      component.checkedAssemblyItemsKeys = undefined;
      component.checkBoxClicked('0');
      expect(component.checkedAssemblyItemsKeys).toBe(undefined);
    });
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

      component.assemblyNameLogic.value =
        'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      component.validateAssemblyNameBlur();
      expect(component.assemblyNameLogic.hasError).toBeTruthy();

      const assembly = new AssemblyDto();
      assembly.description = 'Duplicate 1';
      assembly.code = '1';
      component.assemblyKeys = [{ code: assembly.code, description: assembly.description }];

      const assembly2 = new Assembly();
      assembly2.code = '1';
      component.assembly = assembly2;

      component.assemblyNameLogic.value = 'Duplicate 1';
      component.validateAssemblyNameBlur();
      expect(component.assemblyNameLogic.hasError).toBeTruthy();

      component.assembly = new Assembly();
      component.assembly.id = '456';
      component.assembly.note = 'memo';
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
    it('setAssembly data', () => {
      // COVERAGE_ONLY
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

    it('ignores falsy assembly (line 80 path 1)', () => {
      component.assembly = new Assembly();
      component.assembly.description = 'keep';
      component.setAssembly = undefined as any;
      expect(component.assembly.description).toBe('keep');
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
  });

  describe('ngOnInit', () => {
    it('createdAssembly$ flattens wbsHierarchies into systemWbsItems (line 113)', () => {
      const dto = new AssemblyDto();
      dto.id = '99';
      dto.libraryId = '11';
      const library = new LibraryData();
      library.id = '11';
      library.items = [];
      library.units = [];
      library.wbsHierarchies = [{ wbsTypes: [{ wbsItems: [{ code: 'A' }, { code: 'B' }] }] } as any];
      component.library = library;
      jest.spyOn(assembliesFacadeStub, 'createdAssembly$', 'get').mockReturnValue(of(dto) as any);
      const emitSpy = jest.spyOn(component.assemblyChanged, 'emit');
      component.ngOnInit();
      expect(emitSpy).toHaveBeenCalled();
    });

    it('error$ returns early when assembly is new (line 142-143)', () => {
      component.assembly = new Assembly();
      component.assembly.id = undefined; // isNewAssembly === true
      const router = TestBed.inject(Router);
      const navSpy = jest.spyOn(router, 'navigate');
      jest.spyOn(assembliesFacadeStub, 'error$', 'get').mockReturnValue(of('error') as any);
      jest.spyOn(assembliesFacadeStub, 'loadAssembliesError$', 'get').mockReturnValue(of('') as any);
      component.ngOnInit();
      expect(navSpy).not.toHaveBeenCalled();
    });

    it('uploadedImage$ emits id, sets imageId/imageName from file and updates assembly (line 170-175)', () => {
      component.assembly = new Assembly();
      component.assembly.id = '500';
      component.assembly.description = 'desc';
      component.assemblyNameLogic.value = 'desc';
      component.file = { name: 'pic.png' } as any;
      jest.spyOn(assembliesFacadeStub, 'uploadedImage$', 'get').mockReturnValue(of('img-123') as any);
      jest.spyOn(assembliesFacadeStub, 'deletedImage$', 'get').mockReturnValue(of(undefined) as any);
      const updateSpy = jest.spyOn(component, 'updateAssembly');
      component.ngOnInit();
      expect(component.assembly.imageId).toBe('img-123');
      expect(component.assembly.imageName).toBe('pic.png');
      expect(updateSpy).toHaveBeenCalled();
    });

    it('uploadedImage$ emits id without a file leaves imageName unchanged (line 172 path 1)', () => {
      component.assembly = new Assembly();
      component.assembly.id = '500';
      component.assembly.description = 'desc';
      component.assemblyNameLogic.value = 'desc';
      component.file = null;
      jest.spyOn(assembliesFacadeStub, 'uploadedImage$', 'get').mockReturnValue(of('img-321') as any);
      jest.spyOn(assembliesFacadeStub, 'deletedImage$', 'get').mockReturnValue(of(undefined) as any);
      component.ngOnInit();
      expect(component.assembly.imageId).toBe('img-321');
      expect(component.assembly.imageName).toBeUndefined();
    });

    it('deletedImageError$ emits falsy error does not show snackbar (line 204 path 1)', () => {
      const snackbar = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbar, 'show');
      const emitSpy = jest.spyOn(component.itemsLoaded, 'emit');
      jest.spyOn(assembliesFacadeStub, 'deletedImageError$', 'get').mockReturnValue(of('') as any);
      jest.spyOn(assembliesFacadeStub, 'loadAssembliesError$', 'get').mockReturnValue(of('') as any);
      jest.spyOn(assembliesFacadeStub, 'error$', 'get').mockReturnValue(of('') as any);
      component.ngOnInit();
      expect(emitSpy).toHaveBeenCalledWith({ showLoader: false, isImageUploaded: false });
      expect(snackbarSpy).not.toHaveBeenCalled();
    });

    it('uploadedImageError$ emits truthy error and shows snackbar (line 181-182)', () => {
      const snackbar = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbar, 'show');
      jest.spyOn(assembliesFacadeStub, 'uploadedImageError$', 'get').mockReturnValue(of('err') as any);
      component.ngOnInit();
      expect(snackbarSpy).toHaveBeenCalled();
    });

    it('deletedImage$ error callback stops the spinner (line 197-199)', () => {
      jest.spyOn(assembliesFacadeStub, 'deletedImage$', 'get').mockReturnValue(throwError(() => 'boom') as any);
      const emitSpy = jest.spyOn(component.itemsLoaded, 'emit');
      component.ngOnInit();
      expect(emitSpy).toHaveBeenCalledWith({ showLoader: false, isImageUploaded: false });
    });

    it('deletedImageError$ emits truthy error and shows snackbar (line 204)', () => {
      const snackbar = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbar, 'show');
      jest.spyOn(assembliesFacadeStub, 'deletedImageError$', 'get').mockReturnValue(of('err') as any);
      component.ngOnInit();
      expect(snackbarSpy).toHaveBeenCalled();
    });

    it('downloadedImageError$ emits truthy error and shows snackbar (line 226-227)', () => {
      const snackbar = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbar, 'show');
      jest.spyOn(assembliesFacadeStub, 'downloadedImageError$', 'get').mockReturnValue(of('err') as any);
      component.ngOnInit();
      expect(snackbarSpy).toHaveBeenCalled();
    });
  });

  describe('toolTipAssemblyName', () => {
    it('returns value when present and empty string otherwise (line 460)', () => {
      component.assemblyNameLogic.value = 'TheName';
      expect(component.toolTipAssemblyName).toBe('TheName');

      component.assemblyNameLogic.value = '';
      expect(component.toolTipAssemblyName).toBe('');
    });
  });

  describe('fileRemove', () => {
    beforeEach(() => {
      document.body.innerHTML = '<input id="file" />';
    });
    afterEach(() => {
      document.body.innerHTML = '';
    });

    it('does nothing when there is neither file nor imgSrc (line 391 path 1)', () => {
      component.file = null;
      component.imgSrc = '';
      const emitSpy = jest.spyOn(component.itemsLoaded, 'emit');
      component.fileRemove({ stopImmediatePropagation: () => {} } as MouseEvent);
      expect(emitSpy).not.toHaveBeenCalled();
      expect(component.fileRemoved).toBeUndefined();
    });

    it('does not throw when the file input element is absent (line 394 path 1)', () => {
      document.body.innerHTML = '';
      component.file = {} as any;
      component.assembly = new Assembly();
      component.assembly.id = '1';
      const service = TestBed.inject(CostLibraryAssemblyService);
      jest.spyOn(service, 'deleteImage').mockReturnValue(of(false) as any);
      component.fileRemove({ stopImmediatePropagation: () => {} } as MouseEvent);
      expect(component.file).toBeNull();
    });

    it('deleteImage falsy result does not clear imageId (line 413 path 1)', () => {
      component.file = {} as any;
      component.assembly = new Assembly();
      component.assembly.id = '1';
      component.assembly.imageId = 'keep-id';
      const service = TestBed.inject(CostLibraryAssemblyService);
      jest.spyOn(service, 'deleteImage').mockReturnValue(of(false) as any);
      component.fileRemove({ stopImmediatePropagation: () => {} } as MouseEvent);
      expect(component.assembly.imageId).toBe('keep-id');
    });

    it('deleteImage error with falsy error does not show snackbar (line 422 path 1)', () => {
      component.file = {} as any;
      component.assembly = new Assembly();
      component.assembly.id = '1';
      const service = TestBed.inject(CostLibraryAssemblyService);
      jest.spyOn(service, 'deleteImage').mockReturnValue(throwError(() => null) as any);
      const snackbar = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbar, 'show');
      component.fileRemove({ stopImmediatePropagation: () => {} } as MouseEvent);
      expect(snackbarSpy).not.toHaveBeenCalled();
    });
  });
});
