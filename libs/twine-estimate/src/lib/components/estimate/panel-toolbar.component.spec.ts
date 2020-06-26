import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';

import { PanelToolbarComponent } from './panel-toolbar.component';

describe(PanelToolbarComponent.name, () => {
    let component: PanelToolbarComponent;
    let fixture: ComponentFixture<PanelToolbarComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            imports: [MatIconModule],
            declarations: [PanelToolbarComponent],
            providers: []
        }).compileComponents();
    }));

    beforeEach(() => {
       fixture = TestBed.createComponent(PanelToolbarComponent);
       component = fixture.componentInstance;
       fixture.detectChanges();
    });

    it('should create', () => {
       expect(component).toBeTruthy();
    });
});