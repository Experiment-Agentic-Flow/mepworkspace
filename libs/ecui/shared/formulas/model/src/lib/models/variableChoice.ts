export class VariableChoice {
    static constraints = {
        name: { maxLength: 300 },
        code: { maxLength: 15 }
    };  
    
    order: number;
    code: number;
    name: string;
}
