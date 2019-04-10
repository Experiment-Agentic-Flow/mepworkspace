import 'common/extensions/StringExtensions'
import { ProjectCreationLogic } from "./ProjectCreationLogic"
import { ProjectDto } from './dto/Project'

// Unit tests for ProjectCreationLogic
describe(ProjectCreationLogic.name, () => {
    it("should have default values", () => {
        const subject = new ProjectCreationLogic();
        expect(subject.step).toBe(1);
        expect(subject.name.value).toBeUndefined();
        expect(subject.name.hasError).toBeFalsy();
        expect(subject.code.value).toBeUndefined();
        expect(subject.code.hasError).toBeFalsy();
        expect(subject.nextDisabled).toBeTruthy();
    });

    it("can go to steps 2 and 3", () => {
        const subject = new ProjectCreationLogic();
        subject.name.value = "Test";
        expect(subject.nextDisabled).toBeFalsy();

        subject.next();
        expect(subject.step).toBe(2);

        subject.next();
        expect(subject.step).toBe(3);
    });

    it("can't create project w/o name", () => {
        const subject = new ProjectCreationLogic();

        subject.name.value = "";
        subject.validateNameBlur();
        expect(subject.name.errorCode).toBe("FieldDataError_FieldIsRequired");
        expect(subject.nextDisabled).toBeTruthy();
    });

    it("can't create project w/ invalid name", () => {
        const subject = new ProjectCreationLogic();

        subject.name.value = "1a]";
        subject.validateNameKey();
        expect(subject.name.errorCode).toBeTruthy();//toBe(subject.nomenclature.errors.notAlphaNumericSpecials);
        expect(subject.nextDisabled).toBeTruthy();
    });

    /* Product management has decided that project names no longer need to be unique
    it("can't create project w/ duplicate name", () => {
        const subject = new ProjectCreationLogic();
        subject.projects = [<ProjectDto>{ name: "Test" }];

        subject.name.value = "Test";
        subject.validateNameBlur();
        expect(subject.name.errorCode).toBeTruthy();//toBe(subject.nomenclature.errors.projectNameAlreadyExists);
        expect(subject.nextDisabled).toBeTruthy();
    });
    */

    it("can't set code w/o alphanumeric", () => {
        const subject = new ProjectCreationLogic();
        subject.code.value = "1_a";
        subject.validateCodeKey();
        //expect(subject.code.errorMessage).toBe(subject.nomenclature.errors.notAlphaNumberic.replace("{0}", subject.nomenclature.fieldNames.projectCode));
        expect(subject.code.errorCode).toBeTruthy();//.toBe(subject.nomenclature.errors.notAlphaNumeric.replace("{0}", subject.nomenclature.fieldNames.projectCode));
        expect(subject.nextDisabled).toBeTruthy();
    });
});
