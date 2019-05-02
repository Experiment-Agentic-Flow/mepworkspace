import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { FinalmaterialComponent } from './finalmaterial.component';
import { FinalmaterialcalculatorComponent } from '../finalmaterialcalculator/finalmaterialcalculator.component';

describe('FinalmaterialComponent', () => {
  let component: FinalmaterialComponent;
  let fixture: ComponentFixture<FinalmaterialComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalmaterialComponent, MockComponent(FinalmaterialcalculatorComponent) ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
