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
    it('should open', () => {
      spyOn(directCostsFacadeStub, 'togglePanel');
      component.onOpenDirectCostsPanel();
      expect(directCostsFacadeStub.togglePanel).toHaveBeenCalledWith(true);
    });

    it('should close', () => {
      spyOn(directCostsFacadeStub, 'togglePanel');
      component.onCloseDirectCostsPanel();
      expect(directCostsFacadeStub.togglePanel).toHaveBeenCalledWith(false);
    });
  });
});
