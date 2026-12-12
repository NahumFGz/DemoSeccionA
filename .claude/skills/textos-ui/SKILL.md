---
name: textos-ui
description: El idioma y las palabras de todo texto que ve un visitante de la web —títulos, botones, avisos, metadatos, el texto alternativo de las imágenes—: español de Perú con tuteo, nunca voseo, y el vocabulario de la demo. Usar al escribir o revisar cualquier texto visible o el nombre de algo nuevo, aunque no digan «texto».
---

# Los textos que ve el visitante

La web es de **Lima, Perú**. Todo texto que vea un visitante —títulos, botones, avisos, el
`<title>` y la `description`, el `alt` de las imágenes, y las citas de esos textos en el README y
los comentarios— va en **tuteo neutro**, nunca en voseo. Los comentarios del código y los
documentos, también.

## Tuteo, no voseo

| ❌ voseo (no usar)            | ✅ tuteo (Perú)               |
| ----------------------------- | ----------------------------- |
| Volvé a ingresar              | Vuelve a ingresar             |
| ¿No podés escanear?           | ¿No puedes escanear?          |
| Ingresá / Elegí / Guardá      | Ingresa / Elige / Guarda      |
| No tenés permiso              | No tienes permiso             |
| Si usás PIN, pedile a…        | Si usas PIN, pídele a…        |
| Si no fuiste vos, ignorá      | Si no fuiste tú, ignora       |

Un imperativo o presente de segunda persona con tilde en la última sílaba (`-á`, `-é`, `-í`, `-ás`,
`-és`: *ingresá, escribí, tenés*) o el pronombre `vos` es voseo. Antes de cerrar un cambio con
texto nuevo, listar cada palabra así que haya en el código, con cuántas veces aparece, y mirar las
raras:

```bash
git ls-files src | grep -E '\.(ts|astro|md|mdx)$' | xargs perl -CSDA -ne \
  'print lc($1), "\n" while /(?<!\p{L})(\p{L}+[\x{e1}\x{e9}\x{ed}]s?|vos)(?!\p{L})/gi' \
  | sort | uniq -c | sort -rn
```

`está`, `más`, `después`, `aquí` son normales, y las de voseo salen una o dos veces (`perdés`,
`pedí`); `git grep -n` dice dónde. Un `grep -E "\b…á\b"` no sirve (el de macOS no toma la `á` por
letra), y ninguno ve el voseo sin tilde con pronombre (*fijate*, *pedile*): ese, a ojo.

## Las palabras de siempre

- **Celular** (no *móvil*), *Yape/Plin* como medios de pago, *boleta* y *factura* como
  comprobantes de SUNAT, **DNI** y **RUC**.
- Las fechas como se leen en Lima (`19/10/2026`, `7:30 p. m.`, «14 de noviembre de 2026» con
  `fechaEnPalabras` de `src/lib/fecha.ts`) y el dinero en soles (`S/ 1,234.50`).
- Una misma cosa se llama igual en todas las páginas.

## Las palabras de la demo

*Cada palabra propia de la demo, con la que se muestra y la que no («X», no «Y»). Si aparece en
pantalla una de las que no van, es un resto por cambiar.*

## Lo que no se escribe

- **Ningún texto que explica lo obvio:** sin párrafo bajo un título que ya se entiende.
- **Ni la pista de lo que falta** en un formulario: el botón apagado alcanza.
- **Ni el detalle técnico** en un aviso: sin URL, sin código HTTP; qué pasó y qué hacer, en una
  frase.
