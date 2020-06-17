import { AttributeComponent } from "./attribute.component";
import { ComponentFixture, TestBed, async } from "@angular/core/testing";
import { StoreModule } from "@ngrx/store";

describe('AttributeComponent', () => {
    let component: AttributeComponent;
    let fixture: ComponentFixture<AttributeComponent>;
  
    beforeEach(async(() => {
      TestBed.configureTestingModule({
        imports: [
          StoreModule.forRoot({})
        ],
        declarations: [AttributeComponent]
      })
        .compileComponents();
    }));
  
    beforeEach(() => {
      fixture = TestBed.createComponent(AttributeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });
});