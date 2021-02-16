import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MepEstimateFooterComponent } from './mep-estimate-footer.component';

describe('MepEstimateFooterComponent', () => {
  let component: MepEstimateFooterComponent;
  let fixture: ComponentFixture<MepEstimateFooterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MepEstimateFooterComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MepEstimateFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Action button', () => {
    it('Should visible Action button based on Input()', () => {
      component.showActionButton = true;
      fixture.detectChanges();
      const buttonVisible = fixture.debugElement.query(By.css('#button-action'));
      expect(buttonVisible).toBeTruthy();

      component.showActionButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#button-action'))).toBeNull();
    });

    it('Should enable/disable Action button based on Input()', () => {
      component.showActionButton = true;
      component.disableActionButton = true;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#button-action')).nativeElement.disabled).toBeTruthy();

      component.disableActionButton = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('#button-action')).nativeElement.disabled).toBeFalsy();
    });

    it('Should emit an event on onActionTriggered()', () => {
      component.showActionButton = true;
      component.disableActionButton = true;
      fixture.detectChanges();
      spyOn(component.actionTriggered,'emit');
      component.onActionTriggered();
      expect(component.actionTriggered.emit).toHaveBeenCalled();
    });
  });
});
