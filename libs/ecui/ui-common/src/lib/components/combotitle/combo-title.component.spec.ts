import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { ComboTitleComponent } from "./combo-title.component";

describe(ComboTitleComponent.name, () => {
    let component: ComboTitleComponent;
    let fixture: ComponentFixture<ComboTitleComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
        imports: [ComboTitleComponent],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    });

    beforeEach(() => {
      fixture = TestBed.createComponent(ComboTitleComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    describe('component creation', () => {
      it('should create', () => {
        expect(component).toBeTruthy();
        expect(component.canSearch).toBeTruthy();
        expect(component.canWrite).toBeFalsy();
      });
    });
});
