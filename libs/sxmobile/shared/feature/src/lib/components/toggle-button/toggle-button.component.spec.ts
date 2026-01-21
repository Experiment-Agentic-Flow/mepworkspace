import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToggleButtonComponent } from './toggle-button.component';
import { ToggleConfigItem } from './toggle-config-item';
import { By } from '@angular/platform-browser';
import { CUSTOM_ELEMENTS_SCHEMA, DebugElement, provideZoneChangeDetection } from '@angular/core';

describe('ToggleButtonComponent', () => {
  let component: ToggleButtonComponent;
  let fixture: ComponentFixture<ToggleButtonComponent>;
  let de: DebugElement;

  const mockToggleConfigs: ToggleConfigItem[] = [
    {
      active: true,
      btnId: 'cardViewBtn',
      stylingMode: 'outlined',
      class: 'mobile-btn-outlined',
      type: 'default',
      height: '48px',
      width: '48px',
      imgWhite: '/assets/icons/icon-card-view-white.svg',
      imgBlack: '/assets/icons/icon-card-view-black.svg',
    },
    {
      active: false,
      btnId: 'listViewBtn',
      stylingMode: 'outlined',
      class: 'mobile-btn-outlined',
      type: 'default',
      height: '48px',
      width: '48px',
      imgWhite: '/assets/icons/icon-list-view-white.svg',
      imgBlack: '/assets/icons/icon-list-view-black.svg',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ToggleButtonComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ToggleButtonComponent);
    component = fixture.componentInstance;
    de = fixture.debugElement;
    component.toggleConfigs = mockToggleConfigs;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle firstBtnActive and emit toggleChange event on button click', () => {
    jest.spyOn(component.toggleChange, 'emit');

    // Click first button (active by default)
    const firstButton = de.query(By.css(`#${mockToggleConfigs[0].btnId}`));
    firstButton.triggerEventHandler('click', null);

    expect(component.toggleConfigs[0].active).toBe(true);
    expect(component.toggleChange.emit).not.toHaveBeenCalled();

    // Click second button
    const secondButton = de.query(By.css(`#${mockToggleConfigs[1].btnId}`));
    secondButton.triggerEventHandler('click', null);

    expect(component.toggleConfigs[0].active).toBe(false);
    expect(component.toggleChange.emit).toHaveBeenCalledWith(component.toggleConfigs[1].btnId);
  });
});
