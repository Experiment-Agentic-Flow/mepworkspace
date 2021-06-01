import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DirectCostsPanelComponent } from './direct-costs-panel.component';
import { MockComponent } from 'ng-mocks';
import { SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';
import { ReactiveFormsModule } from '@angular/forms';
import { Category, DirectCost, Status } from '@hcworkspace/hcui/direct-costs/data-access';
import { using } from 'jasmine-test-cases';
import { ReplaySubject } from 'rxjs';
import { StateService } from '../application-services/state.service';

describe('DirectCostsPanelComponent', () => {
  let component: DirectCostsPanelComponent;
  let fixture: ComponentFixture<DirectCostsPanelComponent>;
  let currencySymbolSubject: ReplaySubject<string>;

  const directCost: DirectCost = {
    id: '',
    category: null,
    description: '',
    status: Status.NonApproved,
    total: null,
    quantity: null,
    cost: null,
    contractId: '',
  };

  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
    };

    TestBed.configureTestingModule({
      declarations: [DirectCostsPanelComponent, MockComponent(SliderPanelComponent)],
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should provide currency to Direct Costs side panel', () => {
    currencySymbolSubject.next('$e');
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;

    expect(component.currencySymbol).toEqual('$e');
  });

  it('should emit an event which indicates closing of the Direct Costs side panel', () => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const closeDirectCostsPanelSpy = spyOn(component.closeDirectCostsPanel, 'emit');

    component.onClosePanel();

    expect(closeDirectCostsPanelSpy).toHaveBeenCalledWith('close');
  });

  describe('Getters', () => {
    it('shoud return the correct status value from the enum', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.status.Approved).toEqual(Status.Approved);
    });
  });

  describe('onSubmit', () => {
    it('should set isFormSubmitted to true when submit button is pressed', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSubmit();

      expect(component.isFormSubmitted).toEqual(true);
    });

    it('should not reinitialize form and set isFormSubmitted to false when the form is invalid', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const initFormSpy = spyOn(component, 'initForm');

      component.onSubmit();

      expect(initFormSpy).not.toHaveBeenCalled();
      expect(component.isFormSubmitted).toEqual(true);
    });

    it('should reinitialize form and set isFormSubmitted to false when the form is valid', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const initFormSpy = spyOn(component, 'initForm');
      component.directCostsForm.controls['category'].setValue(Category.GeneralExpenses);
      component.directCostsForm.controls['description'].setValue('description');

      component.onSubmit();

      expect(initFormSpy).toHaveBeenCalled();
      expect(component.isFormSubmitted).toEqual(false);
    });

    it('should emit saveDirectCost event when Create button is pressed ', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.directCostsForm.controls['category'].setValue(Category.GeneralExpenses);
      component.directCostsForm.controls['description'].setValue('description');
      spyOn(component.saveDirectCost, 'emit');

      component.onSubmit();

      expect(component.saveDirectCost.emit).toHaveBeenCalledTimes(1);
    });

    it('getFormValue should return the value in the form when there is a value filled', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const directCost = {
        id: '',
        description: 'test',
      };
      component.directCostsForm.patchValue(directCost);
      const result = component.getFormValue('description');

      expect(result).toEqual('test');
    });

    it('getFormValue should return 0 when form control has 0 value', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const directCost = {
        id: '',
        quantity: 0,
      };
      component.directCostsForm.patchValue(directCost);
      const result = component.getFormValue('quantity');

      expect(result).toEqual(0);
    });

    using
      .cases([null], [undefined])
      .it('getFormValue should return empty string when the value is invalid', (value) => {
        fixture = TestBed.createComponent(DirectCostsPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        const directCost = {
          id: '',
          description: value,
        };
        component.directCostsForm.patchValue(directCost);
        const result = component.getFormValue('description');

        expect(result).toEqual('');
      });
  });

  it('should set isFormSubmitted to false and replace changed properties in directCostsForm when side panel is opened', () => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const expectedDescription = 'updatedDescription';
    directCost.description = 'updatedDescription';
    component.selectedDirectCost = directCost;

    component.onOpenPanel();

    expect(component.isFormSubmitted).toEqual(false);
    expect(component.directCostsForm.controls['description'].value).toEqual(expectedDescription);
  });

  it('should call onOpenPanel when selectedDirectCost is changed and isPanelOpened is true', () => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const onOpenPanel = spyOn(component, 'onOpenPanel');
    component.isPanelOpened = true;
    directCost.description = 'updatedDescription';
    component.selectedDirectCost = directCost;

    expect(onOpenPanel).toHaveBeenCalled();
  });

  describe('Direct Costs form warnings', () => {
    using
      .cases([''], [null], [undefined])
      .it('should show warning when category is empty, null or undefined and submit button is pressed', (category) => {
        fixture = TestBed.createComponent(DirectCostsPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        component.directCostsForm.controls['category'].setValue(category);
        component.isFormSubmitted = true;

        expect(component.directCostsForm.controls['category'].invalid).toBe(true);
        expect(component.showWarningForRequiredCategory).toBe(true);
      });

    using
      .cases([''], [null], [undefined])
      .it(
        'should show warning when description is empty, null or undefined and submit button is pressed',
        (description) => {
          fixture = TestBed.createComponent(DirectCostsPanelComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          component.directCostsForm.controls['description'].setValue(description);
          component.isFormSubmitted = true;

          expect(component.directCostsForm.controls['description'].invalid).toBe(true);
          expect(component.showWarningForRequiredDescription).toBe(true);
        }
      );

    using
      .cases([''], [null], [undefined])
      .it(
        'should show warning when quantity is empty, null or undefined and status value is Approved and submit button is pressed',
        (quantity) => {
          fixture = TestBed.createComponent(DirectCostsPanelComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          component.directCostsForm.controls['quantity'].setValue(quantity);
          const newStatus = { key: Status.Approved, name: 'Approved' };

          component.onStatusChanged(newStatus);
          component.isFormSubmitted = true;

          expect(component.directCostsForm.controls['quantity'].invalid).toBe(true);
          expect(component.showWarningForRequiredQuantity).toBe(true);
        }
      );

    using
      .cases([''], [null], [undefined])
      .it(
        'should show warning when cost is empty, null or undefined and status value is Approved and submit button is pressed',
        (cost) => {
          fixture = TestBed.createComponent(DirectCostsPanelComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          component.directCostsForm.controls['cost'].setValue(cost);
          const newStatus = { key: Status.Approved, name: 'Approved' };

          component.onStatusChanged(newStatus);
          component.isFormSubmitted = true;

          expect(component.directCostsForm.controls['cost'].invalid).toBe(true);
          expect(component.showWarningForRequiredCost).toBe(true);
        }
      );

    using
      .cases([''], [null], [undefined])
      .it(
        'should not show warning when quantity is empty, null or undefined and status value is Non Approved and submit button is pressed',
        (quantity) => {
          fixture = TestBed.createComponent(DirectCostsPanelComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          component.directCostsForm.controls['quantity'].setValue(quantity);
          const newStatus = { key: Status.NonApproved, name: 'Non approved' };

          component.onStatusChanged(newStatus);
          component.isFormSubmitted = true;

          expect(component.directCostsForm.controls['quantity'].invalid).toBe(false);
          expect(component.showWarningForRequiredQuantity).toBe(false);
        }
      );

    using
      .cases([''], [null], [undefined])
      .it(
        'should not show warning when cost is empty, null or undefined and status value is Non Approved and submit button is pressed',
        (cost) => {
          fixture = TestBed.createComponent(DirectCostsPanelComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();
          component.directCostsForm.controls['cost'].setValue(cost);
          const newStatus = { key: Status.NonApproved, name: 'Non approved' };

          component.onStatusChanged(newStatus);
          component.isFormSubmitted = true;

          expect(component.directCostsForm.controls['cost'].invalid).toBe(false);
          expect(component.showWarningForRequiredCost).toBe(false);
        }
      );
  });

  describe('Direct Costs form values changes', () => {
    it('should call calculateTotal() if the quantity value is changed', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const newQuantity = 10;
      const calculateTotalSpy = spyOn(component, 'calculateTotal');

      component.onQuantityChanged(newQuantity);

      expect(calculateTotalSpy).toHaveBeenCalled();
    });

    it('should call calculateTotal() if the cost value is changed', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const newCost = 10;
      const calculateTotalSpy = spyOn(component, 'calculateTotal');

      component.onCostChanged(newCost);

      expect(calculateTotalSpy).toHaveBeenCalled();
    });

    it('should update the currentStatus and set the value of status in directCostsForm if the status value is changed', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const newStatus = { key: Status.NonApproved, name: 'Non approved' };

      component.onStatusChanged(newStatus);

      expect(component.currentStatus).toEqual(newStatus);
      expect(component.directCostsForm.controls['status'].value).toEqual(newStatus.key);
    });
  });

  describe('Total value calculations', () => {
    it('should emit calculateTotal event when quantity or cost changes and is not null', () => {
      fixture = TestBed.createComponent(DirectCostsPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.quantity = 5;
      component.cost = 2;
      spyOn(component.calculateTotalCost, 'emit');

      component.calculateTotal();

      expect(component.calculateTotalCost.emit).toHaveBeenCalledWith({ quantity: 5, cost: 2 });
    });
  });

  it('should not emit calculateTotal event when quantity or cost changes and one of them is null', () => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.quantity = null;
    component.cost = 2;
    spyOn(component.calculateTotalCost, 'emit');

    component.calculateTotal();

    expect(component.calculateTotalCost.emit).not.toHaveBeenCalled();
  });
});
