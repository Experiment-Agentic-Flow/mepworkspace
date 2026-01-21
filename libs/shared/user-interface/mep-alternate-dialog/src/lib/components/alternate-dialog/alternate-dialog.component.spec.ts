import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import {AlternateDialogComponent} from "../alternate-dialog/alternate-dialog.component";

describe('AlternatesDialogComponent', () => {
    let component: AlternateDialogComponent;
    let fixture: ComponentFixture<AlternateDialogComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        declarations: [AlternateDialogComponent],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();

      fixture = TestBed.createComponent(AlternateDialogComponent);
      component = fixture.componentInstance;
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    [
      { value: 'value1', expectedValue: 'value1' },
      { value: undefined, expectedValue: '-' },
      { value: null, expectedValue: '-' }
    ].forEach((testCase) => {
      it('should display the correct value', () => {
        const result = component.displayValue(testCase.value);
        expect(result).toBe(testCase.expectedValue);
      })
    })
});
