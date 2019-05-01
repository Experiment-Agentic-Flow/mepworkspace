import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinallaborComponent } from './finallabor.component';
import { MockComponent } from 'ng-mocks';
import { FinallaborcalculatorComponent } from '../finallaborcalculator/finallaborcalculator.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('FinallaborComponent', () => {
  let component: FinallaborComponent;
  let fixture: ComponentFixture<FinallaborComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
      declarations: [ FinallaborComponent, MockComponent(FinallaborcalculatorComponent), ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinallaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
