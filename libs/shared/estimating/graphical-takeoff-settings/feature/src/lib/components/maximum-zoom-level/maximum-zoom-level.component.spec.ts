import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  DxSliderTestDoubleComponent,
  DxoTooltipTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MaximumZoomLevelComponent } from './maximum-zoom-level.component';

describe('MaximumZoomLevelComponent', () => {
  let component: MaximumZoomLevelComponent;
  let fixture: ComponentFixture<MaximumZoomLevelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [DxSliderTestDoubleComponent, DxoTooltipTestDoubleComponent, MaximumZoomLevelComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(MaximumZoomLevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
