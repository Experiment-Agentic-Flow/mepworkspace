import { Component, provideZoneChangeDetection } from '@angular/core';
import { IntervalUtils } from './interval-utils';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';

describe('IntervalUtils', () => {
  describe('intervalUntilDestroyed', () => {
    it('should call the callback function every intervalMs milliseconds until the component is destroyed', fakeAsync(() => {
      const callback = jest.fn();

      @Component({
  standalone: false
})
      class TestComponent {
        constructor(intervalUtils: IntervalUtils) {
          intervalUtils.intervalUntilDestroyed(callback, 100);
        }
      }

      const fixture = TestBed.createComponent(TestComponent);
      fixture.detectChanges();

      tick(100);
      expect(callback).toHaveBeenCalledTimes(1);

      tick(100);
      expect(callback).toHaveBeenCalledTimes(2);

      tick(100);
      expect(callback).toHaveBeenCalledTimes(3);

      fixture.destroy();
      tick(100);
      expect(callback).toHaveBeenCalledTimes(3);
    }));
  });
});
