import { signal, WritableSignal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CreateWbsTagComponent } from './create-wbs-tag.component';
import { MockService } from 'ng-mocks';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { of } from 'rxjs';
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
    }) as WbsFacade;
    wbsFacade.customerForestId$ = of('customerForestId');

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
  it('should set customerForestId when customerForestId$ emits a value', () => {
    initComponent();
    const wbsFacade = TestBed.inject(WbsFacade);
    const expectedCustomerForest = 'customerForest1';
    wbsFacade.customerForestId$ = of(expectedCustomerForest);
    initComponent();
    fixture.detectChanges();

    expect(component.customerForestId).toBe(expectedCustomerForest);
  });

  describe('closePopUp', () => {
    it('should set isCreateWbsTagPopupVisible on false and categoryWbsTagId empty when popup is closed', () => {
      initComponent();
      const isCreateWbsTagPopupVisibleSpy = jest.spyOn(wbsFacade.isCreateWbsTagPopupVisible, 'set');
      const categoryWbsTagIdSpy = jest.spyOn(wbsFacade.categoryWbsTagId, 'set');
      component.closePopUp();

      expect(isCreateWbsTagPopupVisibleSpy).toHaveBeenCalledWith(false);
      expect(categoryWbsTagIdSpy).toHaveBeenCalledWith('');
    });
  });
  describe('onShown', () => {
    it('should focus on tagNameInput when onShown is called', () => {
      jest.spyOn(wbsFacade.isCreateWbsTagPopupVisible, 'set').mockImplementation(() => {
        return true;
      });

      initComponent();
      jest.spyOn(component.nodeNameInput.nativeElement, 'focus').mockImplementation(() => { });

      fixture.detectChanges();
      component.onShown();

      expect(component.nodeNameInput.nativeElement.focus).toHaveBeenCalled();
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
        { id: 'workBreakdown2', name: 'workBreakdownStructure.treeNames.workBreakdown2' },
        { id: 'workBreakdown3', name: 'workBreakdownStructure.treeNames.workBreakdown3' },
        { id: 'workBreakdown4', name: 'workBreakdownStructure.treeNames.workBreakdown4' },
      ]);
    });

  });

  describe('ngOnDestroy', () => {
    it('should reset newWbsTagForm and set currentBreakdown to null when component is destroyed', () => {
      initComponent();
      const newWbsTagFormResetSpy = jest.spyOn(component.newWbsTagForm, 'reset');
      component.ngOnDestroy();

      expect(newWbsTagFormResetSpy).toHaveBeenCalled();
      expect(component.currentBreakdown).toBeNull();
    });
  });

  describe('onSubmitWbsForm', () => {
    it('should create a new wbs node when form is valid and close the popup', () => {
      initComponent();
      jest.spyOn(Guid, 'create').mockReturnValue({ toString: () => 'mock-guid' } as any);

      component.customerForestId = 'mock-forest-id';
      component.newWbsTagForm.setValue({ nodeName: 'newNode' });
      component.currentBreakdown = { id: 'workBreakdown1', name: 'workBreakdown1' };
      const expectedWbsNode: WbsNode = {
        ...component.newWbsTagForm.value,
        id: 'mock-guid',
        forestId: component.customerForestId,
        treeId: component.currentBreakdown.id,
        deleted: false,
        nodeName: 'newNode'
      };
      const createNodeSpy = jest.spyOn(wbsFacade, 'createNode');
      const closePopUpSpy = jest.spyOn(component, 'closePopUp');

      component.onSubmitWbsForm();

      expect(createNodeSpy).toHaveBeenCalledWith(expectedWbsNode);
      expect(closePopUpSpy).toHaveBeenCalled();
    });
  });
});
