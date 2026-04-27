import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing"
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from '../../../test-helper';
import { SecondaryButtonComponent } from "./secondary-button.component"

describe(SecondaryButtonComponent.name, () => {
  let component: SecondaryButtonComponent;
  let fixture: ComponentFixture<SecondaryButtonComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, SecondaryButtonComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SecondaryButtonComponent);
    component = fixture.componentInstance;
    component.id = "sb";
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create with default text', () => {
      fixture.detectChanges();
      expect(component).toBeTruthy();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([`${component.id}Button`])).toEqual([]);
    });
  });
});
