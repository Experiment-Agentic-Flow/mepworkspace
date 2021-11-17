import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoCountToastComponent } from './autocount-toast.component';

describe('AutocountToastComponent', () => {
  let component: AutoCountToastComponent;
  let fixture: ComponentFixture<AutoCountToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutoCountToastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onPanelClosed', () => {
    it('should emit autoCountToastCancelled', () => {
      const autoCountToastCancelledSpy = spyOn(component.autoCountToastCancelled, 'emit');
      component.onToastClosed();
      fixture.detectChanges();
      expect(autoCountToastCancelledSpy).toHaveBeenCalled();
    });
  });
});
