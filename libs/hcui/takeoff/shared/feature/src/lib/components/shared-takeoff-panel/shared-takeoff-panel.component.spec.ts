import { fakeAsync, TestBed, waitForAsync } from '@angular/core/testing';
import { SharedTakeoffPanelComponent } from './shared-takeoff-panel.component';
import {  EMPTY, of } from 'rxjs';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { Component, Directive, Input } from '@angular/core';
import { SharedTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';

describe('HvacTakeoffComponent', () => {
  const sharedTakeoffPanelFacade = MockService(SharedTakeoffPanelFacade, {
    isTakeoffPanelOpen$: of(true)
  });
  

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        SharedTakeoffPanelComponent, 
        SliderPanelTestDoubleComponent
      ],
      providers: [       
        { provide: SharedTakeoffPanelFacade, useFactory: () => sharedTakeoffPanelFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(SharedTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade,'takeoffPanelClosed').and.returnValue();     
    });
    
    it('should set the takeoff panel to closed when initialised', () => {
      const fixture = TestBed.createComponent(SharedTakeoffPanelComponent);
      fixture.detectChanges();

      expect(sharedTakeoffPanelFacade.takeoffPanelClosed).toHaveBeenCalled();
    });
  });

  describe('Constructor', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade,'takeoffPanelClosed').and.returnValue();     
    });
    
    it('should set the takeoff panel to closed when initialised', () => {
      const fixture = TestBed.createComponent(SharedTakeoffPanelComponent);
      fixture.detectChanges();

      expect(sharedTakeoffPanelFacade.takeoffPanelClosed).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should subscribe to the status of if the panel should be open or closed', () => {
      const fixture = TestBed.createComponent(SharedTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = false;
      fixture.detectChanges();

      expect(component.isOpen).toEqual(true);
    });
  });

  describe('onPanelCloseClicked', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade,'takeoffPanelClosed').and.returnValue();     
    });
    it('should close the panel and stop the busy indicator and set the panel to closed in state', () => {
      const fixture = TestBed.createComponent(SharedTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.showBusy = true;

      component.onPanelCloseClicked();

      expect(component.isOpen).toEqual(false);
      expect(component.showBusy).toEqual(false);
      expect(sharedTakeoffPanelFacade.takeoffPanelClosed).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {
    beforeEach(() => {
      spyOn(sharedTakeoffPanelFacade,'takeoffPanelClosed').and.returnValue();     
    });
    it('should close the panel and stop the busy indicator and set the panel to closed in state and emit cancel clicked event', () => {
      const fixture = TestBed.createComponent(SharedTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      component.showBusy = true;
      spyOn(component.cancelClicked, 'emit');

      component.onCancelButtonClicked();

      expect(component.isOpen).toEqual(false);
      expect(component.showBusy).toEqual(false);
      expect(sharedTakeoffPanelFacade.takeoffPanelClosed).toHaveBeenCalled();
      expect(component.cancelClicked.emit).toHaveBeenCalled();
    });
  });

  describe('Commit button pressed', () => {
    it('should call onCommit', () => {
      const fixture = TestBed.createComponent(SharedTakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component,'onCommit');
      fixture.detectChanges();
      component.isOpen = true;
      component.showBusy = false;
      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      submitButton.click();

      expect(component.onCommit).toHaveBeenCalled();
    });
  });

  describe('Cancel button pressed', () => {
    it('should call onCancelButtonClicked', () => {
      const fixture = TestBed.createComponent(SharedTakeoffPanelComponent);
      const component = fixture.componentInstance;
      spyOn(component,'onCancelButtonClicked');
      fixture.detectChanges();
      component.isOpen = true;
      component.showBusy = false;
      const cancelButton = fixture.debugElement.query(By.css('#cancelButton')).nativeElement as HTMLButtonElement;

      cancelButton.click();

      expect(component.onCancelButtonClicked).toHaveBeenCalled();
    });
  });
   
});