import { Liquid, LiquidOptions } from 'liquidjs';
export type { LiquidOptions } from 'liquidjs';
import { TemplateProcessor } from './TemplateProcessor';
import { InjectionCodec } from './InjectionCodec';

const strictVariables = false;

export class LiquidProcessor implements TemplateProcessor {
    private readonly liquid: Liquid;

    constructor(private readonly codec: InjectionCodec, options?: LiquidOptions) {
        const filteredOptions = { ...options };
        delete(filteredOptions.fs);
        delete(filteredOptions.root);
        delete(filteredOptions.partials);
        delete(filteredOptions.relativeReference);
        delete(filteredOptions.globals);
        delete(filteredOptions.operators);

        this.liquid = new Liquid({
            strictVariables,
            ...filteredOptions,
            // outputEscape() is called for every {{ ... }} output, after filters
            outputEscape: (value: unknown) => codec.encode(value),
            ownPropertyOnly: true,
        });
    }

    async render(template: string, data: unknown) {
        const safeTemplate = this.codec.strip(template);
        return await this.liquid.parseAndRender(safeTemplate, data as object);
    }
}
