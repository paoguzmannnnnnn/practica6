"use client";

import { eliminarReserva, cancelarReserva, confirmarReserva } from "@/app/actions/reservas";
import { useState } from "react";
import { botonPeligro } from "@/app/lib/estilos";

export function BotonEliminarReserva({
    id,
    estado,
}: {
    id: number;
    estado: string;
}) {
    const [error, setError] = useState<string | null>(null);

    async function manejarEliminar() {
        const resultado = await eliminarReserva(id);
        if (!resultado.exito) setError(resultado.mensaje ?? "Error desconocido.");
    }

    async function manejarCancelar() {
        const resultado = await cancelarReserva(id);
        if (!resultado.exito) setError(resultado.mensaje ?? "Error desconocido.");
    }

    async function manejarConfirmar() {
        const resultado = await confirmarReserva(id);
        if (!resultado.exito) setError(resultado.mensaje ?? "Error desconocido.");
    }

    return (
        <div className="text-right shrink-0 ml-4 flex flex-col items-end gap-1">
            {/* Confirmar: solo si está pendiente */}
            {estado === "pendiente" && (
                <button
                    onClick={manejarConfirmar}
                    className="text-sm text-green-600 hover:text-green-800 transition-colors"
                >
                    Confirmar
                </button>
            )}

            {/* Cancelar: solo si no está ya cancelada */}
            {estado !== "cancelada" && (
                <button
                    onClick={manejarCancelar}
                    className="text-sm text-yellow-600 hover:text-yellow-800 transition-colors"
                >
                    Cancelar
                </button>
            )}

            {/* Eliminar: siempre disponible */}
            <button onClick={manejarEliminar} className={botonPeligro}>
                Eliminar
            </button>

            {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
        </div>
    );
}