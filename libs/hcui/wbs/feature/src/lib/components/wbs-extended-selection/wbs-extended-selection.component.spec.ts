import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsExtendedSelectionComponent } from './wbs-extended-selection.component';

describe('WbsExtendedSelectionComponent', () => {
  let component: WbsExtendedSelectionComponent;
  let fixture: ComponentFixture<WbsExtendedSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsExtendedSelectionComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onManageWbsClicked', () => {
    it('should emit onManageWbsOptionClicked', () => {
      spyOn(component.onManageWbsOptionClicked, 'emit');
      component.onManageWbsClicked();
      expect(component.onManageWbsOptionClicked.emit).toHaveBeenCalledWith();
    });
  });
});
