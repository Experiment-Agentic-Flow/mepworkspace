import { using } from 'jasmine-test-cases';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DirectCostsFacade } from '@hcworkspace/hcui/direct-costs/data-access';
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { DirectCostsComponent } from './direct-costs.component';

describe('DirectCostsComponent', () => {
  let component: DirectCostsComponent;
  let fixture: ComponentFixture<DirectCostsComponent>;

  const directCostsFacadeStub = <any>{
    isPanelOpened$: of(false),
    togglePanel() {},
  };

  @Component({ selector: 'mep-direct-costs-panel', template: '' })
  class DirectCostsPanelStub {
    @Input() isPanelOpened = false;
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
  });
});
