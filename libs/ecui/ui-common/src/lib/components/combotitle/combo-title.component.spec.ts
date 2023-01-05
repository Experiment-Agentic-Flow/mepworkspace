import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { ComboTitleComponent } from "./combo-title.component";

describe(ComboTitleComponent.name, () => {
    let component: ComboTitleComponent;
    let fixture: ComponentFixture<ComboTitleComponent>;
  
    beforeEach(async() => {
      await TestBed.configureTestingModule({
        declarations: [ComboTitleComponent]
      }).compileComponents();
    });
  
    beforeEach(() => {
      fixture = TestBed.createComponent(ComboTitleComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component.canSearch).toBeTruthy();
      expect(component.canWrite).toBeFalsy();
    });
});