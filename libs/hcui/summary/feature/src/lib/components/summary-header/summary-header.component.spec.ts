import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { SummaryHeaderComponent } from './summary-header.component';

describe('SummaryHeaderComponent', () => {
  let component: SummaryHeaderComponent;
  let fixture: ComponentFixture<SummaryHeaderComponent>;
  const router: Router = <any>{
    navigate() {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryHeaderComponent],
      providers: [{ provide: Router, useFactory: () => router }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SummaryHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryHeaderComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Download BOM button', () => {
    it('Should visible Download BOM button based on Input()', () => {
      component.showDownloadBomButton = true;
      fixture.detectChanges();
      const buttonVisible = fixture.debugElement.query(By.css('#download-bom-button-action'));
      expect(buttonVisible).toBeTruthy();

      component.showDownloadBomButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#download-bom-button-action'))).toBeNull();
    });

    it('Should enable/disable Download BOM button based on Input()', () => {
      component.showDownloadBomButton = true;
      component.disableDownloadBomButton = true;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#download-bom-button-action')).nativeElement.disabled).toBeTruthy();

      component.disableDownloadBomButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#download-bom-button-action')).nativeElement.disabled).toBeFalsy();
    });

    it('Should emit an event downloadBomTriggered on onDownloadBom()', () => {
      component.showDownloadBomButton = true;
      component.disableDownloadBomButton = true;
      fixture.detectChanges();
      spyOn(component.downloadBomTriggered, 'emit');
      component.onDownloadBom();
      expect(component.downloadBomTriggered.emit).toHaveBeenCalled();
    });
  });

  describe('Send for Quote button', () => {
    it('Should visible SendQuote button based on Input()', () => {
      component.showSendQuoteButton = true;
      fixture.detectChanges();
      const buttonVisible = fixture.debugElement.query(By.css('#send-quote-button-action'));
      expect(buttonVisible).toBeTruthy();

      component.showSendQuoteButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#send-quote-button-action'))).toBeNull();
    });

    it('Should enable/disable SendQuote button based on Input()', () => {
      component.showSendQuoteButton = true;
      component.disableSendQuoteButton = true;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#send-quote-button-action')).nativeElement.disabled).toBeTruthy();

      component.disableSendQuoteButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#send-quote-button-action')).nativeElement.disabled).toBeFalsy();
    });

    it('Should emit an event sendQuoteTriggered on onSendQuote()', () => {
      component.showSendQuoteButton = true;
      component.disableSendQuoteButton = true;
      fixture.detectChanges();
      spyOn(component.sendQuoteTriggered, 'emit');
      component.onSendQuote();
      expect(component.sendQuoteTriggered.emit).toHaveBeenCalled();
    });
  });

  describe('Get price button', () => {
    it('Should be visible based on Input()', () => {
      component.showGetPriceButton = true;
      fixture.detectChanges();
      const buttonVisible = fixture.debugElement.query(By.css('#get-price-button-action'));
      expect(buttonVisible).toBeTruthy();

      component.showGetPriceButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#get-price-button-action'))).toBeNull();
    });

    it('Should enable/disable based on Input()', () => {
      component.showGetPriceButton = true;
      component.disableGetPriceButton = true;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#get-price-button-action')).nativeElement.disabled).toBeTruthy();

      component.disableGetPriceButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#get-price-button-action')).nativeElement.disabled).toBeFalsy();
    });

    it('Should navigate to pricing on onGetPrice()', () => {
      component.showSendQuoteButton = true;
      component.disableSendQuoteButton = true;
      fixture.detectChanges();
      spyOn(router, 'navigate');

      component.onGetPrice();
      expect(router.navigate).toHaveBeenCalledWith(['/summary/pricing']);
    });
  });
});
