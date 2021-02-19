import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SummaryHeaderComponent } from './summary-header.component';

describe('SummaryHeaderComponent', () => {
  let component: SummaryHeaderComponent;
  let fixture: ComponentFixture<SummaryHeaderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryHeaderComponent]
    })
      .compileComponents();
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

  describe('Action button', () => {
    it('Should visible Action button based on Input()', () => {
      component.showDownloadBomButton = true;
      fixture.detectChanges();
      const buttonVisible = fixture.debugElement.query(By.css('#download-bom-button-action'));
      expect(buttonVisible).toBeTruthy();

      component.showDownloadBomButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#download-bom-button-action'))).toBeNull();
    });

    it('Should enable/disable Action button based on Input()', () => {
      component.showDownloadBomButton = true;
      component.disableDownloadBomButton = true;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#download-bom-button-action')).nativeElement.disabled).toBeTruthy();

      component.disableDownloadBomButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#download-bom-button-action')).nativeElement.disabled).toBeFalsy();
    });

    it('Should emit an event on onActionTriggered()', () => {
      component.showDownloadBomButton = true;
      component.disableDownloadBomButton = true;
      fixture.detectChanges();
      spyOn(component.downloadBomTriggered,'emit');
      component.onDownloadBom();
      expect(component.downloadBomTriggered.emit).toHaveBeenCalled();
    });
  });

});
