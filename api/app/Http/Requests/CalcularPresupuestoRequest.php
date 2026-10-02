<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CalcularPresupuestoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // la calculadora es pública
    }

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        $catalogo = config('presupuesto');

        return [
            'pack' => ['required', 'string', Rule::in(array_keys($catalogo['packs']))],
            'paginas_simples' => ['sometimes', 'integer', 'min:0', 'max:'.$catalogo['limites']['paginas_simples']],
            'paginas_dinamicas' => ['sometimes', 'integer', 'min:0', 'max:'.$catalogo['limites']['paginas_dinamicas']],
            'idiomas_adicionales' => ['sometimes', 'integer', 'min:0', 'max:'.$catalogo['idioma_adicional']['maximo']],
            'extras' => ['sometimes', 'array', 'max:'.count($catalogo['extras'])],
            'extras.*' => ['string', Rule::in(array_keys($catalogo['extras']))],
            'mantenimiento' => ['sometimes', 'string', Rule::in(array_keys($catalogo['mantenimiento']))],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'pack.required' => 'Elige un tipo de web.',
            'pack.in' => 'El tipo de web elegido no existe.',
            'paginas_simples.max' => 'Máximo :max páginas simples. Para más, pide un presupuesto a medida.',
            'paginas_dinamicas.max' => 'Máximo :max páginas dinámicas. Para más, pide un presupuesto a medida.',
            'idiomas_adicionales.max' => 'Máximo :max idiomas adicionales.',
            '*.integer' => 'Escribe un número entero.',
            '*.min' => 'El valor no puede ser negativo.',
            'extras.*.in' => 'Uno de los extras elegidos no existe.',
            'mantenimiento.in' => 'El mantenimiento elegido no existe.',
        ];
    }
}
