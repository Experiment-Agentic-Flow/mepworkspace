import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DirectCostsPanelComponent } from './direct-costs-panel.component';
import { MockComponent } from 'ng-mocks';
import { SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';

describe('DirectCostsPanelComponent', () => {
  let component: DirectCostsPanelComponent;
  let fixture: ComponentFixture<DirectCostsPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DirectCostsPanelComponent, MockComponent(SliderPanelComponent)],
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectCostsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit an event which indicates closing of the Direct Costs side panel', () => {
    const closeDirectCostsPanelSpy = spyOn(component.closeDirectCostsPanel, 'emit');
    fixture.detectChanges();

    component.onClosePanel();

    expect(closeDirectCostsPanelSpy).toHaveBeenCalledWith('close');
  });
});
