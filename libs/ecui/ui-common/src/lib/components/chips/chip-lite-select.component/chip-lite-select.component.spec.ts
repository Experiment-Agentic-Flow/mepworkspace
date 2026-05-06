import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChipLiteSelectComponent } from './chip-lite-select.component';

describe('ChipLiteSelectComponent', () => {
  let component: ChipLiteSelectComponent;
  let fixture: ComponentFixture<ChipLiteSelectComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [ChipLiteSelectComponent, FormsModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipLiteSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('toggleSelected', () => {
    it('should toggle isSelected and emit selected event', () => {
      expect(component.isSelected).toBeFalsy();
      const spy = jest.spyOn(component.selected, 'emit');
      component.toggleSelected();
      expect(component.isSelected).toBeTruthy();
      expect(spy).toHaveBeenCalled();
    });
  });

});
