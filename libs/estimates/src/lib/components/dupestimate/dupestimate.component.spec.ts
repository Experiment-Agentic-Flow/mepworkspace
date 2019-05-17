import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DupestimateComponent } from './dupestimate.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { DuplicateEstimateViewModel } from '@hcworkspace/persist';

describe('DupestimateComponent', () => {
  let component: DupestimateComponent;
  let fixture: ComponentFixture<DupestimateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [ DupestimateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on submit', () => {
    spyOn(component.duplcateComplete, 'emit');
    component.model = new DuplicateEstimateViewModel('a');
    component.duplicateForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };

    component.onFormSubmit({ preventDefault() {}});
    fixture.detectChanges();
    expect(component.duplcateComplete.emit).toHaveBeenCalled();

  })

  it('shouid emit on cancel', () => {
    spyOn(component.duplcateComplete, 'emit');
    component.model = new DuplicateEstimateViewModel('a');
    component.duplicateForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };

    component.onCancel();
    fixture.detectChanges();
    expect(component.duplcateComplete.emit).toHaveBeenCalled();

  })
});
