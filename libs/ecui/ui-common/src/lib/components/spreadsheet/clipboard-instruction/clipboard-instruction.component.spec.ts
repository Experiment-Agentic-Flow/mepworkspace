import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ClipboardInstructionComponent } from './clipboard-instruction.component';

describe(ClipboardInstructionComponent.name, () => {
    let component: ClipboardInstructionComponent;
    let fixture: ComponentFixture<ClipboardInstructionComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [TranslocoTestingModule],
            declarations: [ClipboardInstructionComponent],
            providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ClipboardInstructionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should work', () => {
        expect(component).toBeDefined();
        expect(component.counter(1)).toBeDefined();
    })
});