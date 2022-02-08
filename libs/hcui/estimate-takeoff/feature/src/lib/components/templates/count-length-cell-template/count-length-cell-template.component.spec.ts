import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';

describe('CountLengthCellTemplateComponent', () => {
  let component: CountLengthCellTemplateComponent;
  let fixture: ComponentFixture<CountLengthCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CountLengthCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CountLengthCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
