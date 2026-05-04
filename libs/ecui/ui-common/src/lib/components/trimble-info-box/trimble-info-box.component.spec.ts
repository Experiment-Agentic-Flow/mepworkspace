import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';
import { TrimbleInfoBoxComponent } from './trimble-info-box.component';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

describe('TrimbleInfoBoxComponent', () => {

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TrimbleInfoBoxComponent, TrimbleInfoBoxComponent,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  describe('visible', () => {
    it('should only display the info box while being flagged to be visible', () => {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      let infoBox = fixture.nativeElement.querySelector('.info-box');
      expect(infoBox).not.toBeNull();

      fixture.componentInstance.visible = false;
      fixture.detectChanges();
      infoBox = fixture.nativeElement.querySelector('.info-box');

      expect(infoBox).toBeNull();
    });
  });

  describe('headerText', () => {
    it('should customise the header text', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.componentInstance.headerText = 'header text';
      fixture.detectChanges();

      const headerTextElement = fixture.debugElement.nativeElement.querySelector("[data-test='header-text']");
      expect(headerTextElement.innerHTML).toBe('header text');
    });
  });

  describe('isExpanded$', () => {
    it('should only display the show details link while the details are collapsed', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      let showDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='show-details']");
      expect(showDetailsLink).not.toBeNull();

      showDetailsLink.click();
      fixture.detectChanges();
      showDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='show-details']");
      expect(showDetailsLink).toBeNull();
    });

    it('should only display a hide details link while the details are visible', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      const showDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='show-details']");
      showDetailsLink.click();
      fixture.detectChanges();

      let hideDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='hide-details']");
      expect(hideDetailsLink).not.toBeNull();

      hideDetailsLink.click();
      fixture.detectChanges();
      hideDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='hide-details']");

      expect(hideDetailsLink).toBeNull();
    });

    it('should apply the expanded class when the box is expanded', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.isExpanded$ = new BehaviorSubject(true);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      const box = fixture.debugElement.query(By.css('.info-box'));
      expect(box.classes['info-box-expanded']).toBeTruthy();
    });
  });

  describe('boxType', () => {
    it('should apply the default stripe class by when the box type is not set', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      const box = fixture.debugElement.query(By.css('.info-box'));
      expect(box.classes['info-box-stripe-default']).toBeTruthy();
    });

    it('should apply the default stripe class when the box type is set to info', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.boxType = 'info'
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      const box = fixture.debugElement.query(By.css('.info-box'));
      expect(box.classes['info-box-stripe-default']).toBeTruthy();
    });

    it('should apply the warning stripe class when the box type is set to warning', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.boxType = 'warning'
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      const box = fixture.debugElement.query(By.css('.info-box'));
      expect(box.classes['info-box-stripe-warning']).toBeTruthy();
    });

    it('should apply the error stripe class when the box type is set to error', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.boxType = 'error'
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      const box = fixture.debugElement.query(By.css('.info-box'));
      expect(box.classes['info-box-stripe-error']).toBeTruthy();
    });
  });

});
