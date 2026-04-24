import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TestHelper } from '../../test-helper';
import { BannerComponent } from './banner.component';
describe(BannerComponent.name, () => {
    let component: BannerComponent;
    let fixture: ComponentFixture<BannerComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [BannerComponent],
            providers: [
                provideZoneChangeDetection()
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(BannerComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    describe('bannerService', () => {
        it('should update banner message state when showMessage and readMessage are called', () => {
            expect(component).toBeDefined();
            expect(component.bannerService).toBeDefined();
            expect(component.bannerService.caller).toBeUndefined();

            component.bannerService.showMessage('caller', 'message', 'text');
            fixture.detectChanges();
            expect(component.bannerService.caller).toBeDefined();

            const helper = new TestHelper(fixture.debugElement);
            let elem = helper.getById("banner-msg");
            expect(elem.innerHTML).toBe(component.bannerService.message);
            elem = helper.getById("banner-btn");
            expect(elem.innerHTML).toBe(component.bannerService.buttonText);

            component.bannerService.readMessage();
            fixture.detectChanges();
            expect(component.bannerService.caller).toBeUndefined();
        });
    });
});