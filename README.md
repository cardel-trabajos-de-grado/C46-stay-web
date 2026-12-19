# Stay, versión web

Arma un recorrido de diez paradas según los gustos de la persona y el punto de partida.

**En línea:** https://cardel-trabajos-de-grado.github.io/C46-stay-web/

| | |
|---|---|
| Trabajo de grado | Desarrollo de una aplicación móvil de turismo con inteligencia artificial para la recomendación personalizada, caracterización y promoción de lugares, eventos y negocios locales en la ciudad de Tuluá, Valle del Cauca |
| Autores | Sebastián Cifuentes Flórez y Juan Manuel Hoyos Contreras |
| Director | Carlos Andrés Delgado Saavedra |
| Universidad y programa | Universidad del Valle, sede Tuluá. Ingeniería de Sistemas |
| Año | 2026 |
| Código original | [Aplicación](https://github.com/cardel-trabajos-de-grado/C46-stay-front) y [servidor](https://github.com/cardel-trabajos-de-grado/C46-stay-serverless-app) |

## Qué trae

- **Nueve categorías y 42 lugares de Tuluá inventados.** El mapa es un esquema.
- **Peso ajustable.** Un control decide cuánto importan los gustos y cuánto la cercanía.
- **Dos órdenes.** El recorrido va al lugar más cercano en cada paso. También se puede ver por distancia al punto de partida.

## Cómo escoge los lugares

1. Deja los lugares de cada gusto que están a cinco kilómetros o menos, hasta cuarenta por gusto.
2. Calcula `α · similitud + (1 − α) · cercanía`, con α de 0,8.
3. Pone primero un lugar de cada gusto y completa diez por puntaje, con máximo cuatro por gusto mientras haya otras opciones.
4. Al pedir otro itinerario deja por fuera los lugares ya vistos. Si no alcanzan, vuelven los más antiguos.

En el documento, estas reglas de reparto suben la parte de los gustos cubiertos del 72 % al 96 %. La usabilidad, con 15 participantes, obtuvo 85,3 en la escala SUS.

## Diferencias con la aplicación original

- **Similitud.** El original usa vectores de Amazon Titan. Aquí se usa TF-IDF sobre las descripciones.
- **Textos.** El original los redacta con un modelo de lenguaje. Aquí salen de los datos de cada lugar.
- **Datos.** Los lugares, las calificaciones y las posiciones son de ejemplo. El horario es un cálculo de esta página.
- **Cuentas, eventos y negocios.** No están en esta versión.

## Cómo ejecutarla

```bash
python3 -m http.server -d sitio 8000
```

Las pruebas corren con Node 22: `node --test tests/itinerario.test.js`.

## Licencia

El repositorio original no declara licencia. Los derechos del trabajo son de sus autores.
