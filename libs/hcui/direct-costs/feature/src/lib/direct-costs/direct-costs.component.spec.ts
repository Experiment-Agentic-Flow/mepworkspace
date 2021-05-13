import { using } from 'jasmine-test-cases';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Category, DirectCost, DirectCostsFacade, Status } from '@hcworkspace/hcui/direct-costs/data-access';
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { DirectCostsComponent } from './direct-costs.component';

describe('DirectCostsComponent', () => {
  let component: DirectCostsComponent;
  let fixture: ComponentFixture<DirectCostsComponent>;

  const directCostsFacadeStub = <any>{
    isPanelOpened$: of(false),
    togglePanel() {},
    saveDirectCost() {},
  };

  @Component({ selector: 'mep-direct-costs-panel', template: '' })
  class DirectCostsPanelStub {
    @Input() isPanelOpened = false;
    @Input() selectedDirectCost;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DirectCostsComponent, DirectCostsPanelStub],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: DirectCostsFacade, useFactory: () => directCostsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectCostsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Direct Costs side panel', () => {
    using.cases([true, false]).it('should open or close the Direct Costs side panel', (isPanelOpened: boolean) => {
      spyOn(directCostsFacadeStub, 'togglePanel');
      component.onToggleDirectCostsPanel(isPanelOpened);
      expect(directCostsFacadeStub.togglePanel).toHaveBeenCalledWith(true);
    });

    const testCases = [
      {
        action: 'set',
        expected: {
          id: '',
          category: null,
          description: '',
          status: Status.NonApproved,
          total: null,
          quantity: null,
          cost: null,
          contractId: '',
        },
        panelState: 'opened',
        panelOpened: true,
      },
      { action: 'not set', expected: undefined, panelState: 'closed', panelOpened: false },
    ];

    testCases.forEach((testData) => {
      it(`should ${testData.action} the selectedDirectCost to empty values when the Direct Costs side panel is ${testData.panelState}`, () => {
        const expectedSelectedDirectCost = testData.expected;

        component.onToggleDirectCostsPanel(testData.panelOpened);

        expect(component.selectedDirectCost).toEqual(expectedSelectedDirectCost);
      });
    });
  });

  describe('Direct Cost saving', () => {
    it('should save the direct cost onSaveDirectCost', () => {
      const directCost: DirectCost = {
        id: '111',
        status: Status.Approved,
        category: Category.GeneralExpenses,
        description: 'Description of the Direct Cost  1',
        creationDate: new Date('2021-01-25T06:28:18.000Z'),
        approvedDate: new Date('2021-01-25T08:28:18.000Z'),
        quantity: 1,
        cost: 2,
        total: 2,
        contractId: 'contractId1',
      };
      const spy = spyOn(directCostsFacadeStub, 'saveDirectCost');

      component.onSaveDirectCost(directCost);

      expect(spy).toHaveBeenCalledWith(directCost);
    });
  });
});
