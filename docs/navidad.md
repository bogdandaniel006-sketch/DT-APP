# Temática de Navidad

Del **1 de diciembre al 15 de enero** la web se viste de Navidad; el **16 de enero** vuelve sola a como
era antes, sin tocar nada. El resto del año no queda ningún resto navideño en pantalla.

## Cómo se enciende y se apaga

- `index.html`: un script, antes de que se pinte nada, pone `data-season="navidad"` en `<html>` si la
  fecha está entre el 1 de diciembre y el 15 de enero (hora del ordenador de cada visitante).
- `src/utils/season.ts`: `CHRISTMAS` lee ese atributo. Cada pieza navideña se dibuja solo si es `true`,
  y en otro caso cada componente muestra exactamente lo de siempre.
- `src/index.css`: todos los estilos navideños van bajo `:root[data-season='navidad']` o en clases que
  solo usan las piezas navideñas, así que fuera de temporada no hacen nada.

Para cambiar las fechas, se cambian en los dos sitios: el script de `index.html` y `isChristmasDate`
en `src/utils/season.ts`.

## Cómo era antes (lo que vuelve el 16 de enero)

- **Colores**: azul `#2563eb` (oscuro `#6aa8ff`) en botones, iconos y textos destacados; fondo de la
  mesa con una rejilla de **puntos** grises cada 22 px.
- **Logo**: la escuadra azul con su escuadra interior, sin gorro.
- **Inicio**: el triángulo con su circunferencia en azul; «Hecho por Dani de Miguel» en azul con la
  estrella; los botones «Abrir PDF o imagen» y «Hoja en blanco» blancos; «Ejercicios para practicar»
  azul con letras blancas; botón «Clases» en la esquina sin gorro.
- **Mesa**: barra de herramientas, barra de abajo y tarjeta de clase blancas, sin borde de rayas;
  «Hecho por Dani de Miguel» abajo a la izquierda, sin árbol ni muñeco; el botón «Ejercicios» de la
  barra de arriba en azul claro.

El último estado de la web **antes** de la Navidad es el commit `c5cb8f7`
(«Felicitación de cumpleaños a Eduardo Bastos…»). Todo lo navideño está en los commits posteriores:

| Commit | Qué |
|---|---|
| `d48c1bc` | Primera versión (rojo y blanco, copos, gorros, árbol, muñeco, luces) |
| `6de46bb` | Rehecha: logo con gorro, guirnalda, letras de luces, bordes de bastón |
| `cbaa839` | Letras con rayas de bastón (sustituido después) |
| `d48cd43` | «Hecho por Dani de Miguel» y «Ejercicios» en recuadros de bastón; este documento |

## Qué toca la Navidad (por si se quiere quitar del todo)

Archivos solo navideños, que se pueden borrar: `src/components/Christmas.tsx`, `src/utils/season.ts`
y este documento.

Cambios en archivos que ya existían (cada uno con su versión «fuera de temporada» igual a la de antes):

- `index.html`: el script de la temporada.
- `src/index.css`: el bloque que empieza por «Christmas (data-season="navidad"…», el de `.xmas-wreath` y el de `.cane-box`.
- `src/components/Logo.tsx`: logo con gorro (`ChristmasLogo`) o el de siempre.
- `src/components/Credit.tsx`: crédito en recuadro de bastón o el de siempre.
- `src/components/Exercises.tsx`: botones de Ejercicios en su azul de siempre (el acento pasa a rojo) y la
  ventana de la biblioteca rodeada por una guirnalda con lazos (clase `xmas-wreath`).
- `src/components/TopBar.tsx`: «¡Feliz Navidad!» con letras de luces en el centro de la barra de arriba.
- `src/components/StartScreen.tsx`: guirnalda, copos, árbol, regalos, Papá Noel, muñeco, gorro del
  triángulo, «¡Feliz Navidad!» y bordes de los botones.
- `src/components/Toolbar.tsx`, `ContextBar.tsx`, `Classes.tsx`: gorros y la clase `xmas-frame`.
- `src/canvas/Workspace.tsx`: guirnalda y copos de la mesa (`DeskChristmas`), detrás de las hojas.
- `src/App.tsx`: arbolito y muñeco junto al crédito de la mesa.

Para quitarla del todo sin perder nada de lo que se haya hecho después, lo más limpio es
`git revert` de los commits de la tabla (del más nuevo al más viejo). Para ver exactamente qué cambió:
`git diff c5cb8f7 HEAD -- index.html src`.
