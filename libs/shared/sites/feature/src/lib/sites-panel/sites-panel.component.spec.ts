import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SitesPanelComponent } from './sites-panel.component';

describe('SitesPanelComponent', () => {
  let component: SitesPanelComponent;
  let fixture: ComponentFixture<SitesPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SitesPanelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SitesPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
