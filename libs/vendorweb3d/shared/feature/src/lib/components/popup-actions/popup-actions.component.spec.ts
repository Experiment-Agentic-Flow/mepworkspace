import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PopupActionsComponent } from './popup-actions.component';
import { DxButtonModule } from 'devextreme-angular';
import { PopupActionsConfig } from '@hcworkspace/vendorweb3d/shared/model';

const MOCK_BUTTON_CONFIG: PopupActionsConfig = {
  icon: '/assets/images/icons/icon-trash.svg',
  text: 'Clear List',
};

describe('PopupActionsComponent', () => {
  let component: PopupActionsComponent;
  let fixture: ComponentFixture<PopupActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PopupActionsComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(PopupActionsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    component.buttonConfig = MOCK_BUTTON_CONFIG; 
    fixture.detectChanges(); 
    expect(component).toBeTruthy();
  });

  it('should initialize buttonConfig with input property', () => {
    component.buttonConfig = MOCK_BUTTON_CONFIG; 
    fixture.detectChanges(); 
    expect(component.buttonConfig).toEqual(MOCK_BUTTON_CONFIG);
  });
});
