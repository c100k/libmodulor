import {
    AuthenticatedUCPolicy,
    type FreeTextShort,
    SendClientMain,
    TFreeTextShort,
    type UCDef,
    type UCInput,
    type UCOPIBase,
} from '../../../../../dist/esm/index.js';
import { type Market, TMarket } from '../lib/TMarket.js';
import { Manifest } from '../manifest.js';
import { ListMarketsServerMain } from './ListMarketsServerMain.js';

export interface ListMarketsInput extends UCInput {}

export interface ListMarketsOPI0 extends UCOPIBase {
    code: Market;
    name: FreeTextShort;
}

export const ListMarketsUCD: UCDef<ListMarketsInput, ListMarketsOPI0> = {
    io: {
        o: {
            parts: {
                _0: {
                    fields: {
                        code: {
                            type: new TMarket(),
                        },
                        name: {
                            type: new TFreeTextShort(),
                        },
                    },
                },
            },
        },
    },
    lifecycle: {
        client: {
            main: SendClientMain,
            policy: AuthenticatedUCPolicy,
        },
        server: {
            main: ListMarketsServerMain,
            policy: AuthenticatedUCPolicy,
        },
    },
    metadata: Manifest.ucReg.ListMarkets,
};
