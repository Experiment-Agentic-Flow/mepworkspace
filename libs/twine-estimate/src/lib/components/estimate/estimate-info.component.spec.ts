import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon'
import { EstimateInfoComponent } from './estimate-info.component';

describe(EstimateInfoComponent.name, () => {
    let component: EstimateInfoComponent;
    let fixture: ComponentFixture<EstimateInfoComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            imports: [MatIconModule],
            declarations: [EstimateInfoComponent],
            providers: []
        }).compileComponents();
    }));

    beforeEach(() => {
       fixture = TestBed.createComponent(EstimateInfoComponent);
       component = fixture.componentInstance;
       fixture.detectChanges();
    });

    it('should create', () => {
       expect(component).toBeTruthy();
    });
});