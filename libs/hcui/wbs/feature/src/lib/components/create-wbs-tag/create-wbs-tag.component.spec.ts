import { signal, WritableSignal, provideZoneChangeDetection } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CreateWbsTagComponent } from './create-wbs-tag.component';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Guid } from 'guid-typescript';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { BehaviorSubject } from 'rxjs';

validateDevExtremeLicense();

describe('CreateWbsTagComponent', () => {
  let component: CreateWbsTagComponent;
  let fixture: ComponentFixture<CreateWbsTagComponent>;
  let wbsFacade: WbsFacade;
  let hcuiEstimatesApi: HcuiEstimatesApi;

  beforeEach(() => {
    wbsFacade = MockService(WbsFacade, {
      categoryWbsTagId: signal(''),
      customerForestId: signal('customerForestId'),
      wbsNodes: signal([]),
      createNode: jest.fn(),
      createNodeSuccess$: new BehaviorSubject<void>(null),
    }) as WbsFacade;

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      estimateWbsTreeList: signal([]),
    });

    TestBed.configureTestingModule({
      imports: [
        CreateWbsTagComponent,
        ReactiveFormsModule,
        MockDirective(SpinnerDirective),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(SharedUserInterfaceMepSpinnerModule),
      ],
      providers: [
        { provide: WbsFacade, useValue: wbsFacade },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        provideZoneChangeDetection()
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
    it('should close spinner, set onSubmit to false, isCreateWbsTagPopupVisible on false, categoryWbsTagId to empty, currentBreakdown to null and reset newWbsTagForm when popup is closed', () => {
      initComponent();
      const canDestroyPopup = jest.spyOn(component.canDestroyPopup, 'emit');
      const categoryWbsTagIdSpy = jest.spyOn(wbsFacade.categoryWbsTagId, 'set');
      const newWbsTagFormResetSpy = jest.spyOn(component.newWbsTagForm, 'reset');
      component.onSubmit = true;
      component.isBusy = true;

      component.closePopUp();

      expect(component.onSubmit).toBeFalsy();
      expect(component.isBusy).toBeFalsy();
      expect(canDestroyPopup).toHaveBeenCalled();
      expect(categoryWbsTagIdSpy).toHaveBeenCalledWith('');
      expect(newWbsTagFormResetSpy).toHaveBeenCalled();
      expect(component.currentBreakdown).toBeNull();
    });

    it('should close the pop up when a new node is created', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      initComponent();

      const closePopUpSpy = jest.spyOn(component, 'closePopUp');

      (wbsFacade.createNodeSuccess$ as BehaviorSubject<void>).next(null);

      expect(closePopUpSpy).toHaveBeenCalled();
    });
  });
  describe('onShown', () => {
    it('should focus on tagNameInput when onShown is called', () => {
      initComponent();
      component.tagNameInput = { nativeElement: { focus: jest.fn() } };
      const tagNameInputSpy = jest.spyOn(component.tagNameInput.nativeElement, 'focus');

      fixture.detectChanges();
      component.onShown();

      expect(tagNameInputSpy).toHaveBeenCalled();
    });
  });

  describe('onTextChanged', () => {
    it('should set onSubmit to false', () => {
      initComponent();
      component.onSubmit = true;

      component.onTextChanged();

      expect(component.onSubmit).toBeFalsy();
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
    it('should create a new wbs node when form is valid and display spinner', () => {
      initComponent();
      jest.spyOn(Guid, 'create').mockReturnValue({ toString: () => 'mock-guid' } as any);
      component.newWbsTagForm.setValue({ tagName: 'newNode' });
      component.currentBreakdown = { categoryId: 'workBreakdown1', name: 'workBreakdown1' };
      component.onSubmit = false;
      component.isBusy = false;
      const expectedWbsNode: WbsNode = {
        id: 'mock-guid',
        forestId: wbsFacade.customerForestId(),
        treeId: component.currentBreakdown.categoryId,
        deleted: false,
        nodeName: 'newNode',
      };

      component.onSubmitWbsForm();

      expect(wbsFacade.createNode).toHaveBeenCalledWith(expectedWbsNode);
    });

    it('should not create a new wbs node when form is invalid', () => {
      initComponent();
      component.tagNameInput = { nativeElement: { focus: jest.fn() } };
      const tagNameInputSpy = jest.spyOn(component.tagNameInput.nativeElement, 'focus');
      const createNodeSpy = jest.spyOn(wbsFacade, 'createNode');

      component.newWbsTagForm.setValue({ tagName: ' ' });
      component.onSubmit = false;

      component.onSubmitWbsForm();

      expect(tagNameInputSpy).toHaveBeenCalled();
      expect(createNodeSpy).not.toHaveBeenCalled();
    });
  });

  describe('Tag name input validation', () => {
    [null, undefined, ''].forEach((tagName) => {
      it(`should fail validation when tagName is null or empty`, () => {
        initComponent();

        component.newWbsTagForm.patchValue({ tagName: tagName });

        const tagNameErrors = component.newWbsTagForm.get('tagName').errors;
        expect(tagNameErrors).not.toBeNull();
        expect(tagNameErrors.required).toBe(true);
      });
    });

    it(`should fail validation when tagName is whitespace and should set 'required' error to tagName control`, () => {
      initComponent();

      component.newWbsTagForm.patchValue({ tagName: '     ' });

      const tagNameErrors = component.newWbsTagForm.get('tagName').errors;
      expect(tagNameErrors).not.toBeNull();
      expect(tagNameErrors.required).toBe(true);
    });

    it(`should not create a new wbs node when tagName already exists and should set 'existingWbs' error to tagName control`, () => {
      initComponent();

      const allWbsList: WbsNode[] = [
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
        { id: '2', treeId: '1', nodeName: 'Node 2', forestId: 'Forest 2' },
        { id: '3', treeId: '1', nodeName: 'Node 3', forestId: 'Forest 3' },
        { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' },
      ];
      wbsFacade.wbsNodes = signal(allWbsList);
      component.currentBreakdown = { categoryId: '1', name: 'workBreakdown1' };

      component.newWbsTagForm.setValue({ tagName: '   Node 1   ' });

      const tagNameErrors = component.newWbsTagForm.get('tagName').errors;
      expect(tagNameErrors).not.toBeNull();
      expect(tagNameErrors.existingWbs).toBe(true);
    });

    it('should handle case-insensitive comparison for existing tagName', () => {
      initComponent();

      const allWbsList: WbsNode[] = [
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
        { id: '2', treeId: '1', nodeName: 'Node 2', forestId: 'Forest 2' },
        { id: '3', treeId: '1', nodeName: 'Node 3', forestId: 'Forest 3' },
        { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' },
      ];
      wbsFacade.wbsNodes = signal(allWbsList);
      component.currentBreakdown = { categoryId: '1', name: 'workBreakdown1' };

      component.newWbsTagForm.setValue({ tagName: '   NODE 11   ' });

      const tagNameErrors = component.newWbsTagForm.get('tagName').errors;
      expect(tagNameErrors).not.toBeNull();
      expect(tagNameErrors.existingWbs).toBe(true);
    });

  });
});
