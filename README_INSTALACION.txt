ORION AI PRO — versión inicial para iPhone (PWA)
=================================================

QUÉ INCLUYE
- Interfaz adaptable a iPhone.
- Seis motores experimentales: Alpha, Vector, Pulse, Nova, Orión y Apex.
- Señal consensuada CALL / PUT / WAIT (mínimo 4 votos de 6).
- Indicadores EMA 9/21/50, RSI 14 y MACD.
- Gráfico de velas.
- Importación de datos OHLC desde CSV.
- Datos demo sintéticos.
- Historial guardado localmente en el navegador.
- Caché para uso sin conexión después de la primera carga.

IMPORTANTE: QUÉ NO HACE
- No se conecta a Exnova.
- No recibe cotizaciones en vivo.
- No ejecuta operaciones ni accede a tu cuenta.
- No garantiza resultados. Las estrategias son reglas técnicas experimentales.
- Los datos demo son inventados y sirven únicamente para probar la interfaz.

CÓMO INSTALAR EN IPHONE
1. Esta carpeta debe publicarse primero en un hosting web que use HTTPS.
   Una PWA no se puede instalar directamente abriendo index.html desde Archivos.
2. Abre la dirección HTTPS publicada usando Safari en el iPhone.
3. Pulsa Compartir (cuadrado con flecha hacia arriba).
4. Selecciona "Añadir a pantalla de inicio".
5. Confirma "Añadir". ORION AI PRO aparecerá como icono.

CÓMO PROBAR EN COMPUTADORA
- Abre un terminal dentro de esta carpeta.
- Ejecuta: python -m http.server 8000
- Entra desde el navegador a http://localhost:8000
  (para instalación PWA en iPhone se requiere HTTPS público).

FORMATO CSV
Encabezados requeridos: time,open,high,low,close
Ejemplo:
time,open,high,low,close
2026-12-13T10:00:00,1.08000,1.08100,1.07900,1.08050

NOTA DE RIESGO
Las señales son indicadores técnicos, no predicciones fiables. Antes de usar
dinero real se necesita una fuente de datos adecuada, pruebas extensas,
modelado de payout/spread/latencia y verificación de las condiciones legales
y contractuales del broker y del país donde se use.
