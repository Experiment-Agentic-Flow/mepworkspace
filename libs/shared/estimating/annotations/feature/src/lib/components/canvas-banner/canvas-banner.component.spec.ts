import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockModule } from 'ng-mocks';

import { CanvasBannerComponent } from './canvas-banner.component';

describe('CanvasBannerComponent', () => {
  let component: CanvasBannerComponent;
  let fixture: ComponentFixture<CanvasBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CanvasBannerComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCloseButtonClicked should emit up', () => {
    spyOn(component.closeButtonClicked, 'emit');

    component.onCloseButtonClicked();

    expect(component.closeButtonClicked.emit).toHaveBeenCalled();
  })
});
