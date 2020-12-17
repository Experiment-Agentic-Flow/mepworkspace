import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { DrawingTabComponent } from './drawing-tab.component';

describe('DrawingTabComponent', () => {
  let component: DrawingTabComponent;
  let fixture: ComponentFixture<DrawingTabComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[ TranslocoTestingModule ],
      declarations: [ DrawingTabComponent ],
      providers: [
        {provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
