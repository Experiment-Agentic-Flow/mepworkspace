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
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        TrimbleInfoBoxComponent,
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

  describe('visibility', () => {
    it('should show the info box when visible is true and hide it when visible is false', () => {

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

  describe('header text display', () => {
    it('should display the provided header text when headerText input is set', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.componentInstance.headerText = 'header text';
      fixture.detectChanges();

      const headerTextElement = fixture.debugElement.nativeElement.querySelector("[data-test='header-text']");
      expect(headerTextElement.textContent.trim()).toBe('header text');
    });
  });

  describe('expandable details', () => {
    it('should hide the show details link when details are expanded', ()=> {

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

    it('should show the hide details link when expanded and hide it when collapsed again', ()=> {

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

  describe('box type styling', () => {
    it('should apply the default stripe class when the box type is not set', ()=> {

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
