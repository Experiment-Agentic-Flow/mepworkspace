import { DefaultInput } from "./default-input";

export class CustomNumberInput extends DefaultInput{
    format?: string;
    maxLength?: number;
    decimalPoints?: number;
    defaultValue?: number;
    showCommas?: boolean;
}