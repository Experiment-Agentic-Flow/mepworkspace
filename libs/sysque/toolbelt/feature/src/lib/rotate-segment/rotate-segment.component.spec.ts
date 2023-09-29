import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RotateSegmentComponent } from './rotate-segment.component';
import { DxButtonModule, DxNumberBoxModule } from 'devextreme-angular';
import { RotationDirection } from 'libs/sysque/toolbelt/data-access/src/lib/models/rotation-direction';

describe('RotateSegmentComponent', () => {
  let component: RotateSegmentComponent;
  let fixture: ComponentFixture<RotateSegmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RotateSegmentComponent],
      imports: [DxNumberBoxModule, DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(RotateSegmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should updateRotationValue', () => {    
    component.updateRotationValue({value: 5} );
    expect(component.rotationValue).toBe(5);
})

it('should emitRotationCommand', () => { 
  component.rotationValue = 4;   
  component.emitRotationValue = jest.fn() ;
  component.emitRotationCommand(RotationDirection.Left);
  expect(component.rotationValue).toBe(4);
  expect(component.direction).toBe(RotationDirection.Left);
  expect(component.emitRotationValue).toHaveBeenCalledWith(4, RotationDirection.Left);

})

});
