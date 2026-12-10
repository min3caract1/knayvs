// Knayvs: arma el motor del juego (index.wasm) a partir de pedazos.
//
// index.wasm pesa unos 36 MB y Cloudflare Pages no acepta archivos de más de
// 25 MB. Por eso publicar.ps1 lo parte en pedazos (index.parte1.wasm,
// index.parte2.wasm, ...) y escribe aquí abajo la lista. Cuando Godot pide
// index.wasm, este script baja los pedazos a la vez y se los entrega unidos,
// como si fueran un solo archivo (el porcentaje de carga sigue funcionando).
//
// Los pedazos terminan en .wasm para que GitHub Pages y Cloudflare los envíen
// comprimidos (unos 9 MB en total en lugar de 36 MB).
//
// Con la lista vacía (la exportación de Godot en esta PC) no hace nada y el
// juego baja index.wasm normal.
(function () {
	'use strict';
	var PARTES = ['index.parte1.wasm', 'index.parte2.wasm']; // publicar.ps1 la llena al publicar

	if (!PARTES.length || !window.fetch || !window.ReadableStream || !window.Response) {
		return;
	}
	var fetchOriginal = window.fetch.bind(window);

	function unir(respuestas) {
		var i = 0;
		var lector = null;
		function leer(control) {
			if (!lector) {
				if (i >= respuestas.length) {
					control.close();
					return Promise.resolve();
				}
				lector = respuestas[i++].body.getReader();
			}
			return lector.read().then(function (r) {
				if (r.done) {
					lector = null;
					return leer(control);
				}
				control.enqueue(r.value);
				return undefined;
			});
		}
		return new ReadableStream({
			pull: function (control) {
				return leer(control).catch(function (e) {
					control.error(e);
				});
			},
		});
	}

	window.fetch = function (recurso, opciones) {
		var url = typeof recurso === 'string' ? recurso : (recurso && recurso.url) || '';
		var m = /^(.*?)index\.wasm(\?.*)?$/.exec(url);
		if (!m) {
			return fetchOriginal(recurso, opciones);
		}
		var base = m[1];
		var pedidos = PARTES.map(function (p) {
			return fetchOriginal(base + p, opciones).then(function (r) {
				if (!r.ok || !r.body) {
					throw new Error('No se pudo descargar ' + p + ' (' + r.status + ')');
				}
				return r;
			});
		});
		return Promise.all(pedidos).then(function (respuestas) {
			return new Response(unir(respuestas), {
				status: 200,
				headers: { 'Content-Type': 'application/wasm' },
			});
		});
	};
}());
