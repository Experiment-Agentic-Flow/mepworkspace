import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HcuiTypicalsDataAccessModule, TypicalsFacade } from '@hcworkspace/hcui/takeoff/typicals/data-access';
import { TypicalDefinition, WbsTagForTypical } from '@hcworkspace/hcui/takeoff/typicals/model';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { of } from 'rxjs';
import { ManageTypicalsComponent } from './manage-typicals.component';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('ManageTypicalsComponent', () => {
  let component: ManageTypicalsComponent;
  let fixture: ComponentFixture<ManageTypicalsComponent>;

  beforeEach(async () => {
    const router: Router = {
      navigate: () => {},
    } as any;

    const activatedRouteStub = {
      snapshot: {
        queryParamMap: {
          get: (param: string) => (param === 'isEditTypicals' ? true : false),
        },
      },
    };

    const typicalsFacadeStub = {
      isTypicalSuccessfullyCreated$: of(false),
      isTypicalSuccessfullyUpdated$: of(false),
      isExistingTypical$: of(false),
      isErrorOnTypical$: of(false),
      typicalDefinition$: of({
        items: [] as EstimateLineItem[],
        tags: [] as WbsTagForTypical[],
        typicalHeaderName: 'typicalHeaderName',
        categoryId: 'categoryId',
        categoryName: 'categoryName',
      } as TypicalDefinition),
      createTypical() {},
      editTypical() {},
      resetTypical() {},
      isExistingTypical() {},
    };

    const estimatesApiStub = {
      selectedEstimateId$: of('id91292'),
    };

    const estimateTakeoffApiStub = {
      selectedItems$: of([]),
      selectedTypical$: of({ id: 'id91292', name: 'name' }),
      setSelectedItems: jest.fn(),
      getSelectedItems: jest.fn().mockReturnValue([]),
      deleteSelectedItems: jest.fn(),
    };

    const wbsHcuiApiStub = {
      customerForestId: signal('123456'),
    };

    await TestBed.configureTestingModule({
      imports: [
        ManageTypicalsComponent,
        FormsModule,
        ReactiveFormsModule,
        MockModule(HcuiTypicalsDataAccessModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: Router, useFactory: () => router },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        {
          provide: TypicalsFacade,
          useFactory: () => typicalsFacadeStub,
        },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: EstimateTakeoffApi, useFactory: () => estimateTakeoffApiStub },
        { provide: HcuiWbsApi, useFactory: () => wbsHcuiApiStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageTypicalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should get isEditTypical from activeRoute', () => {
      const activeRoute = TestBed.inject(ActivatedRoute);
      jest.spyOn(activeRoute.snapshot.queryParamMap, 'get').mockReturnValue('true');

      component.ngOnInit();

      expect(component.isEditTypicals).toBeTruthy();
    });

    it('should set typical name input, items, wbsTagsList and selectedWbsCategory with the typical definition response when isEditTypicals is true', () => {
      const mockItems = [
        { id: '1', itemDescription: 'item1' } as EstimateLineItem,
        { id: '2', itemDescription: 'item2' } as EstimateLineItem,
      ];
      const mockTags = [
        { id: '1', name: 'tag1', quantity: 3 } as WbsTagForTypical,
        { id: '2', name: 'tag2', quantity: 4 } as WbsTagForTypical,
      ];
      const mockResponse: TypicalDefinition = {
        typicalHeaderId: '1',
        items: mockItems,
        tags: mockTags,
        typicalHeaderName: 'typicalName',
        categoryId: '1',
        categoryName: 'categoryName',
      };
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      typicalsFacade.typicalDefinition$ = of(mockResponse);

      const activeRoute = TestBed.inject(ActivatedRoute);
      jest.spyOn(activeRoute.snapshot.queryParamMap, 'get').mockReturnValue('true');

      const estimateTakeoffApi = TestBed.inject(EstimateTakeoffApi);
      const setSelectedItemsSpy = jest.spyOn(estimateTakeoffApi, 'setSelectedItems');

      component.ngOnInit();

      expect(component.manageTypicalsForm.controls['typicalsName'].value).toEqual(mockResponse.typicalHeaderName);
      expect(component.selectedEstimateLineItems).toEqual(mockItems);
      expect(setSelectedItemsSpy).toHaveBeenCalledWith(mockItems);
      expect(component.wbsTags).toEqual(mockTags);
      expect(component.selectedWbsCategory).toEqual({ id: mockResponse.categoryId, name: mockResponse.categoryName });
      expect(component.editTypicalRequest).toEqual(<TypicalDefinition>{
        typicalHeaderId: mockResponse.typicalHeaderId,
      });
      expect(component.showTypicalPopUp).toEqual(true);
    });

    it('should set selectedWbsCategory with the typical definition response when isEditTypicals is true only when the categoryId and categoryName are defined', () => {
      const mockResponse: TypicalDefinition = {
        typicalHeaderId: '1',
        items: [] as EstimateLineItem[],
        tags: [] as WbsTagForTypical[],
        typicalHeaderName: 'typicalName',
        categoryId: undefined,
        categoryName: undefined,
      };
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      typicalsFacade.typicalDefinition$ = of(mockResponse);
      
      const activeRoute = TestBed.inject(ActivatedRoute);
      jest.spyOn(activeRoute.snapshot.queryParamMap, 'get').mockReturnValue('true');

      component.ngOnInit();

      expect(component.selectedWbsCategory).toEqual(undefined);
    });


    it('should set items list when isEditTypicals is false', () => {
      const items: any[] = [{ id: '1', itemDescription: 'item1' }];
      const estimateTakeoffApi = TestBed.inject(EstimateTakeoffApi);
      jest.spyOn(estimateTakeoffApi, 'getSelectedItems').mockReturnValue(items);

      component.isEditTypicals = false;

      component.ngOnInit();

      expect(component.selectedEstimateLineItems).toEqual(items);
      expect(component.showTypicalPopUp).toEqual(true);
    });

    it('should call submitCreateTypical when typical name is unique and is not in edit mode', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const submitCreateTypicalSpy = jest.spyOn(typicalsFacade, 'createTypical');

      component.isEditTypicals = false;

      component.ngOnInit();

      expect(submitCreateTypicalSpy).toHaveBeenCalledTimes(1);
    });

    it('should call submitCreateTypical when there is no wbs category set', () => {
      const component: ManageTypicalsComponent = fixture.componentInstance;
      const submitCreateTypicalSpy = jest.spyOn(component, 'submitCreateTypical');
      component.isEditTypicals = false;

      component.ngOnInit();

      expect(submitCreateTypicalSpy).toHaveBeenCalled();
    });

    it('should call submitEditTypical method when typical name is unique and is in edit mode', () => {
      const submitEditTypicalSpy = jest.spyOn(component, 'submitEditTypical');
      component.isEditTypicals = true;
      component.typicalName.setValue('typicalName');
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };

      component.ngOnInit();

      expect(submitEditTypicalSpy).toHaveBeenCalled();
    });
  });

  describe('on closePopUp', () => {
    it('should remove outlet route', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      component.closePopUp();

      expect(routerSpy).toHaveBeenCalledTimes(1);
      expect(routerSpy).toHaveBeenCalledWith([{ outlets: { aux: null } }]);
    });

    it('should reset the values in the form and call resetTypical from facade', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const resetTypicalSpy = jest.spyOn(typicalsFacade, 'resetTypical');

      component.closePopUp();

      expect(component.manageTypicalsForm.get('typicalsName').value).toBeNull();
      expect(resetTypicalSpy).toHaveBeenCalled();
    });
  });

  it('onPopupHiding should reset error and close popup', () => {
    jest.spyOn(component.closeManageTypicalsPopUp, 'emit');

    component.onPopupHiding();

    expect(component.errorKey).toBeNull();
    expect(component.closeManageTypicalsPopUp.emit).toHaveBeenCalledWith(false);
  });

  describe('manageTypicalsForm', () => {
    it('should return null if cannot find typicals name', () => {
      component.manageTypicalsForm = new FormBuilder().group({});
      expect(component.typicalName).toBeNull();
    });

    test.each([[''], [' '], [null], [undefined]])(
      'typicalName should show error when typical name is empty, empty with space, null or undefined and create button is clicked',
      (typicalName) => {
        component.typicalName.setValue(typicalName);
        component.isOnSubmit = true;
        component.ngOnInit();

        expect(component.typicalName.errors).toBeDefined();
        expect(component.typicalName.errors.required).toBeDefined();
        expect(component.showErrorForWhitespaceInvalidTypicalsName).toBe(true);
      }
    );

    it('typicalName should show error when name already exists and create button is clicked', () => {
      component.typicalName.errors.notUniqueName = true;
      component.isOnSubmit = true;

      expect(component.showErrorForUniqueTypicalsName).toBe(true);
    });

    it('should set notUniqueName error when typical arealdy exists', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      typicalsFacade.isExistingTypical$ = of(true);
      const notUniqueNamespy = jest.spyOn(component.typicalName, 'setErrors');
      component.ngOnInit();

      expect(notUniqueNamespy).toHaveBeenCalledWith({ notUniqueName: true });
    });

    it('should FAIL validation when the typical name is reported as not being unique', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      typicalsFacade.isExistingTypical$ = of(true);

      component.ngOnInit();
      component.typicalName.setValue('typical name');

      expect(component.typicalName.errors).not.toBeNull();
      expect(component.typicalName.errors.notUniqueName).toBe(true);
    });

    it('should not have notUniqueName set to true id typical name control does not have value', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      typicalsFacade.isExistingTypical$ = of(false);

      component.ngOnInit();
      component.typicalName.setValue('');

      expect(component.typicalName.errors).not.toBeNull();
      expect(component.typicalName.errors.required).toBe(true);
      expect(component.typicalName.errors.notUniqueName).toBeUndefined();
    });
  });

  describe('onSubmit', () => {
    it('should call isExistingTypical from typicals facade when form is valid and is not edit typical', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const isExistingTypicalSpy = jest.spyOn(typicalsFacade, 'isExistingTypical');
      component.typicalName.setValue('typicalName');
      component.isEditTypicals = false;

      component.onSubmit();

      expect(isExistingTypicalSpy).toHaveBeenCalledTimes(1);
      expect(isExistingTypicalSpy).toHaveBeenCalledWith({
        estimateId: component.estimateId,
        name: component.manageTypicalsForm.get('typicalsName').value,
      });
    });

    it('should call isExistingTypical from typicals facade when form is valid, is edit typical and the name is changed', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const isExistingTypicalSpy = jest.spyOn(typicalsFacade, 'isExistingTypical');
      component.isEditTypicals = true;
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };

      component.typicalDefinition = <TypicalDefinition>{
        typicalHeaderName: 'existingTypicalName',
        tags: [],
        items: [],
      };
      component.typicalName.setValue('newTypicalName');
      component.onSubmit();

      expect(isExistingTypicalSpy).toHaveBeenCalledTimes(1);
      expect(isExistingTypicalSpy).toHaveBeenCalledWith({
        estimateId: component.estimateId,
        name: component.typicalName.value,
      });
    });

    it('should call submitEditTypical when form is valid, isEditTypicals is true, and the name is unchanged', () => {
      const submitEditTypicalSpy = jest.spyOn(component, 'submitEditTypical');
      component.typicalName.setValue('existingTypicalName');
      component.isEditTypicals = true;
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };
      component.typicalDefinition = <TypicalDefinition>{
        typicalHeaderName: 'existingTypicalName',
        tags: [],
        items: [],
      };

      component.onSubmit();

      expect(submitEditTypicalSpy).toHaveBeenCalled();
    });

    describe('name comparison with different sensitivity levels', () => {
      beforeEach(() => {
        component.isEditTypicals = true;
        component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };
        jest.spyOn(component, 'submitEditTypical');
      });

      it('should update typicalHeaderName when names differ only by case', () => {
        component.typicalDefinition = <TypicalDefinition>{
          typicalHeaderName: 'EXISTING TYPICAL',
          tags: [],
          items: [],
        };

        component.typicalName.setValue('existing typical');

        component.onSubmit();

        expect(component.editTypicalRequest.typicalHeaderName).toBe('existing typical');
        expect(component.submitEditTypical).toHaveBeenCalled();
      });

      it('should update typicalHeaderName when names differ by diacritics', () => {
        component.typicalDefinition = <TypicalDefinition>{
          typicalHeaderName: 'Résumé Típicál',
          tags: [],
          items: [],
        };

        component.typicalName.setValue('Resume Tipical');

        component.onSubmit();

        expect(component.editTypicalRequest.typicalHeaderName).toBe('Resume Tipical');
        expect(component.submitEditTypical).toHaveBeenCalled();
      });

      it('should NOT update typicalHeaderName when names are identical including case and diacritics', () => {
        component.typicalDefinition = <TypicalDefinition>{
          typicalHeaderName: 'Existing Typical',
          tags: [],
          items: [],
        };

        component.typicalName.setValue('Existing Typical');

        component.onSubmit();

        expect(component.editTypicalRequest.typicalHeaderName).toBeUndefined();
        expect(component.submitEditTypical).toHaveBeenCalled();
      });

      it('should check for existing typical when names are completely different', () => {
        const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
        const isExistingTypicalSpy = jest.spyOn(typicalsFacade, 'isExistingTypical');

        component.typicalDefinition = <TypicalDefinition>{
          typicalHeaderName: 'Original Name',
          tags: [],
          items: [],
        };

        component.typicalName.setValue('Different Name');

        component.onSubmit();

        expect(isExistingTypicalSpy).toHaveBeenCalledWith({
          estimateId: component.estimateId,
          name: 'Different Name',
        });
        expect(component.submitEditTypical).not.toHaveBeenCalled();
      });
    });

    it('should call isExistingTypical from typicals facade when form is valid, is edit typical and the name is changed', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const isExistingTypicalSpy = jest.spyOn(typicalsFacade, 'isExistingTypical');
      component.isEditTypicals = true;
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };

      component.typicalDefinition = <TypicalDefinition>{
        typicalHeaderName: 'existingTypicalName',
        tags: [],
        items: [],
      };
      component.typicalName.setValue('newTypicalName');
      component.onSubmit();

      expect(isExistingTypicalSpy).toHaveBeenCalledTimes(1);
      expect(isExistingTypicalSpy).toHaveBeenCalledWith({
        estimateId: component.estimateId,
        name: component.typicalName.value,
      });
    });

    it('should call submitEditTypical when form is valid, isEditTypicals is true, and the name is unchanged', () => {
      const submitEditTypicalSpy = jest.spyOn(component, 'submitEditTypical');
      component.typicalName.setValue('existingTypicalName');
      component.isEditTypicals = true;
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };
      component.typicalDefinition = <TypicalDefinition>{
        typicalHeaderName: 'existingTypicalName',
        tags: [],
        items: [],
      };

      component.onSubmit();

      expect(submitEditTypicalSpy).toHaveBeenCalled();
    });
  });

  describe('submitCreateTypical', () => {
    it('should show spinner', () => {
      const result = [];

      component.submitCreateTypical();

      component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
        result.push(isSpinnerVisible);
      });

      expect(result[0]).toEqual(true);
    });

    it('should call createTypical from typicals facade', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const createTypicalSpy = jest.spyOn(typicalsFacade, 'createTypical');

      const wbsApi: HcuiWbsApi = TestBed.inject(HcuiWbsApi);
      wbsApi.customerForestId = signal('123456');

      const wbsTag: WbsTagForTypical = { id: '123', name: 'tag', quantity: 3 };
      component.onWbsTagListUpdated(wbsTag);
      component.estimateId = 'est1';
      component.selectedWbsCategory = {
        id: '123',
        name: 'categoryName',
      };

      component.typicalName.setValue('typicalName');
      component.submitCreateTypical();

      expect(createTypicalSpy).toHaveBeenCalledTimes(1);
      expect(createTypicalSpy).toHaveBeenCalledWith({
        categoryId: '123',
        categoryName: 'categoryName',
        estimateId: 'est1',
        forestId: '123456',
        name: component.manageTypicalsForm.get('typicalsName').value,
        wbsTagList: [wbsTag],
        typicalDefinitionIds: [],
      });
    });
  });

  describe('submitEditTypical', () => {
    it('should show spinner', () => {
      const result = [];
      component.estimateLineItemIds = ['1', '2'];
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };
      component.typicalDefinition = <TypicalDefinition>{
        tags: [],
        items: [],
      };

      component.submitEditTypical();

      component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
        result.push(isSpinnerVisible);
      });

      expect(result[0]).toEqual(true);
    });

    it('should call editTypical from typicals facade when only the typical name is changed', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const editTypicalSpy = jest.spyOn(typicalsFacade, 'editTypical');
      component.isEditTypicals = true;
      component.typicalExists = false;
      component.estimateLineItemIds = ['1', '2'];
      const wbsTags: WbsTagForTypical[] = [
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 2 },
      ];
      component.wbsTags = wbsTags;
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };
      component.typicalDefinition = <TypicalDefinition>{
        typicalHeaderName: 'existingTypicalName',
        tags: [
          { id: '245', name: 'tag1', quantity: 8 },
          { id: '123', name: 'tag2', quantity: 2 },
        ],
        items: [{ id: '1' }, { id: '2' }],
      };

      component.typicalName.setValue('newTypicalName');

      component.ngOnInit();

      expect(editTypicalSpy).toHaveBeenCalledTimes(1);
      expect(editTypicalSpy).toHaveBeenCalledWith(
        {
          typicalHeaderId: '1',
          typicalHeaderName: 'newTypicalName',
        },
        [],
        [],
        'id91292' // the value of estimateId is hardcoded in the test setup
      );
    });

    it('should call editTypical from typicals facade when only the wbs tags are changed', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const editTypicalSpy = jest.spyOn(typicalsFacade, 'editTypical');
      component.isEditTypicals = true;
      component.estimateLineItemIds = ['1', '2'];
      const wbsTags: WbsTagForTypical[] = [
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 2 },
      ];
      component.wbsTags = wbsTags;
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };
      component.typicalDefinition = <TypicalDefinition>{
        tags: [{ id: '245', name: 'tag1', quantity: 7 }],
        items: [{ id: '1' }, { id: '2' }],
      };

      component.submitEditTypical();

      expect(editTypicalSpy).toHaveBeenCalledTimes(1);
      expect(editTypicalSpy).toHaveBeenCalledWith(
        {
          typicalHeaderId: '1',
          tags: wbsTags,
        },
        [],
        [],
        'id91292' // the value of estimateId is hardcoded in the test setup
      );
    });

    it('should call editTypical from typicals facade when the itemsList are emptied', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const editTypicalSpy = jest.spyOn(typicalsFacade, 'editTypical');
      component.isEditTypicals = true;
      component.estimateLineItemIds = ['1', '2'];
      const wbsTags: WbsTagForTypical[] = [
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 2 },
      ];
      component.wbsTags = wbsTags;
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };
      component.typicalDefinition = <TypicalDefinition>{
        tags: [{ id: '245', name: 'tag1', quantity: 7 }],
        items: [],
      };

      component.submitEditTypical();

      expect(editTypicalSpy).toHaveBeenCalledTimes(1);
      expect(editTypicalSpy).toHaveBeenCalledWith(
        {
          typicalHeaderId: '1',
          items: [],
          tags: wbsTags,
        },
        [],
        [],
        'id91292' // the value of estimateId is hardcoded in the test setup
      );
    });

    it('should call editTypical from typicals facade when the typical name, wbs tags and itemsList are changed', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const editTypicalSpy = jest.spyOn(typicalsFacade, 'editTypical');
      component.isEditTypicals = true;
      component.typicalExists = false;
      component.estimateLineItemIds = ['1', '2'];
      const wbsTags: WbsTagForTypical[] = [{ id: '245', name: 'tag1', quantity: 8 }];
      component.wbsTags = wbsTags;
      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };

      component.typicalDefinition = <TypicalDefinition>{
        typicalHeaderName: 'existingTypicalName',
        tags: [
          { id: '245', name: 'tag1', quantity: 8 },
          { id: '123', name: 'tag2', quantity: 2 },
        ],
        items: [{ id: '1' }],
      };

      component.typicalName.setValue('newTypicalName');

      component.ngOnInit();

      expect(editTypicalSpy).toHaveBeenCalledTimes(1);
      expect(editTypicalSpy).toHaveBeenCalledWith(
        {
          typicalHeaderId: '1',
          typicalHeaderName: 'newTypicalName',
          tags: [{ id: '245', name: 'tag1', quantity: 8 }],
          items: [{ id: '1' }],
        },
        [],
        [],
        'id91292' // the value of estimateId is hardcoded in the test setup
      );
    });

    it('should call editTypical from typicals facade when the itemsList changed by deleting an item with linked a annotation', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const editTypicalSpy = jest.spyOn(typicalsFacade, 'editTypical');
      component.isEditTypicals = true;
      component.estimateLineItemIds = ['1', '2'];

      component.editTypicalRequest = <TypicalDefinition>{ typicalHeaderId: '1' };
      component.typicalDefinition = <TypicalDefinition>{
        tags: [],
        items: [
          { id: '1', itemDescription: 'item1', annotationGroupId: null, isAutomaticFitting: null },
          { id: '2', itemDescription: 'item2', annotationGroupId: 'anno2', isAutomaticFitting: true },
          { id: '3', itemDescription: 'item3', annotationGroupId: 'anno3', isAutomaticFitting: null },
        ],
      };

      component.typicalName.setValue('newTypicalName');

      component.submitEditTypical();

      expect(editTypicalSpy).toHaveBeenCalledTimes(1);
      expect(editTypicalSpy).toHaveBeenCalledWith(
        {
          typicalHeaderId: '1',
          items: [
            { id: '1', itemDescription: 'item1', annotationGroupId: null, isAutomaticFitting: null },
            { id: '2', itemDescription: 'item2', annotationGroupId: 'anno2', isAutomaticFitting: true },
          ],
        },
        ['3'],
        ['anno3'],
        'id91292' // the value of estimateId is hardcoded in the test setup
      );
    });

    it(`should stop the spinner and not close PopUp when edit typical is failing`, () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      typicalsFacade.isErrorOnTypical$ = of(true);
      const resetTypicalSpy = jest.spyOn(typicalsFacade, 'resetTypical');

      const activeRoute = TestBed.inject(ActivatedRoute);
      jest.spyOn(activeRoute.snapshot.queryParamMap, 'get').mockReturnValue('true');

      component.ngOnInit();

      const result = [];
      component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
        result.push(isSpinnerVisible);
      });

      expect(result[0]).toEqual(false);
      expect(resetTypicalSpy).toHaveBeenCalled();
      expect(component.showTypicalPopUp).toEqual(true);
    });
  });

  [
    {
      case: 'created',
      isSuccessfullyCreated: of(true),
      isSuccessfullyUpdated: of(false),
    },
    {
      case: 'updated',
      isSuccessfullyCreated: of(false),
      isSuccessfullyUpdated: of(true),
    },
  ].forEach((testcase) => {
    it(`should close PopUp and stop spinner when typical is ${testcase.case} successfully`, () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      typicalsFacade.isTypicalSuccessfullyCreated$ = testcase.isSuccessfullyCreated;
      typicalsFacade.isTypicalSuccessfullyUpdated$ = testcase.isSuccessfullyUpdated;
      const spy = jest.spyOn(component, 'closePopUp');

      component.ngOnInit();

      const result = [];
      component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
        result.push(isSpinnerVisible);
      });
      expect(result[0]).toEqual(false);

      expect(spy).toHaveBeenCalled();
    });
  });

  it(`should not close PopUp and stop spinner when create typical is failed`, () => {
    const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
    typicalsFacade.isErrorOnTypical$ = of(true);
    const spy = jest.spyOn(component, 'closePopUp');

    component.ngOnInit();

    const result = [];
    component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
      result.push(isSpinnerVisible);
    });
    expect(result[0]).toEqual(false);

    expect(spy).not.toHaveBeenCalled();
  });

  it('should stop spinner when create typical is failed and call resetTypical from facade', () => {
    const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
    typicalsFacade.isErrorOnTypical$ = of(true);
    const resetTypicalSpy = jest.spyOn(typicalsFacade, 'resetTypical');

    component.ngOnInit();

    const result = [];
    component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
      result.push(isSpinnerVisible);
    });
    expect(result[0]).toEqual(false);

    expect(resetTypicalSpy).toHaveBeenCalled();
  });

  it('should set selectedWbsCategory when the category is changed', () => {
    const newCategory = { id: '1234', name: 'categoryName' };
    component.onCategoryChanged(newCategory);

    expect(component.selectedWbsCategory).toEqual(newCategory);
    expect(component.wbsTags).toEqual([]);
  });

  it('should set the categoryId and categoryName for editTypicalRequest when the category is changed', () => {
    const newCategory = { id: '1234', name: 'categoryName' };
    component.isEditTypicals = true;
    component.editTypicalRequest = <TypicalDefinition>{};

    component.onCategoryChanged(newCategory);

    expect(component.editTypicalRequest.categoryId).toEqual(newCategory.id);
    expect(component.editTypicalRequest.categoryName).toEqual(newCategory.name);
  });

  describe('onWbsTagListUpdated', () => {
    it('should remove the wbs with quantity 0 if is create typicals', () => {
      const wbsTag: WbsTagForTypical = { id: '123', name: 'tag2', quantity: 0 };
      const wbsTags: WbsTagForTypical[] = [
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 0 },
      ];
      component.isEditTypicals = false;
      component.wbsTags = wbsTags;
      component.onWbsTagListUpdated(wbsTag);

      component.ngOnInit();

      expect(component.wbsTags).toEqual([{ id: '245', name: 'tag1', quantity: 8 }]);
    });

    it('should not remove the wbs with quantity 0 if is edit typicals', () => {
      const wbsTag: WbsTagForTypical = { id: '123', name: 'tag2', quantity: 0 };
      const wbsTags: WbsTagForTypical[] = [
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 0 },
      ];
      component.isEditTypicals = true;
      component.wbsTags = wbsTags;
      component.onWbsTagListUpdated(wbsTag);

      component.ngOnInit();

      expect(component.wbsTags).toEqual([
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 0 },
      ]);
    });

    it('should add the wbs tag in the list if it does not exist', () => {
      const wbsTag: WbsTagForTypical = { id: '123', name: 'tag2', quantity: 3 };
      const wbsTags: WbsTagForTypical[] = [{ id: '245', name: 'tag1', quantity: 8 }];
      component.wbsTags = wbsTags;
      component.onWbsTagListUpdated(wbsTag);

      component.ngOnInit();

      expect(component.wbsTags).toEqual([
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 3 },
      ]);
    });

    it('should replace the wbs when exists in list', () => {
      const wbsTag: WbsTagForTypical = { id: '123', name: 'tag2', quantity: 5 };
      const wbsTags: WbsTagForTypical[] = [
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 2 },
      ];
      component.wbsTags = wbsTags;
      component.onWbsTagListUpdated(wbsTag);

      component.ngOnInit();

      expect(component.wbsTags).toEqual([
        { id: '245', name: 'tag1', quantity: 8 },
        { id: '123', name: 'tag2', quantity: 5 },
      ]);
    });
  });

  describe('onItemRemoved', () => {
    it('should remove the specified item IDs from estimateLineItemIds', () => {
      component.estimateLineItemIds = ['1', '2', '3', '4'];
      const itemsToRemove = ['2', '4'];

      component.onItemRemoved(itemsToRemove);

      expect(component.estimateLineItemIds).toEqual(['1', '3']);
    });

    it('should keep all IDs when items to remove are not found', () => {
      component.estimateLineItemIds = ['1', '2', '3'];
      const itemsToRemove = ['4', '5'];

      component.onItemRemoved(itemsToRemove);

      expect(component.estimateLineItemIds).toEqual(['1', '2', '3']);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call setSelectedItems with empty array when component is destroyed', () => {
      const estimateTakeoffApi = TestBed.inject(EstimateTakeoffApi);
      const setSelectedItemsSpy = jest.spyOn(estimateTakeoffApi, 'setSelectedItems');

      component.ngOnDestroy();

      expect(setSelectedItemsSpy).toHaveBeenCalledWith([]);
    });
  });

  describe('initializeAccordion', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('should initialize accordionItems with two items', () => {
      component.initializeAccordion();

      expect(component.accordionItems).toEqual([
        { id: 0, title: 'wbs' },
        { id: 1, title: 'items' },
      ]);
    });

    it('should initialize accordionSelectedItems with both items when neither is collapsed', () => {
      localStorage.setItem('typicals-wbs', 'expand');
      localStorage.setItem('typicals-items', 'expand');

      component.initializeAccordion();

      expect(component.accordionSelectedItems).toEqual([
        { id: 0, title: 'wbs' },
        { id: 1, title: 'items' },
      ]);
    });

    it('should initialize accordionSelectedItems with only first item when items is collapsed', () => {
      localStorage.setItem('typicals-wbs', 'expand');
      localStorage.setItem('typicals-items', 'collapse');

      component.initializeAccordion();

      expect(component.accordionSelectedItems).toEqual([{ id: 0, title: 'wbs' }]);
    });

    it('should initialize accordionSelectedItems with only second item when wbs is collapsed', () => {
      localStorage.setItem('typicals-wbs', 'collapse');
      localStorage.setItem('typicals-items', 'expand');

      component.initializeAccordion();

      expect(component.accordionSelectedItems).toEqual([{ id: 1, title: 'items' }]);
    });

    it('should initialize accordionSelectedItems as empty when both are collapsed', () => {
      localStorage.setItem('typicals-wbs', 'collapse');
      localStorage.setItem('typicals-items', 'collapse');

      component.initializeAccordion();

      expect(component.accordionSelectedItems).toEqual([]);
    });

    it('should treat missing localStorage items as expanded by default', () => {
      component.initializeAccordion();

      expect(component.accordionSelectedItems).toEqual([
        { id: 0, title: 'wbs' },
        { id: 1, title: 'items' },
      ]);
    });
  });

  describe('onAccordionSelectionChanged', () => {
    beforeEach(() => {
      localStorage.clear();
      component.initializeAccordion();
    });

    it('should set wbs to expand and items to expand when both items are selected', () => {
      const selectedItems = [component.accordionItems[0], component.accordionItems[1]];
      const mockEvent = {
        component: {
          option: jest.fn((key: string) => {
            if (key === 'selectedItems') {
              return selectedItems;
            }
            if (key === 'items') {
              return component.accordionItems;
            }
            return [];
          }),
        },
      };

      component.onAccordionSelectionChanged(mockEvent);

      expect(localStorage.getItem('typicals-wbs')).toBe('expand');
      expect(localStorage.getItem('typicals-items')).toBe('expand');
    });

    it('should set wbs to expand and items to collapse when only first item is selected', () => {
      const selectedItems = [component.accordionItems[0]];
      const mockEvent = {
        component: {
          option: jest.fn((key: string) => {
            if (key === 'selectedItems') {
              return selectedItems;
            }
            if (key === 'items') {
              return component.accordionItems;
            }
            return [];
          }),
        },
      };

      component.onAccordionSelectionChanged(mockEvent);

      expect(localStorage.getItem('typicals-wbs')).toBe('expand');
      expect(localStorage.getItem('typicals-items')).toBe('collapse');
    });

    it('should set wbs to collapse and items to expand when only second item is selected', () => {
      const selectedItems = [component.accordionItems[1]];
      const mockEvent = {
        component: {
          option: jest.fn((key: string) => {
            if (key === 'selectedItems') {
              return selectedItems;
            }
            if (key === 'items') {
              return component.accordionItems;
            }
            return [];
          }),
        },
      };

      component.onAccordionSelectionChanged(mockEvent);

      expect(localStorage.getItem('typicals-wbs')).toBe('collapse');
      expect(localStorage.getItem('typicals-items')).toBe('expand');
    });

    it('should set both to collapse when no items are selected', () => {
      const mockEvent = {
        component: {
          option: jest.fn((key: string) => {
            if (key === 'selectedItems') {
              return [];
            }
            if (key === 'items') {
              return component.accordionItems;
            }
            return [];
          }),
        },
      };

      component.onAccordionSelectionChanged(mockEvent);

      expect(localStorage.getItem('typicals-wbs')).toBe('collapse');
      expect(localStorage.getItem('typicals-items')).toBe('collapse');
    });

    it('should handle null or undefined selectedItems gracefully', () => {
      const mockEvent = {
        component: {
          option: jest.fn((key: string) => {
            if (key === 'selectedItems') {
              return null;
            }
            if (key === 'items') {
              return component.accordionItems;
            }
            return [];
          }),
        },
      };

      expect(() => component.onAccordionSelectionChanged(mockEvent)).not.toThrow();
      expect(localStorage.getItem('typicals-wbs')).toBe('collapse');
      expect(localStorage.getItem('typicals-items')).toBe('collapse');
    });

    it('should call component.option with "selectedItems" and "items" parameters', () => {
      const selectedItems = [component.accordionItems[0]];
      const mockEvent = {
        component: {
          option: jest.fn((key: string) => {
            if (key === 'selectedItems') {
              return selectedItems;
            }
            if (key === 'items') {
              return component.accordionItems;
            }
            return [];
          }),
        },
      };

      component.onAccordionSelectionChanged(mockEvent);

      expect(mockEvent.component.option).toHaveBeenCalledWith('selectedItems');
      expect(mockEvent.component.option).toHaveBeenCalledWith('items');
    });
  });

  describe('ngOnInit - accordion initialization', () => {
    it('should call initializeAccordion on component initialization', () => {
      const initializeAccordionSpy = jest.spyOn(component, 'initializeAccordion');

      component.ngOnInit();

      expect(initializeAccordionSpy).toHaveBeenCalled();
    });
  });
});
