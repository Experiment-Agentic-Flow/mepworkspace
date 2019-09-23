// Unit View/input
export class UnitDto {
    /* TODO
    static constraints = {
        name: {minLength: 3, maxLength: 100}
    };*/

    id: string;
    name: string;
    // TODO: Others

    constructor(id: string, name: string) {
        this.id = id;
        this.name = name;
    }
}