import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockDirective } from 'ng-mocks';

import { ManageExtendedWbsComponent } from './manage-extended-wbs.component';

describe('ManageExtendedWbsComponent', () => {
  @Directive({ selector: '[cdkTrapFocus]' })
  class CdkTrapFocusStubDirective {
    @Input() cdkTrapFocus;
  }

  let component: ManageExtendedWbsComponent;
  let fixture: ComponentFixture<ManageExtendedWbsComponent>;

  const wbsFacadeStub = <any>{
    toggleManageWbsSlider() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [
        ManageExtendedWbsComponent,
        SliderPanelComponent,
        MockDirective(SpinnerDirective),
        CdkTrapFocusStubDirective,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call toggleManageWbsSlider with false', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');

    component.onCancel();

    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });
});
