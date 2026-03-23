"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

// Esquema de validación para el formulario de reserva.
// servicioId llega como string desde el select y se convierte a número con z.coerce.
const EsquemaReserva = z.object({
    nombre: z.string().min(1, "El nombre es obligatorio."),
    correo: z.string().email("El correo no es válido."),
    fecha: z.string().min(1, "La fecha es obligatoria."),
    servicioId: z.coerce.number({ message: "Debe seleccionar un servicio." }),
});


// Crea una nueva reserva asociada a un servicio existente.
// La fecha se convierte a objeto Date antes de guardarse en la base de datos.
export async function crearReserva(_estadoPrevio: any, formData: FormData) {
    const campos = EsquemaReserva.safeParse({
        nombre: formData.get("nombre"),
        correo: formData.get("correo"),
        fecha: formData.get("fecha"),
        servicioId: formData.get("servicioId"),
    });

    // Si la validación falla, se retorna el objeto de errores al componente.
    if (!campos.success) {
        return {
            errores: campos.error.flatten().fieldErrors,
            mensaje: "Error de validación.",
        };
    }

    // parte 1 complementario

    const fechaSolicitada = new Date(campos.data.fecha);

    const servicio = await prisma.servicio.findUnique({
        where: { id: campos.data.servicioId },
    });

    if (!servicio) {
        return { errores: {}, mensaje: "El servicio seleccionado no existe." };
    }

    const finNuevaReserva = new Date(
        fechaSolicitada.getTime() + servicio.duracion * 60 * 1000
    );

    
    const reservasExistentes = await prisma.reserva.findMany({
        where: {
            servicioId: campos.data.servicioId,
            estado: { not: "cancelada" },
        },
    });

    
    const hayConflicto = reservasExistentes.some((r) => {
        const inicioExistente = new Date(r.fecha);
        const finExistente = new Date(
            inicioExistente.getTime() + servicio.duracion * 60 * 1000
        );

        return fechaSolicitada < finExistente && finNuevaReserva > inicioExistente;
    });

    if (hayConflicto) {
        return {
            errores: {},
            mensaje: "Ya existe una reserva para este servicio en ese horario.",
        };
    }

    // fin parte 1 complementario

    await prisma.reserva.create({
        data: {
            nombre: campos.data.nombre,
            correo: campos.data.correo,
            fecha: new Date(campos.data.fecha),
            servicioId: campos.data.servicioId,
        },
    });

    revalidatePath("/reservas");
    redirect("/reservas");
}

// Elimina una reserva por ID.
// Retorna un objeto de resultado para que el componente pueda mostrar un error si falla.
export async function eliminarReserva(id: number) {
    try {
        await prisma.reserva.delete({ where: { id } });
        revalidatePath("/reservas");
        return { exito: true };
    } catch {
        return { exito: false, mensaje: "No se pudo eliminar la reserva." };
    }
}

//  parte 2 complementario

export async function cancelarReserva(id: number) {
    try {
        await prisma.reserva.update({
            where: { id },
            data: { estado: "cancelada" },
        });
        revalidatePath("/reservas");
        return { exito: true };
    } catch {
        return { exito: false, mensaje: "No se pudo cancelar la reserva." };
    }
}


// fin parte 2 complementario

//  parte 4 complementario

export async function confirmarReserva(id: number) {
    try {
        await prisma.reserva.update({
            where: { id },
            data: { estado: "confirmada" },
        });
        revalidatePath("/reservas");
        return { exito: true };
    } catch {
        return { exito: false, mensaje: "No se pudo confirmar la reserva." };
    }
}


// fin parte 4 complementario