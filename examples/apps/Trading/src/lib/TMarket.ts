import { type TName, TString } from '../../../../../dist/esm/index.js';

export type Market = Capitalize<string>;

export class TMarket extends TString<Market, 'Market'> {
    public static readonly FORMAT: RegExp = /^[A-Z0-9]+$/;

    constructor() {
        super({
            format: { f: 'Market', regexp: TMarket.FORMAT },
        });
    }

    public override tName(): TName {
        return 'Market';
    }

    public override example(): Market {
        return 'NASDAQ';
    }
}
