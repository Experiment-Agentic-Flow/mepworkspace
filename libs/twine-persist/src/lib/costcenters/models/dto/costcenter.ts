export class CostCenterDto {
    static constraints = {
        name: {minLength: 0, maxLength: 30}
    };
    id: string;
    libraryId: string;
    name: string;
}