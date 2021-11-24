import { Match } from "./match.model";

export interface SearchMatches {
    name: string;
    searchId: string;
    matches: Match[];
    ignoreCounted: boolean;
    confidence: number;
}