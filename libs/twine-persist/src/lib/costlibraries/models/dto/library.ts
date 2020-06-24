// Library View/input
// Can we combine it w/ LibraryDataDto?
export class LibraryDto {
    static constraints = {
        name: {minLength: 3, maxLength: 100}
    };
    id: string;
    name: string;
    notes: string;
    workBreakdownTypeIds: string[];
}