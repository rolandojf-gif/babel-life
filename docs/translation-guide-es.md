# Guía editorial y de estilo — edición española

## Babel Life — castellano como edición maestra

Esta guía fija el estilo, la voz y la terminología de la edición española de *Babel Life* y sirve de referencia para el trabajo bilingüe con su edición hermana en inglés. El castellano (`src/content/catalog.es.json`) es la edición maestra redactada originalmente en español literario natural; la edición inglesa (`src/content/catalog.json`) es su edición traducida y hermana, alineada por identidad y orden con el mapa congelado en inglés de `docs/BLUEPRINT.md` (secc. 4).

Cuando se revisen ambas ediciones o se adapte cualquier pieza de interfaz desde el inglés, la autoridad editorial es el sentido, el ritmo y la contención propios de *Babel Life*, nunca la sintaxis inglesa literal. Si una solución resulta dudosa, debe prevalecer siempre la precisión y la sobriedad del español natural.

## 1. Variedad del español

- Usar español contemporáneo y neutral de España.
- Evitar vocabulario específicamente latinoamericano: por ejemplo, *computadora*, *celular*, *manejar*, *platicar*, *cartera* en el sentido de bolso o *banqueta*.
- Preferir las formas habituales en España: *ordenador*, *móvil*, *conducir*, *hablar*, *bolso* y *acera*, cuando el contexto las requiera.
- Evitar localismos, coloquialismos muy marcados y jerga regional. El texto puede ser coloquial cuando lo exige la escena, pero no debe parecer situado en una región concreta.
- Usar *vosotros* solo cuando la escena se dirija explícitamente a un grupo; la interfaz se dirige normalmente al visitante en segunda persona singular, con *tú* implícito o explícito según la frase.

## 2. Voz literaria

La voz debe mantener un tono contenido, preciso y ligeramente inquietante.

- No embellecer el texto ni recargarlo artificialmente.
- No explicar la ambigüedad, la rareza ni las consecuencias de una premisa.
- No añadir metáforas, contexto, psicología o interpretación.
- Mantener breves las frases breves siempre que el español lo permita.
- Preservar la elipsis y la sobriedad. Lo cotidiano debe seguir siendo cotidiano: la pasta, el vaso, la caldera, el cajón o el autobús no necesitan una carga simbólica añadida.
- Evitar intensificadores innecesarios: *de pronto*, *extrañamente*, *inexplicablemente*, *en realidad* y equivalentes deben omitirse salvo estricta necesidad.
- Mantener la distancia de la narración en segunda persona. El texto observa lo que ocurre; no juzga al lector ni le dicta cómo sentirse.

Los titulares en mayúsculas pueden ser secos y directos. Los *hooks* deben entrar inmediatamente en la situación. Las líneas de poso final (*aftertaste*) deben ser breves, recordables y algo abiertas, sin convertirse en aforismos ornamentales. Las diferencias entre libros cercanos deben ser exactas, verificables y sin insinuaciones adicionales.

## 3. Criterio bilingüe y adaptación

Al trasladar textos entre la edición maestra en castellano y la edición hermana en inglés (o al alinear microcopy de interfaz), se traslada el significado, el ritmo y el efecto, nunca palabra por palabra.

1. Comprender qué cambia y qué permanece en la escena.
2. Redactar una versión que conserve todos los datos y la paridad estructural.
3. Cuidar que la sintaxis resulte idiomática en la lengua de destino, sin calcos en ninguna dirección.
4. Comprobar que no se ha añadido interpretación ni eliminado precisión.
5. Leer en voz alta: la prosa debe avanzar con naturalidad, como si hubiera sido concebida en esa lengua.

Los títulos pueden adaptarse entre ediciones cuando un equivalente literal resulte torpe, ambiguo o demasiado explicativo. La adaptación debe conservar la función del título y su grado de sobriedad. Un *hook* ha de sonar inmediato e intrigante, no como una sinopsis de marketing. Un *aftertaste* debe seguir siendo conciso y memorable. Una diferencia entre libros cercanos debe decir exactamente qué cambia desde el libro abierto, aunque el resultado sea menos elegante.

## 4. Terminología de Babel

Usar de forma consistente las siguientes soluciones preferentes:

| Inglés | Español preferido | Criterio |
|---|---|---|
| *Library of Babel* | **Biblioteca de Babel** | Nombre propio establecido en español. Mantener las mayúsculas. |
| *Library* | **Biblioteca** | Mayúscula cuando se refiere a la Biblioteca de Babel dentro del mundo de la obra; minúscula cuando sea una biblioteca genérica. |
| *book* | **libro** | Objeto o texto individual en sentido general. |
| *volume* | **volumen** | Usar cuando el sistema distingue una vida o ejemplar concreto dentro de la Biblioteca. No alternar gratuitamente con *libro*. |
| *shelf* | **anaquel** | La unidad física que contiene volúmenes. |
| *wall* | **pared** | La superficie o agrupación de anaqueles. No usar *muro* salvo que el contexto físico exija una pared maciza. |
| *address* | **dirección** | Coordenada permanente de un volumen o un anaquel. |
| *legible* | **legible** | Para un volumen cuyo contenido puede leerse en esta edición. |
| *illegible* | **ilegible** | Para una dirección presente cuyo contenido no puede leerse. |
| *nearby books* | **libros cercanos** | Etiqueta editorial y navegación. |
| *Wall of Lives* | **Muro de vidas** | Nombre del muro principal y de la navegación de retorno. Es nombre propio: no confundir con *pared*, que sigue siendo la superficie física de anaqueles. |
| *edition* | **edición** | Esta versión concreta de la Biblioteca y de sus textos imprimibles. |

No traducir *Babel Life* como **Vida de Babel**: es el nombre propio del proyecto. *Library of Babel* sí se traduce como **Biblioteca de Babel**, incluso cuando aparezca dentro de una frase. No conservar términos ingleses por prestigio o por comodidad. Solo debe permanecer en inglés **Babel Life**, por ser la marca y título del proyecto; los nombres de claves técnicas, identificadores, rutas y valores de código no forman parte de la prosa editorial y no se traducen aquí.

### Distinciones que no deben perderse

- *book* puede ser **libro** cuando se habla del objeto o del texto; *volume* debe ser **volumen** cuando la frase compara ejemplares vecinos o una posición de la Biblioteca.
- *shelf* es el anaquel físico; *address* es la dirección abstracta o permanente.
- *legible* describe la disponibilidad de lectura, no la calidad literaria del texto.
- *edition* no significa una nueva traducción de cada frase, sino la edición concreta que puede mostrar ciertos volúmenes.

## 5. Tono de la interfaz

La interfaz debe sentirse editorial y literaria, no como software genérico.

- Mantener las etiquetas estructurales en mayúsculas en un español natural y sobrio: `LA BIBLIOTECA`, `LIBROS CERCANOS`, `VOLUMEN ANTERIOR`.
- Las llamadas a la acción deben ser verbos claros y sobrios: `ABRIR ESTA VIDA`, `MOSTRARME ALGO MÁS EXTRAÑO`, `ENTRAR EN LA BIBLIOTECA`.
- No usar fórmulas de producto como `HAZ CLIC AQUÍ`, `DESCUBRE AHORA` o `EXPERIENCIA PERSONALIZADA`.
- Las minúsculas pueden conservarse cuando expresen una invitación más íntima, por ejemplo `recorrer este anaquel`; no convertirlas automáticamente en una etiqueta imperativa de aplicación.
- El texto accesible y las etiquetas de navegación deben seguir el mismo vocabulario editorial que el texto visible.
- No suavizar una afirmación inquietante para hacerla más amable ni añadir instrucciones innecesarias.

## 6. Puntuación y tipografía

- Usar comillas angulares españolas: «así». Para una cita dentro de otra, usar comillas inglesas: “así”. Las comillas tipográficas rectas solo se toleran en código.
- Usar raya (—) para incisos y diálogos cuando los haya; no sustituirla indiscriminadamente por guion (-). Mantener los espacios de la convención española: `palabra — palabra` en incisos aislados según la composición de la frase, y raya pegada al texto del inciso en la norma dialogal.
- Usar punto y coma y dos puntos solo cuando aclaren una relación ya presente; no recargar la puntuación para hacer la prosa más solemne.
- Mantener la coma en los decimales en español: `0,3 segundos`; separar los millares con punto cuando se escriban como número: `1.312.000`. En cifras de interfaz, respetar el formato técnico existente cuando sea necesario para no alterar un dato.
- Usar el formato horario de veinticuatro horas y dos cifras cuando la fuente lo haga: `08:14`, `19:12`, `06:41:12`. No convertirlo en «las ocho y catorce» en un registro editorial que necesita precisión.
- Escribir las fechas en español como `4 de mayo de 2019`, `11 de junio` y `martes 8 de octubre`. No anteponer ceros a los días.
- Los nombres de meses y días de la semana van en minúscula, salvo al inicio de oración.
- Las mayúsculas de titulares son una decisión de interfaz, no una razón para poner en mayúscula cada palabra. En español: `DOS SEGUNDOS TARDE`, no `Dos Segundos Tarde` como título inglés en estilo anglosajón.
- Mantener símbolos, unidades y cifras cuando sean parte de la precisión narrativa. Usar `cm`, `mm` y otras abreviaturas solo si ya corresponden al formato de la fuente; en prosa, preferir `centímetros` y `milímetros`.
- Conservar los saltos de párrafo del catálogo. El ritmo depende también de ese espacio.

## 7. Cosas que deben evitarse

### Sintaxis inglesa literal

Evitar estructuras calcadas como «el libro dice tú abres Babel Life» o «la sombra llega segundo». Preferir: «El libro dice que abres Babel Life» y «Tu sombra llega un segundo después».

### Pronombres innecesarios

El español permite omitir el sujeto. No repetir *tú* para imitar cada aparición de *you*: «Llegas a la puerta» funciona mejor que «Tú llegas a la puerta» salvo que el contraste del sujeto sea relevante.

### Falsos amigos

- *actually* no es automáticamente **actualmente**; suele ser **en realidad** o no necesita traducción.
- *eventually* no es **eventualmente**; suele ser **al final** o **con el tiempo**.
- *library* no es **librería**; es **biblioteca**.
- *fabric* no es **fábrica**; según el contexto puede ser **tejido**.
- *support* no es siempre **soporte**; puede ser **apoyo**.
- *career* no es **carrera** en todos los contextos; aquí puede ser **carrera profesional**.

### Sobreexplicación

No convertir «The book gives no pattern» en «El libro no ofrece ningún patrón que permita comprender lo que ocurre». La versión preferida es: «El libro no da ninguna pauta». La rareza debe quedar sin resolver.

### Exceso de lenguaje poético

No convertir «The flatter handle dries beside the sink» en «El humilde mango, testigo de la vida doméstica, se seca junto al fregadero». Preferir: «El mango más plano se seca junto al fregadero».

### Fraseología de traducción automática

Evitar «la vida continúa normalmente», «el libro contiene ambos», «la sombra consigue llegar allí segundo» cuando suenen mecánicos o calcados. Redactar según el español: «La vida sigue igual», «El libro conserva los dos», «Tu sombra llega un segundo después». La corrección no autoriza a borrar la extrañeza: solo elimina el rastro de la máquina.

## 8. Ejemplos antes/después (calcos que deben evitarse)

Los ejemplos contrastan enunciados en inglés con calcos defectuosos y la redacción natural en español; sirven para fijar los límites de estilo y evitar anglicismos al revisar ambas ediciones.

### Ejemplo 1 — precisión y sintaxis

**English source**

> The doors close as you reach them. You mutter, shit. A woman on the platform bench says, professional timing.

**Mala versión literal**

> Las puertas cierran cuando tú las alcanzas. Murmuras, mierda. Una mujer en el banco del andén dice, sincronización profesional.

**Versión preferida**

> Las puertas se cierran cuando llegas. Mascullas: «Mierda». Una mujer sentada en el banco del andén dice: «Puntualidad profesional».

**Por qué**

El español necesita el pronombre reflexivo en *se cierran*, pero no el sujeto *tú*. *Professional timing* se adapta a una réplica natural y seca; no se traduce palabra por palabra como una expresión técnica.

### Ejemplo 2 — detalle ordinario

**English source**

> Pasta, grated cheese, water in the same glass.

**Mala versión literal**

> Pasta, queso rallado, agua en el mismo cristal.

**Versión preferida**

> Pasta, queso rallado, agua en el mismo vaso.

**Por qué**

*Glass* es el recipiente, no el material: **vaso**. La enumeración breve se conserva sin añadir un verbo ni una atmósfera.

### Ejemplo 3 — tono de understatement

**English source**

> Years pass normally. The centimetre never becomes important.

**Mala versión literal**

> Los años pasan normalmente. El centímetro nunca se convierte en importante.

**Versión preferida**

> Pasan los años con normalidad. El centímetro nunca llega a importar.

**Por qué**

*Become important* no se calca. **Llega a importar** mantiene la sencillez y la leve inquietud sin intensificarla.

### Ejemplo 4 — terminología de volúmenes

**English source**

> One millimetre has its own volume.

**Mala versión literal**

> Un milímetro tiene su propio volumen.

**Versión preferida**

> Un milímetro ocupa su propio volumen.

**Por qué**

La versión preferida evita una relación posesiva demasiado plana y conserva el juego preciso entre una diferencia mínima y un volumen de la Biblioteca. No añade una explicación sobre la escala.

### Ejemplo 5 — diferencia factual

**English source**

> You arrive one second earlier and board the train.

**Mala versión literal**

> Llegas un segundo más temprano y abordas el tren.

**Versión preferida**

> Llegas un segundo antes y subes al tren.

**Por qué**

En español de España, **antes** y **subes al tren** son naturales y exactos. La diferencia entre volúmenes queda intacta y no se adorna.

### Ejemplo 6 — no explicar lo extraño

**English source**

> The life is complete without your absence being noticed.

**Mala versión literal**

> La vida está completa sin que tu ausencia sea notada.

**Versión preferida**

> La vida está completa sin que nadie note tu ausencia.

**Por qué**

La activa resulta más natural y concreta. Mantiene la afirmación inquietante sin explicar cómo puede estar completa una vida sin el lector.

### Ejemplo 7 — concisión del aftertaste

**English source**

> The memory arrived before the room.

**Mala versión literal**

> La memoria llegó antes que la habitación.

**Versión preferida**

> El recuerdo llegó antes que la habitación.

**Por qué**

En este contexto **recuerdo** es más idiomático que **memoria** y mantiene la frase corta. No se añade «a tu mente» ni se interpreta el fenómeno.

### Ejemplo 8 — naturalidad sin embellecimiento

**English source**

> The extra second contains nothing.

**Mala versión literal**

> El segundo extra contiene nada.

**Versión preferida**

> En ese segundo de más no ocurre nada.

**Por qué**

El español exige el adverbio negativo y la reformulación de *contains*. La versión conserva la ausencia como hecho, sin convertirla en una imagen poética.

## 9. Lista de comprobación editorial

Antes de aprobar una revisión editorial o bilingüe, comprobar:

- ¿Suena escrito originalmente en español de España?
- ¿Se ha conservado cada dato, medida, hora, relación y diferencia?
- ¿La sintaxis evita calcos del inglés sin explicar la rareza?
- ¿Los titulares, *hooks* y *aftertastes* mantienen su función y su longitud razonable?
- ¿Se usan **Biblioteca**, **libro**, **libros cercanos**, **volumen**, **anaquel**, **pared**, **dirección**, **legible**, **ilegible** y **edición** de forma consistente?
- ¿Las llamadas a la acción parecen parte de una obra editorial, no de una aplicación genérica?
- ¿Se han evitado localismos, falsos amigos, pronombres innecesarios y metáforas nuevas?
- ¿La puntuación, las fechas, las horas, los decimales y las mayúsculas siguen esta guía?
- ¿La lectura final conserva el silencio y el poso de la edición?
