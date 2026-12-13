import cookieParser from 'cookie-parser';
import express, {} from 'express';
import fileUpload from 'express-fileupload';
import { IllegalArgumentError } from '../../../error/index.js';
import { ucTransportType, } from '../../../uc/index.js';
import { defaultStreamOnClose, fmtSingleDataMsg, fmtSSEError, isError, SSE_HEADERS, } from '../../../utils/index.js';
export function buildHandler(appManifest, ucd, contract, serverRequestHandler, ucManager) {
    const { envelope } = contract.http;
    const handler = async (req, res) => {
        const transportType = ucTransportType(ucd.ext);
        let execOpts;
        switch (transportType) {
            case 'standard':
                // Nothing to do
                break;
            case 'stream': {
                let streamedOnce = false;
                execOpts = {
                    stream: {
                        onClose: defaultStreamOnClose(streamedOnce),
                        onData: async (output) => {
                            streamedOnce = true;
                            if (!output) {
                                return;
                            }
                            res.write(fmtSingleDataMsg(output));
                        },
                        onDone: async () => {
                            res.end();
                        },
                    },
                };
                for (const [k, v] of SSE_HEADERS) {
                    res.setHeader(k, v);
                }
                res.flushHeaders();
                res.on('close', async () => {
                    await execOpts?.stream?.onClose();
                });
                break;
            }
            default:
                transportType;
        }
        const { body, status } = await serverRequestHandler.exec({
            appManifest,
            envelope,
            execOpts,
            req: toReq(req),
            res: toRes(res),
            ucd,
            ucManager,
        });
        if (!body) {
            res.status(status).send();
            return;
        }
        switch (transportType) {
            case 'standard':
                res.status(status).send(body);
                return;
            case 'stream': {
                if (isError(status)) {
                    res.end(fmtSSEError({
                        message: body.message,
                        status,
                    }));
                }
                return;
            }
            default:
                transportType;
        }
    };
    return handler;
}
export function init(corsMB, helmetMB, loggerLevel, serverReqBodyMaxBytes, serverTmpPath) {
    const app = express();
    app.use(helmetMB.exec({}));
    app.use(corsMB.exec({}));
    app.use((req, _res, next) => {
        const length = req.headers['content-length'];
        if (length === undefined && req.is('multipart/form-data')) {
            next(new IllegalArgumentError());
            return;
        }
        if (Number(length) > serverReqBodyMaxBytes) {
            next(new IllegalArgumentError('err_body_too_large'));
            return;
        }
        next();
    });
    app.use(fileUpload({
        abortOnLimit: true,
        createParentPath: false,
        debug: loggerLevel === 'trace',
        limits: { fileSize: serverReqBodyMaxBytes },
        tempFileDir: serverTmpPath,
        useTempFiles: false,
    }));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(cookieParser());
    return app;
}
export function mountHandler(contract, express, handler) {
    const { method, path, pathAliases } = contract.http;
    const httpMethod = method.toLowerCase();
    express[httpMethod](path, handler);
    for (const pathAlias of pathAliases) {
        express[httpMethod](pathAlias, handler);
    }
}
export function postInit(app, customerFacingErrorBuilder) {
    app.use((err, _req, res, _next) => {
        const { error } = customerFacingErrorBuilder.exec({ error: err });
        return res.status(error.httpStatus).json(error.toObj());
    });
}
export function toFile(f) {
    return new File([new Uint8Array(f.data)], f.name, {
        type: f.mimetype,
    });
}
export function toReq(req) {
    return {
        bodyFromFormData: async () => {
            // Since express v5, if the request contains only a file, `req.body` is `undefined`, hence the fallback on `{}`
            const fields = { ...(req.body ?? {}) };
            // files is present when using express-fileupload
            if ('files' in req && req.files) {
                for (const [field, value] of Object.entries(req.files)) {
                    fields[field] = Array.isArray(value)
                        ? value.map(toFile)
                        : toFile(value);
                }
            }
            const input = Object.create(null);
            for (const [k, v] of Object.entries(fields)) {
                const isMultiple = k.endsWith('[]'); // e.g. 'tags[]': 'Electronic'
                const key = isMultiple ? k.replaceAll('[]', '') : k;
                input[key] = isMultiple && !Array.isArray(v) ? [v] : v;
            }
            return input;
        },
        bodyFromJSON: async () => req.body,
        bodyFromQueryParams: async () => req.query,
        bodyRaw: req.body,
        cookie: (name) => req.cookies[name],
        header: async (name) => {
            const h = req.headers[name.toLowerCase()];
            if (Array.isArray(h)) {
                return h[0];
            }
            return h;
        },
        method: req.method,
        secure: req.secure,
        url: req.url,
    };
}
export function toRes(res) {
    return {
        clearCookie: async (name) => {
            res.clearCookie(name);
        },
        redirect: async (location) => res.redirect(location),
        setCookie: async ({ name, opts, val }) => {
            res.cookie(name, val, opts);
        },
    };
}
