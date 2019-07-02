import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { TrimbleInfoBoxComponent } from './trimble-info-box.component';


describe('TrimbleInfoBoxComponent', () => {

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [ TrimbleInfoBoxComponent, TrimbleInfoBoxComponent ],
      providers: []
    })
    .compileComponents();
  }));

  describe('template', () => {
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

    it('should customise the header text', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.componentInstance.headerText = 'header text';
      fixture.detectChanges();

      const headerTextElement = fixture.debugElement.nativeElement.querySelector("[data-test='info-header-text']");
      expect(headerTextElement.innerHTML).toBe('header text');
    });

    it('should customise the action link text', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.componentInstance.actionText = 'action text';
      fixture.componentInstance.isExpanded$ = <any>of(true);
      fixture.detectChanges();

      const actionLink = fixture.debugElement.nativeElement.querySelector("[data-test='action-link']");
      expect(actionLink.innerHTML).toBe('action text');
    });

    it('should only display the show details link while the details are collapsed', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      let showDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='show-details-link']");
      expect(showDetailsLink).not.toBeNull();

      showDetailsLink.click();
      fixture.detectChanges();
      showDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='show-details-link']");
      expect(showDetailsLink).toBeNull();
    });

    it('should only display a hide details link while the details are visible', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      const showDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='show-details-link']");
      showDetailsLink.click();
      fixture.detectChanges();
      
      let hideDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='hide-details-link']");
      expect(hideDetailsLink).not.toBeNull();

      hideDetailsLink.click();
      fixture.detectChanges();
      hideDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='hide-details-link']");

      expect(hideDetailsLink).toBeNull();
    });

    it('should emit an action clicked event when the action link has been clicked', ()=> {

      const fixture: ComponentFixture<TrimbleInfoBoxComponent> = TestBed.createComponent(TrimbleInfoBoxComponent);
      fixture.componentInstance.visible = true;
      fixture.detectChanges();

      const showDetailsLink = fixture.debugElement.nativeElement.querySelector("[data-test='show-details-link']");
      showDetailsLink.click();
      fixture.detectChanges();

      const emits = [];
      fixture.componentInstance.actionClicked.subscribe(() => emits.push('emitted'));

      const actionLink = fixture.debugElement.nativeElement.querySelector("[data-test='action-link']");
      actionLink.click();

      expect(emits.length).toBe(1);

    });
  });
});