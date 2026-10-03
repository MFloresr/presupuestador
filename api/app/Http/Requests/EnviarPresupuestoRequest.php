<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;

/** Solicitud de envío del presupuesto por correo: la selección (como en el cálculo) más los datos de contacto. */
class EnviarPresupuestoRequest extends CalcularPresupuestoRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'nombre' => ['required', 'string', 'min:2', 'max:80'],
            'email' => ['required', 'email:rfc', 'max:200'],
            'telefono' => ['nullable', 'string', 'regex:/^[0-9+()\s.\-]{6,20}$/'],
            'mensaje' => ['nullable', 'string', 'max:1000'],
            'acepto' => ['accepted'],
            // PDF que genera el navegador del cliente (se le adjunta a él, nunca se da por bueno su contenido)
            'pdf' => ['nullable', 'string', 'max:600000'],
            // Campo trampa contra bots: las personas lo dejan vacío
            'web' => ['nullable', 'string', 'max:0'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            ...parent::messages(),
            'nombre.required' => 'Escribe tu nombre.',
            'nombre.min' => 'Escribe tu nombre (mínimo 2 letras).',
            'email.required' => 'Escribe tu email.',
            'email.email' => 'Escribe un email válido, por ejemplo nombre@dominio.com.',
            'telefono.regex' => 'El teléfono no parece válido.',
            'mensaje.max' => 'El mensaje es demasiado largo (máximo :max caracteres).',
            'acepto.accepted' => 'Para enviar el presupuesto, acepta la política de privacidad.',
            'web.max' => 'No se ha podido enviar la solicitud.',
        ];
    }
}
