import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionboardComponent } from './distributionboard.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, RouterModule } from '@angular/router';

describe('DistributionboardComponent', () => {
  let component: DistributionboardComponent;
  let fixture: ComponentFixture<DistributionboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistributionboardComponent, BrowserAnimationsModule, RouterModule.forRoot([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
