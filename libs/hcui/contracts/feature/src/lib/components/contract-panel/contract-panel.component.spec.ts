import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ContractPanelComponent } from './contract-panel.component';
import { SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';
import { By } from '@angular/platform-browser';
import { Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MockComponent, MockService } from 'ng-mocks';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ContractsService } from '@hcworkspace/hcui/contracts/data-access';
import { EMPTY, of } from 'rxjs';
import { Contract, ContractStatus } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template
      *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
      [ngTemplateOutlet]="contentTemplateRef"
    ></ng-template>
  </ng-container>`,
  providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelMockComponent) }],
})
export class SliderPanelMockComponent extends MockComponent(SliderPanelComponent) {
  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

describe('ContractPanelComponent', () => {
  let component: ContractPanelComponent;
  let fixture: ComponentFixture<ContractPanelComponent>;
  let contractsService: jasmine.SpyObj<ContractsService>;

  beforeEach(async () => {
    const contractsServiceStub = MockService(ContractsService, {
      contractExists: () => EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, TranslocoTestingModule],
      declarations: [ContractPanelComponent, SliderPanelMockComponent, MockComponent(NgSelectComponent)],
      providers: [{ provide: ContractsService, useFactory: () => contractsServiceStub }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ContractPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should show a medium spinner when configured as busy', () => {
    const fixture = TestBed.createComponent(ContractPanelComponent);
    const component = fixture.componentInstance;
    component.showBusy = true;

    fixture.detectChanges();
    const sliderPanel = fixture.debugElement
      .query(By.directive(SliderPanelComponent))
      .injector.get(SliderPanelComponent);

    expect(sliderPanel.showMepBusy).toBeTruthy();
    expect(sliderPanel.mepBusySize).toEqual('medium');
  });

  describe('Panel Open', () => {
    it('should show the panel when the input binding is updated to be opened', () => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      fixture.componentInstance.opened = false;
      fixture.detectChanges();

      fixture.componentInstance.opened = true;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent))
        .componentInstance as SliderPanelComponent;

      expect(sliderPanel.isOpen).toBeTruthy();
    });

    it('should clear the submitted state', () => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      const component = fixture.componentInstance;
      component.hasSubmit = true;
      fixture.detectChanges();

      // Act
      component.onSliderOpened();

      expect(fixture.componentInstance.hasSubmit).toBeFalsy();
    });
  });

  describe('Panel Close', () => {
    it('should close the panel when the input binding is updated to be closed', () => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      fixture.componentInstance.opened = true;
      fixture.detectChanges();

      fixture.componentInstance.opened = false;
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent))
        .componentInstance as SliderPanelComponent;

      expect(sliderPanel.isOpen).toBe(false);
    });

    it('should close the panel when the Cancel button is clicked and update openend state', () => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.panelClosed.emit = jasmine.createSpy('emit');

      // Act
      fixture.debugElement.query(By.css('#cancelContract')).nativeElement.click();
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent))
        .componentInstance as SliderPanelComponent;

      expect(sliderPanel.isOpen).toBeFalsy();
      expect(component.opened).toBeFalsy();
      expect(component.panelClosed.emit).toHaveBeenCalled();
    });

    it('should close the panel when the X button is clicked', () => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.panelClosed.emit = jasmine.createSpy('emit');

      // Act
      fixture.debugElement.query(By.css('#cancelContract')).nativeElement.click();
      fixture.detectChanges();

      const sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent))
        .componentInstance as SliderPanelComponent;
      sliderPanel.close.emit();

      expect(sliderPanel.isOpen).toBeFalsy();
      expect(component.opened).toBeFalsy();
      expect(component.panelClosed.emit).toHaveBeenCalled();
    });
  });

  describe('Contract Form: General', () => {
    describe('Contract ID', () => {
      it('should display placeholder text when empty', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const contractId = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;

        expect(contractId.placeholder).toEqual('en.contracts.contractsPanel.contractIdPlaceholder');
      });

      it('should trim leading and trailing spaces from the contract Id when focusing on value', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.contractId.setValue('  abc  ');
        component.endEditId();

        expect(component.contractId.value).toEqual('abc');
      });
    });

    describe('Contract Name', () => {
      it('should display placeholder text when empty', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const contractName = fixture.debugElement.query(By.css('#contractName')).nativeElement as HTMLInputElement;

        expect(contractName.placeholder).toEqual('en.contracts.contractsPanel.contractNamePlaceholder');
      });
    });

    describe('Contract Description', () => {
      it('should display placeholder text when empty', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const contractDescription = fixture.debugElement.query(By.css('#contractDescription'))
          .nativeElement as HTMLTextAreaElement;

        expect(contractDescription.placeholder).toEqual('en.contracts.contractsPanel.contractDescriptionPlaceholder');
      });
    });

    describe('Contract Status', () => {
      it('should provide the contract status options in the correct order', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();

        const statusSelect = fixture.debugElement.query(By.directive(NgSelectComponent))
          .componentInstance as NgSelectComponent;

        expect(statusSelect.items[0].value).toEqual(ContractStatus.InProgress);
        expect(statusSelect.items[1].value).toEqual(ContractStatus.OnHold);
        expect(statusSelect.items[2].value).toEqual(ContractStatus.Complete);
      });

      it('should translate the provided contract status options', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translateObject = () =>
          <any>{
            complete: 'translated-complete',
            inProgress: 'translated-in-progress',
            onHold: 'translated-on-hold',
          };
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();

        const statusSelect = fixture.debugElement.query(By.directive(NgSelectComponent))
          .componentInstance as NgSelectComponent;

        expect(statusSelect.items[0].text).toEqual('translated-in-progress');
        expect(statusSelect.items[1].text).toEqual('translated-on-hold');
        expect(statusSelect.items[2].text).toEqual('translated-complete');
      });
    });
  });

  describe('Contract Form: Add', () => {
    it('should display the "create contracts" title', () => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      fixture.componentInstance.mode = 'add';
      fixture.detectChanges();

      const contractPanelTitle = fixture.debugElement.query(By.css('#contractPanelTitle'))
        .nativeElement as HTMLHeadingElement;

      expect(contractPanelTitle.textContent).toContain('en.contracts.contractsPanel.createContractTitle');
    });

    describe('Contract ID', () => {
      it('should be displayed as mandatory', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const contractIdLabel = fixture.debugElement.query(By.css('#contractIdLabel'))
          .nativeElement as HTMLLabelElement;

        expect(contractIdLabel.classList.contains('theme-input-required-asterisk')).toBeTruthy();
      });

      it('should be focused when the panel is opened', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();

        const contractId = fixture.debugElement.query(By.css('#contractId'));
        contractId.nativeElement.focus = jasmine.createSpy('focus');

        // Act
        fixture.componentInstance.onSliderOpened();

        expect(contractId.nativeElement.focus).toHaveBeenCalled();
      });

      it('should be empty when the panel is loaded', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const contractId = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;

        expect(contractId.textContent).toBe('');
      });

      it('should display required validation state when the value is cleared', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const contractId = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;

        // Act
        contractId.value = 'contract-id';
        contractId.dispatchEvent(new Event('input'));
        contractId.value = '';
        contractId.dispatchEvent(new Event('input'));
        fixture.detectChanges();
        const requiredLabel = fixture.debugElement.query(By.css('#contractIdRequired'))
          .nativeElement as HTMLLabelElement;

        // Assert
        expect(contractId.classList.contains('ng-invalid')).toBeTruthy();
        expect(requiredLabel).toBeDefined();
      });

      it('should display required validation state when the value is empty and the form is submitted', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const submitContract = fixture.debugElement.query(By.css('#submitContract')).nativeElement as HTMLButtonElement;

        // Act
        submitContract.click();
        fixture.detectChanges();

        // Assert
        const contractIdInput = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;
        const requiredLabel = fixture.debugElement.query(By.css('#contractIdRequired'))
          .nativeElement as HTMLLabelElement;

        expect(contractIdInput.classList.contains('ng-invalid')).toBeTruthy();
        expect(requiredLabel).toBeDefined();
      });

      it('should NOT display required validation state when a value has been inputted and the form is submitted', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const submitContract = fixture.debugElement.query(By.css('#submitContract')).nativeElement as HTMLButtonElement;
        const contractId = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;

        // Act
        contractId.value = 'contract-id';
        contractId.dispatchEvent(new Event('input'));
        submitContract.click();
        fixture.detectChanges();

        // Assert
        const requiredLabel = fixture.debugElement.query(By.css('#contractIdRequired'));

        expect(contractId.classList.contains('ng-invalid')).toBeFalsy();
        expect(requiredLabel).toBeFalsy();
      });

      it('should display duplicate Id validation state when a duplicate Id is entered and the form is submitted', fakeAsync(() => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const submitContract = fixture.debugElement.query(By.css('#submitContract')).nativeElement as HTMLButtonElement;
        const contractId = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;

        contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;
        spyOn(contractsService, 'contractExists').and.returnValue(of(true));

        // Act
        contractId.value = 'contract-id';
        contractId.dispatchEvent(new Event('input'));
        submitContract.click();
        tick(501);
        fixture.detectChanges();

        // Assert
        const contractIdInput = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;
        const duplicateIdLabel = fixture.debugElement.query(By.css('#duplicateContractId'))
          .nativeElement as HTMLLabelElement;

        expect(contractIdInput.classList.contains('ng-invalid')).toBeTruthy();
        expect(duplicateIdLabel).toBeDefined();
      }));

      it('should NOT display duplicate Id validation state when a unique Id is entered and the form is submitted', fakeAsync(() => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const submitContract = fixture.debugElement.query(By.css('#submitContract')).nativeElement as HTMLButtonElement;
        const contractId = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;

        contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;
        spyOn(contractsService, 'contractExists').and.returnValue(of(false));

        // Act
        contractId.value = 'contract-id';
        contractId.dispatchEvent(new Event('input'));
        submitContract.click();
        tick(501);
        fixture.detectChanges();

        // Assert
        const duplicateIdLabel = fixture.debugElement.query(By.css('#duplicateContractId'));

        expect(contractId.classList.contains('ng-invalid')).toBeFalsy();
        expect(duplicateIdLabel).toBeFalsy();
      }));
    });

    describe('Contract Name', () => {
      it('should be empty when the panel is loaded', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const contractName = fixture.debugElement.query(By.css('#contractName')).nativeElement as HTMLInputElement;

        expect(contractName.textContent).toBe('');
      });
    });

    describe('Contract Description', () => {
      it('should be empty when the panel is loaded', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();
        const contractDescription = fixture.debugElement.query(By.css('#contractDescription'))
          .nativeElement as HTMLTextAreaElement;

        expect(contractDescription.textLength).toBe(0);
      });
    });

    describe('Contract Status', () => {
      it('should default to "In Progress" when the panel is loaded', () => {
        const fixture = TestBed.createComponent(ContractPanelComponent);
        fixture.detectChanges();

        expect(fixture.componentInstance.selectedStatus).toEqual(ContractStatus.InProgress);
        expect(fixture.componentInstance.contractForm.get('contractStatus').value).toEqual(ContractStatus.InProgress);
      });
    });
  });

  describe('On Submit', () => {
    it('should emit createContract event when Create button is pressed', fakeAsync(() => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      const component = fixture.componentInstance;
      component.opened = true;

      fixture.detectChanges();

      const contract: Contract = {
        id: undefined,
        contractId: 'testId',
        description: 'testDescription',
        name: 'testName',
        createdDate: undefined,
        status: ContractStatus.Complete,
        currency: undefined,
        industry: undefined,
      };

      const contractIdInput = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;
      contractIdInput.value = contract.contractId;
      contractIdInput.dispatchEvent(new Event('input'));

      const contractDescriptionInput = fixture.debugElement.query(By.css('#contractDescription'))
        .nativeElement as HTMLTextAreaElement;
      contractDescriptionInput.value = contract.description;
      contractDescriptionInput.dispatchEvent(new Event('input'));

      const contractNameInput = fixture.debugElement.query(By.css('#contractName')).nativeElement as HTMLInputElement;
      contractNameInput.value = contract.name;
      contractNameInput.dispatchEvent(new Event('input'));

      component.selectedStatus = ContractStatus.Complete;
      fixture.detectChanges();

      contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;
      spyOn(contractsService, 'contractExists').and.returnValue(of(false));

      spyOn(component.createContract, 'emit');
      tick(501);
      component.onSubmit();
      fixture.detectChanges();

      expect(component.createContract.emit).toHaveBeenCalledWith(contract);
      expect(component.createContract.emit).toHaveBeenCalledTimes(1);
    }));

    it('should emit createContract event when Create button is pressed if no name or description is set', fakeAsync(() => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      const component = fixture.componentInstance;
      component.opened = true;

      fixture.detectChanges();

      const contract: Contract = {
        id: undefined,
        contractId: 'testId',
        description: '',
        name: '',
        createdDate: undefined,
        status: ContractStatus.Complete,
        industry: undefined,
        currency: undefined,
      };

      const contractIdInput = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;
      contractIdInput.value = contract.contractId;
      contractIdInput.dispatchEvent(new Event('input'));

      component.selectedStatus = ContractStatus.Complete;
      fixture.detectChanges();

      contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;
      spyOn(contractsService, 'contractExists').and.returnValue(of(false));

      spyOn(component.createContract, 'emit');
      tick(501);
      component.onSubmit();
      fixture.detectChanges();

      expect(component.createContract.emit).toHaveBeenCalledWith(contract);
      expect(component.createContract.emit).toHaveBeenCalledTimes(1);
    }));

    it('should not emit createContract event when Create button if validation fails', fakeAsync(() => {
      const fixture = TestBed.createComponent(ContractPanelComponent);
      const component = fixture.componentInstance;
      component.opened = true;

      fixture.detectChanges();

      const contract: Contract = {
        id: undefined,
        contractId: 'testId',
        description: '',
        name: '',
        createdDate: undefined,
        status: ContractStatus.Complete,
        industry: undefined,
        currency: undefined,
      };

      const contractIdInput = fixture.debugElement.query(By.css('#contractId')).nativeElement as HTMLInputElement;
      contractIdInput.value = contract.contractId;
      contractIdInput.dispatchEvent(new Event('input'));

      component.selectedStatus = ContractStatus.Complete;
      fixture.detectChanges();

      contractsService = TestBed.inject(ContractsService) as jasmine.SpyObj<ContractsService>;
      spyOn(contractsService, 'contractExists').and.returnValue(of(true));

      spyOn(component.createContract, 'emit');
      tick(501);
      component.onSubmit();
      fixture.detectChanges();

      expect(component.createContract.emit).toHaveBeenCalledTimes(0);
    }));

    it('should close the slider when the form is submitted', () => {
      fixture = TestBed.createComponent(ContractPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.onSubmit();

      expect(component.opened).toBeFalsy();
    });
  });
});
