import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { UiCommonComponent } from './ui-common.component';
import { TrimbleButtonComponent } from '../../components/trimble-button/trimble-button.component';

describe('UiCommonComponent', () => {
  let component: UiCommonComponent;
  let fixture: ComponentFixture<UiCommonComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [UiCommonComponent, TrimbleButtonComponent],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(UiCommonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call console.log with "Button clicked" on btnEventHandler call', () => {
    const consoleSpy = spyOn(console, 'log');
    component.btnEventHandler(null);

    expect(consoleSpy).toHaveBeenCalledWith('Button clicked');
  });
});
