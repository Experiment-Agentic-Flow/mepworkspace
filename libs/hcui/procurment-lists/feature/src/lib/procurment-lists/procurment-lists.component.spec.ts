import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProcurmentListsFacade } from '@hcworkspace/hcui/procurment-lists/data-access';
import { of } from 'rxjs';

import { ProcurmentListsComponent } from './procurment-lists.component';

describe('ProcurmentListsComponent', () => {
  let component: ProcurmentListsComponent;
  let fixture: ComponentFixture<ProcurmentListsComponent>;
  let procurmentListsFacadeStub: ProcurmentListsFacade;

  @Component({ selector: 'mep-procurment-lists-panel', template: '' })
  class ProcurmentListsPanelStub {
    @Input() isPanelOpen$;
  }

  procurmentListsFacadeStub = <any>{
    openSliderPanel() {},
    closeSliderPanel() {},
    get isPanelOpen$() {
      return of();
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProcurmentListsComponent, ProcurmentListsPanelStub],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ProcurmentListsFacade, useValue: procurmentListsFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurmentListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('isPanelOpen$ should be loaded on component init', () => {
    spyOnProperty(procurmentListsFacadeStub, 'isPanelOpen$').and.returnValue(of(true));

    fixture.detectChanges();
    let isPanelOpenResult;
    component.isPanelOpen$.subscribe((ipo) => (isPanelOpenResult = ipo));

    expect(isPanelOpenResult).toEqual(true);
  });

  it('openProcurmentListsPanel() should open the purchase order side panel', () => {
    spyOn(procurmentListsFacadeStub, 'openSliderPanel');
    component.openProcurmentListsPanel();
    expect(procurmentListsFacadeStub.openSliderPanel).toHaveBeenCalledTimes(1);
  });

  it('closeProcurmentListsPanel() should close the purchase order side panel', () => {
    spyOn(procurmentListsFacadeStub, 'closeSliderPanel');
    component.closeProcurmentListsPanel();
    expect(procurmentListsFacadeStub.closeSliderPanel).toHaveBeenCalledTimes(1);
  });
});
