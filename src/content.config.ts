// El catálogo de TDR: un JSON por proceso en src/content/tdr/, armado por scripts/tdr/ (lo que
// tiene texto) o a mano desde capturas de las Bases (lo que viene como imagen). El build falla si
// un archivo no cumple este contrato: así un dato roto no llega a la web.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const seccion = z.object({
  numero: z.string(),
  titulo: z.string(),
  nivel: z.union([z.literal(1), z.literal(2)]),
  texto: z.string().nullable(),
  paginaInicio: z.number().int().positive().nullable(),
  paginaFin: z.number().int().positive().nullable(),
  // texto: salió de pdftotext; captura: se leyó de una imagen de la página; imagen: no se leyó.
  calidad: z.enum(['texto', 'captura', 'imagen']),
});

const tdr = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/tdr' }),
  schema: z.object({
    id: z.string(),
    ocid: z.string(),
    nomenclatura: z.string(),
    objeto: z.string(),
    categoria: z.enum(['servicio', 'consultoria', 'bien', 'obra']),
    procedimiento: z.string(),
    entidad: z.string(),
    departamento: z.string().nullable(),
    valorEstimado: z.number().positive().nullable(),
    moneda: z.string(),
    publicado: z.string(),
    documento: z.object({
      titulo: z.string().nullable(),
      url: z.url(),
      formato: z.string(),
      paginas: z.number().int().positive().nullable(),
    }),
    resumen: z.object({
      plazo: z.string().nullable(),
      lugar: z.string().nullable(),
      formaDePago: z.string().nullable(),
      experiencia: z.string().nullable(),
    }),
    secciones: z.array(seccion),
    extraccion: z.object({
      metodo: z.string(),
      calidad: z.enum(['texto', 'mixto', 'escaneado']),
      fecha: z.string(),
    }),
  }),
});

export const collections = { tdr };
