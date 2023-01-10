import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingsListPanelComponent } from './drawings-list-panel.component';

describe('DrawingsListPanelComponent', () => {
  let component: DrawingsListPanelComponent;
  let fixture: ComponentFixture<DrawingsListPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DrawingsListPanelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingsListPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
