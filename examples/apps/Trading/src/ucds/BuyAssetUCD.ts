import {
    type Amount,
    AuthenticatedUCPolicy,
    SendClientMain,
    TAmount,
    TUIntQuantity,
    type UCDef,
    type UCInput,
    type UCInputFieldValue,
    type UIntQuantity,
} from '../../../../../dist/esm/index.js';
import { type Order, OrderOPIDef } from '../lib/order.js';
import { type ISIN, TISIN } from '../lib/TISIN.js';
import { type Market, TMarket } from '../lib/TMarket.js';
import { Manifest } from '../manifest.js';
import { BuyAssetServerMain } from './BuyAssetServerMain.js';
import { ListMarketAssetsUCD } from './ListMarketAssetsUCD.js';
import { ListMarketsUCD } from './ListMarketsUCD.js';

export interface BuyAssetInput extends UCInput {
    isin: UCInputFieldValue<ISIN>;
    limit: UCInputFieldValue<Amount>;
    market: UCInputFieldValue<Market>;
    qty: UCInputFieldValue<UIntQuantity>;
}

export type BuyAssetOPI0 = Order;

export const BuyAssetUCD: UCDef<BuyAssetInput, BuyAssetOPI0> = {
    io: {
        i: {
            dependencies: {
                isin: ['market'],
            },
            fields: {
                isin: {
                    type: new TISIN().setOptions([], {
                        fromUC: {
                            map: (a) => ({ label: a.name, value: a.isin }),
                            ucd: ListMarketAssetsUCD,
                        },
                    }),
                },
                limit: {
                    type: new TAmount('USD', { min: 0 }),
                },
                market: {
                    type: new TMarket().setOptions([], {
                        fromUC: {
                            map: (m) => ({ label: m.name, value: m.code }),
                            ucd: ListMarketsUCD,
                        },
                    }),
                },
                qty: {
                    type: new TUIntQuantity(),
                },
            },
            order: ['market', 'isin', 'qty', 'limit'],
        },
        o: {
            parts: {
                _0: OrderOPIDef,
            },
        },
    },
    lifecycle: {
        client: {
            main: SendClientMain,
            policy: AuthenticatedUCPolicy,
        },
        server: {
            main: BuyAssetServerMain,
            policy: AuthenticatedUCPolicy,
        },
    },
    metadata: Manifest.ucReg.BuyAsset,
};
