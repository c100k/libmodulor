var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AnthropicLLMManager_1;
import { inject, injectable } from 'inversify';
import { STD_DEFAULT_LLM_MANAGER_MAX_TOKENS } from '../consts.js';
let AnthropicLLMManager = class AnthropicLLMManager {
    static { AnthropicLLMManager_1 = this; }
    httpAPICaller;
    settingsManager;
    static BASE_URL = 'https://api.anthropic.com/v1';
    static VERSION = '2026-10-21';
    constructor(httpAPICaller, settingsManager) {
        this.httpAPICaller = httpAPICaller;
        this.settingsManager = settingsManager;
    }
    s() {
        return {
            ant_api_key: this.settingsManager.get()('ant_api_key'),
        };
    }
    async send(req, opts) {
        return await this.httpAPICaller.exec({
            additionalHeadersBuilder: async () => ({
                ...(opts?.allowBrowser && {
                    'anthropic-dangerous-direct-browser-access': 'true',
                }),
                'anthropic-version': AnthropicLLMManager_1.VERSION,
                'x-api-key': opts?.auth?.apiKey ?? this.s().ant_api_key,
            }),
            errBuilder: async (error) => error.error.message,
            method: 'POST',
            outputBuilder: async (res) => this.toRes(res),
            req: {
                builder: async () => this.toReq(req, opts),
                envelope: 'json',
            },
            stream: {
                onData: (res) => {
                    const choice = res.choices[0];
                    if (!choice) {
                        return;
                    }
                    opts?.stream?.onData?.(res);
                    if (choice.finish_reason) {
                        opts?.stream?.onDone();
                    }
                },
            },
            urlBuilder: async () => `${AnthropicLLMManager_1.BASE_URL}/messages`,
        });
    }
    toFinishReason(reason) {
        switch (reason) {
            case null:
            case undefined:
                return null;
            case 'max_tokens':
            case 'model_context_window_exceeded':
                return 'length';
            case 'refusal':
                return 'content_filter';
            case 'tool_use':
                return 'tool_calls';
            default:
                return 'stop';
        }
    }
    toReq(req, opts) {
        const isSystem = ({ role }) => role === 'developer' || role === 'system';
        return {
            ...req,
            max_tokens: opts?.maxTokens ?? STD_DEFAULT_LLM_MANAGER_MAX_TOKENS,
            messages: req.messages.filter((m) => !isSystem(m)),
            system: req.messages
                .filter(isSystem)
                .map((m) => m.content)
                .join('\n\n') || undefined,
        };
    }
    toRes({ content, delta, stop_reason, }) {
        if (content) {
            return {
                choices: [
                    {
                        finish_reason: this.toFinishReason(stop_reason),
                        message: {
                            content: content.map((c) => c.text ?? '').join(''),
                        },
                    },
                ],
            };
        }
        if (delta?.text || delta?.stop_reason) {
            return {
                choices: [
                    {
                        delta: { content: delta.text ?? '' },
                        finish_reason: this.toFinishReason(delta.stop_reason),
                    },
                ],
            };
        }
        return { choices: [] };
    }
};
AnthropicLLMManager = AnthropicLLMManager_1 = __decorate([
    injectable(),
    __param(0, inject('HTTPAPICaller')),
    __param(1, inject('SettingsManager')),
    __metadata("design:paramtypes", [Object, Object])
], AnthropicLLMManager);
export { AnthropicLLMManager };
