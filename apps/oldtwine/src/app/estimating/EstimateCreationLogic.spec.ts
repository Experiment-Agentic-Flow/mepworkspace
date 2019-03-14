import { EstimateCreationLogic } from "./EstimateCreationLogic"
import { EstimateDto } from "./dto/Estimate"

describe(EstimateCreationLogic.name, () => {
    it("can go to step 1 to 2",
        () => {
            const subject = new EstimateCreationLogic();
            subject.next();
            expect(subject.step).toBe(2);
        });
    it("can get back from 2 to 1",
        () => {
            const subject = new EstimateCreationLogic();
            subject.next();
            subject.previous();
            expect(subject.step).toBe(1);
        });
    it("should have default values",
        () => {
            const subject = new EstimateCreationLogic();
            expect(subject.step).toBe(1);
            expect(subject.name.value).toBeUndefined();
            expect(subject.size.value).toBeUndefined();
            expect(subject.unit.value).toBeUndefined();
        }
    )
    it("can't create estimate w/ duplicate name", () => {
        const subject = new EstimateCreationLogic();
        subject.estimates = [<EstimateDto>{ name: "Test" }];

        subject.name.value = "Test";
        subject.validateNameBlur();
        expect(subject.name.errorCode).toBeTruthy();//(subject.nomenclature.errors.estimateNameAlreadyExists);
        expect(subject.nextDisabled).toBeTruthy();
    });
});
