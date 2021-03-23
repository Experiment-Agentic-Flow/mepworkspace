import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProcurementListsFacade } from '@hcworkspace/hcui/procurement-lists/data-access';
import { of } from 'rxjs';

import { ProcurementListsComponent } from './procurement-lists.component';

describe('ProcurementListsComponent', () => {
  let component: ProcurementListsComponent;
  let fixture: ComponentFixture<ProcurementListsComponent>;
  let procurementListsFacadeStub: ProcurementListsFacade;

  @Component({ selector: 'mep-procurement-lists-panel', template: '' })
  class ProcurementListsPanelStub {
    @Input() isPanelOpen$;
  }

  procurementListsFacadeStub = <any>{
    openSliderPanel() {},
    closeSliderPanel() {},
    get isPanelOpen$() {
      return of();
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProcurementListsComponent, ProcurementListsPanelStub],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ProcurementListsFacade, useValue: procurementListsFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurementListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('openProcurementListsPanel() should open the purchase order side panel', () => {
    spyOn(procurementListsFacadeStub, 'openSliderPanel');
    component.openProcurementListsPanel();
    expect(procurementListsFacadeStub.openSliderPanel).toHaveBeenCalledTimes(1);
  });

  it('closeProcurementListsPanel() should close the purchase order side panel', () => {
    spyOn(procurementListsFacadeStub, 'closeSliderPanel');
    component.closeProcurementListsPanel();
    expect(procurementListsFacadeStub.closeSliderPanel).toHaveBeenCalledTimes(1);
  });
});
