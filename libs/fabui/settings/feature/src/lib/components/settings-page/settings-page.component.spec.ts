import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingsPage } from './settings-page.component';

describe('SettingsPage', () => {
  let fixture: ComponentFixture<SettingsPage>;
  let component: SettingsPage;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create when initialized', () => {
    expect(component).toBeTruthy();
  });

  it('should render settings page text when displayed', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('SettingsFeature works!');
  });
});
