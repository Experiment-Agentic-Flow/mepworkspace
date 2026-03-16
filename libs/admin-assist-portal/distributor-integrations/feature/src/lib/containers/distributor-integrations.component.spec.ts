import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributorIntegrationsComponent } from './distributor-integrations.component';

describe('DistributorIntegrationsComponent', () => {
  let component: DistributorIntegrationsComponent;
  let fixture: ComponentFixture<DistributorIntegrationsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DistributorIntegrationsComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DistributorIntegrationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});