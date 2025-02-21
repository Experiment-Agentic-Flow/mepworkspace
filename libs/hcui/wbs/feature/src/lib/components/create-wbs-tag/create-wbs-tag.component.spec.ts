import { signal, WritableSignal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CreateWbsTagComponent } from './create-wbs-tag.component';
import { MockService } from 'ng-mocks';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Guid } from 'guid-typescript';

describe('CreateWbsTagComponent', () => {
  let component: CreateWbsTagComponent;
  let fixture: ComponentFixture<CreateWbsTagComponent>;
  let wbsFacade: WbsFacade;
  let hcuiEstimatesApi: HcuiEstimatesApi;

  beforeEach(async () => {
    wbsFacade = MockService(WbsFacade, {
      isCreateWbsTagPopupVisible: signal(true),
      categoryWbsTagId: signal(''),
      customerForestId: signal('customerForestId'),
      wbsNodes: signal([]),
      createNode: jest.fn(),
    }) as WbsFacade;

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      estimateWbsTreeList: signal([]),
    });

    await TestBed.configureTestingModule({
      imports: [
        CreateWbsTagComponent,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: WbsFacade, useValue: wbsFacade },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(CreateWbsTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('closePopUp', () => {
    it('should set onSubmit$ to false, isCreateWbsTagPopupVisible on false, categoryWbsTagId to empty, currentBreakdown to null and reset newWbsTagForm when popup is closed', () => {
      initComponent();
      const isCreateWbsTagPopupVisibleSpy = jest.spyOn(wbsFacade.isCreateWbsTagPopupVisible, 'set');
      const categoryWbsTagIdSpy = jest.spyOn(wbsFacade.categoryWbsTagId, 'set');
      const newWbsTagFormResetSpy = jest.spyOn(component.newWbsTagForm, 'reset');
      component.onSubmit$.next(true);

      component.closePopUp();

      expect(component.onSubmit$.value).toBe(false);
      expect(isCreateWbsTagPopupVisibleSpy).toHaveBeenCalledWith(false);
      expect(categoryWbsTagIdSpy).toHaveBeenCalledWith('');
      expect(newWbsTagFormResetSpy).toHaveBeenCalled();
      expect(component.currentBreakdown).toBeNull();
    });
  });
  describe('onShown', () => {
    it('should focus on tagNameInput when onShown is called', () => {
      jest.spyOn(wbsFacade.isCreateWbsTagPopupVisible, 'set').mockImplementation(() => {
        return true;
      });

      initComponent();
      jest.spyOn(component.tagNameInput.nativeElement, 'focus').mockImplementation(() => { });

      fixture.detectChanges();
      component.onShown();

      expect(component.tagNameInput.nativeElement.focus).toHaveBeenCalled();
    });
  });

  describe('onTextChanged', () => {
    it('should set onSubmit$ to false', () => {
      initComponent();
      component.onSubmit$.next(true);

      component.onTextChanged();

      expect(component.onSubmit$.value).toBe(false);
    });
  });

  describe('availableBreakdowns', () => {
    it('should initialize availableBreakdowns', () => {
      (wbsFacade.categoryWbsTagId as WritableSignal<string>).set('catId');
      hcuiEstimatesApi.estimateWbsTreeList = signal([
        { id: 'workBreakdown4', name: 'workBreakdown4' },
        { id: 'workBreakdown3', name: 'workBreakdown3' },
        { id: 'workBreakdown2', name: 'workBreakdown2' },
      ] as WorkBreakdownTree[]);

      initComponent();

      fixture.detectChanges();
      expect(component.availableBreakdowns).toEqual([
        { categoryId: 'workBreakdown2', name: 'workBreakdownStructure.treeNames.workBreakdown2' },
        { categoryId: 'workBreakdown3', name: 'workBreakdownStructure.treeNames.workBreakdown3' },
        { categoryId: 'workBreakdown4', name: 'workBreakdownStructure.treeNames.workBreakdown4' },
      ]);
    });
  });

  describe('onSubmitWbsForm', () => {
    it('should create a new wbs node when form is valid and close the popup', () => {
      initComponent();
      jest.spyOn(Guid, 'create').mockReturnValue({ toString: () => 'mock-guid' } as any);
      component.newWbsTagForm.setValue({ tagName: 'newNode' });
      component.currentBreakdown = { categoryId: 'workBreakdown1', name: 'workBreakdown1' };
      const expectedWbsNode: WbsNode = {
        id: 'mock-guid',
        forestId: wbsFacade.customerForestId(),
        treeId: component.currentBreakdown.categoryId,
        deleted: false,
        nodeName: 'newNode',
      };
      const closePopUpSpy = jest.spyOn(component, 'closePopUp');

      component.onSubmitWbsForm();

      expect(wbsFacade.createNode).toHaveBeenCalledWith(expectedWbsNode);
      expect(closePopUpSpy).toHaveBeenCalled();
    });

    [null, undefined, ''].forEach((tagName) => {
      it(`should not create a new wbs node when tagName is null or empty`, () => {
        initComponent();
        component.newWbsTagForm.patchValue({ tagName: tagName });
        const closePopUpSpy = jest.spyOn(component, 'closePopUp');

        component.onSubmitWbsForm();

        expect(wbsFacade.createNode).not.toHaveBeenCalled();
        expect(closePopUpSpy).not.toHaveBeenCalled();
      });
    });

    it(`should not create a new wbs node when tagName is whitespace and should set 'required' error to tagName control`, () => {
      initComponent();
      component.newWbsTagForm.patchValue({ tagName: '     ' });
      const setTagNameErrorSpy = jest.spyOn(component.newWbsTagForm.controls.tagName, 'setErrors');
      const closePopUpSpy = jest.spyOn(component, 'closePopUp');

      component.onSubmitWbsForm();

      expect(wbsFacade.createNode).not.toHaveBeenCalled();
      expect(closePopUpSpy).not.toHaveBeenCalled();
      expect(setTagNameErrorSpy).toHaveBeenCalledWith({ required: true });
    });

    it(`should not create a new wbs node when tagName already exists and should set 'existingWbs' error to tagName control`, () => {
      initComponent();

      const allWbsList: WbsNode[] = [
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
        { id: '2', treeId: '1', nodeName: 'Node 2', forestId: 'Forest 2' },
        { id: '3', treeId: '1', nodeName: 'Node 3', forestId: 'Forest 3' },
        { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' }
      ]
      wbsFacade.wbsNodes = signal(allWbsList);
      component.currentBreakdown = { categoryId: '1', name: 'workBreakdown1' };
      component.newWbsTagForm.setValue({ tagName: "   Node 1   " });

      const setTagNameErrorSpy = jest.spyOn(component.newWbsTagForm.controls.tagName, 'setErrors');
      const closePopUpSpy = jest.spyOn(component, 'closePopUp');

      component.onSubmitWbsForm();

      expect(wbsFacade.createNode).not.toHaveBeenCalled();
      expect(closePopUpSpy).not.toHaveBeenCalled();
      expect(setTagNameErrorSpy).toHaveBeenCalledWith({ existingWbs: true });
    });
  });
});
