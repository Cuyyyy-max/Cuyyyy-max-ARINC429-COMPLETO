const formulario = document.querySelector("#formulario-instrumento");
const tabla = document.querySelector("#tabla-instrumentos");
const mensaje = document.querySelector("#mensaje");
const formularioEnvio = document.querySelector("#formulario-envio");
const tablaEnvios = document.querySelector("#tabla-envios");
const mensajeEnvio = document.querySelector("#mensaje-envio");
const selectInstrumento = document.querySelector("#select-instrumento");
const formularioGenerador = document.querySelector("#formulario-generador");
const selectGenerador = document.querySelector("#select-generador");
const mensajeGenerador = document.querySelector("#mensaje-generador");
const resultadoGenerador = document.querySelector("#resultado-generador");
const bitsGenerador = document.querySelector("#bits-generador");
const formularioSerial = document.querySelector("#formulario-serial");
const estadoSerial = document.querySelector("#estado-serial");
const puertoSerial = document.querySelector("#puerto-serial");
const formularioTension = document.querySelector("#formulario-tension");
const selectTension = document.querySelector("#select-tension");
const resultadoTension = document.querySelector("#resultado-tension");
const tarjetasDashboard = document.querySelector("#tarjetas-dashboard");
const tablaDashboard = document.querySelector("#tabla-dashboard");
const tablaHistorial = document.querySelector("#tabla-historial");

async function cargarInstrumentos() {
  const respuesta = await fetch("/api/instrumentos");
  const instrumentos = await respuesta.json();
  tabla.innerHTML = instrumentos.map((instrumento) => `
    <tr>
      <td>${instrumento.id}</td>
      <td>${instrumento.nombre}</td>
      <td>${instrumento.valorMinimo} / ${instrumento.valorMaximo}</td>
      <td>${instrumento.unidadMedida}</td>
      <td>${instrumento.labelOctal}</td>
      <td>${instrumento.tipoCodificacion}</td>
      <td>${instrumento.activo ? "Activo" : "Inactivo"}</td>
      <td><button type="button" data-eliminar="${instrumento.id}">Eliminar</button></td>
    </tr>
  `).join("");
  selectInstrumento.innerHTML = instrumentos
    .filter((instrumento) => instrumento.activo)
    .map((instrumento) => `<option value="${instrumento.id}">${instrumento.nombre}</option>`)
    .join("");
  selectGenerador.innerHTML = instrumentos
    .filter((instrumento) => instrumento.activo)
    .map((instrumento) => `<option value="${instrumento.id}">${instrumento.nombre}</option>`)
    .join("");
  selectTension.innerHTML = instrumentos
    .filter((instrumento) => instrumento.activo)
    .map((instrumento) => `<option value="${instrumento.id}">${instrumento.nombre}</option>`)
    .join("");
}

async function cargarEnvios() {
  const respuesta = await fetch("/api/envios");
  const envios = await respuesta.json();
  tablaEnvios.innerHTML = envios.map((envio) => `
    <tr>
      <td>${envio.id}</td>
      <td>${envio.nombreInstrumento}</td>
      <td>${envio.valorEnviado}</td>
      <td>${envio.fechaHora}</td>
      <td>${envio.estadoValidacion}</td>
      <td>${envio.palabraArinc ?? "-"}</td>
      <td>${envio.estadoTransmision}</td>
      <td><button type="button" data-eliminar-envio="${envio.id}">Eliminar</button></td>
    </tr>
  `).join("");
  tablaHistorial.innerHTML = envios.map((envio) => `
    <tr>
      <td>${envio.id}</td>
      <td>${envio.nombreInstrumento}</td>
      <td>${envio.valorEnviado}</td>
      <td>${envio.fechaHora}</td>
      <td>${envio.palabraArinc ?? "-"}</td>
      <td>${envio.estadoTransmision}</td>
    </tr>
  `).join("");
}

async function cargarDashboard() {
  const respuesta = await fetch("/api/sistema/dashboard");
  const dashboard = await respuesta.json();
  tarjetasDashboard.innerHTML = `
    <div class="tarjeta"><span>Instrumentos</span><strong>${dashboard.totalInstrumentos}</strong></div>
    <div class="tarjeta"><span>Envios</span><strong>${dashboard.totalEnvios}</strong></div>
    <div class="tarjeta"><span>Serial</span><strong>${dashboard.estadoSerial.conectado ? "Conectado" : "Desconectado"}</strong></div>
    <div class="tarjeta"><span>Sistema</span><strong>${dashboard.estadoSistema}</strong></div>
  `;
  tablaDashboard.innerHTML = dashboard.ultimosEnvios.map((envio) => `
    <tr>
      <td>${envio.id}</td>
      <td>${envio.nombre_instrumento}</td>
      <td>${envio.valor_enviado}</td>
      <td>${envio.fecha_hora}</td>
      <td>${envio.estado_validacion}</td>
    </tr>
  `).join("");
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const datosFormulario = new FormData(formulario);
  const tipoCodificacion = datosFormulario.get("tipoCodificacion");
  const configuracionDatos = tipoCodificacion === "BNR"
    ? {
        bitsDato: Number(datosFormulario.get("bitsDato")),
        resolucion: Number(datosFormulario.get("resolucion")),
        permiteNegativos: datosFormulario.get("permiteNegativos") === "true"
      }
    : tipoCodificacion === "BCD"
      ? { digitos: 5 }
      : { mascara: 0xffffffff };

  const respuesta = await fetch("/api/instrumentos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: datosFormulario.get("nombre"),
      descripcion: datosFormulario.get("descripcion"),
      valorMinimo: Number(datosFormulario.get("valorMinimo")),
      valorMaximo: Number(datosFormulario.get("valorMaximo")),
      unidadMedida: datosFormulario.get("unidadMedida"),
      labelOctal: datosFormulario.get("labelOctal"),
      sdi: Number(datosFormulario.get("sdi")),
      tipoCodificacion,
      configuracionDatos,
      ssm: Number(datosFormulario.get("ssm")),
      activo: datosFormulario.get("activo") !== null
    })
  });

  const resultado = await respuesta.json();
  mensaje.textContent = respuesta.ok ? "Instrumento creado." : resultado.error;
  if (respuesta.ok) {
    formulario.reset();
    await cargarInstrumentos();
  }
});

tabla.addEventListener("click", async (evento) => {
  const boton = evento.target.closest("[data-eliminar]");
  if (!boton) return;
  if (!confirm("¿Eliminar este instrumento?")) return;
  const respuesta = await fetch(`/api/instrumentos/${boton.dataset.eliminar}`, { method: "DELETE" });
  if (respuesta.ok) await cargarInstrumentos();
});

formularioEnvio.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const datos = new FormData(formularioEnvio);
  const respuesta = await fetch("/api/envios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      instrumentoId: Number(datos.get("instrumentoId")),
      valorEnviado: Number(datos.get("valorEnviado"))
    })
  });
  const resultado = await respuesta.json();
  mensajeEnvio.textContent = respuesta.ok ? "Envio creado." : resultado.error;
  if (respuesta.ok) {
    formularioEnvio.reset();
    await cargarEnvios();
  }
});

tablaEnvios.addEventListener("click", async (evento) => {
  const boton = evento.target.closest("[data-eliminar-envio]");
  if (!boton) return;
  if (!confirm("¿Eliminar este envio?")) return;
  await fetch(`/api/envios/${boton.dataset.eliminarEnvio}`, { method: "DELETE" });
  await cargarEnvios();
});

formularioGenerador.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const datos = new FormData(formularioGenerador);
  const respuesta = await fetch("/api/generador", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      instrumentoId: Number(datos.get("instrumentoId")),
      valor: Number(datos.get("valor"))
    })
  });

  async function actualizarEstadoSerial() {
    const respuesta = await fetch("/api/serial/estado");
    estadoSerial.textContent = JSON.stringify(await respuesta.json(), null, 2);
  }

  formularioSerial.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formularioSerial);
    const respuesta = await fetch("/api/serial/configurar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        puerto: datos.get("puerto"),
        velocidad: Number(datos.get("velocidad")),
        modo: datos.get("modo")
      })
    });
    if (!respuesta.ok) {
      estadoSerial.textContent = JSON.stringify(await respuesta.json(), null, 2);
    } else {
      await actualizarEstadoSerial();
    }
  });

  document.querySelector("#conectar-serial").addEventListener("click", async () => {
    await fetch("/api/serial/conectar", { method: "POST" });
    await actualizarEstadoSerial();
  });

  document.querySelector("#desconectar-serial").addEventListener("click", async () => {
    await fetch("/api/serial/desconectar", { method: "POST" });
    await actualizarEstadoSerial();
  });

  document.querySelector("#listar-puertos").addEventListener("click", async () => {
    const respuesta = await fetch("/api/serial/puertos");
    estadoSerial.textContent = JSON.stringify(await respuesta.json(), null, 2);
  });

  actualizarEstadoSerial();
  formularioTension.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formularioTension);
    const respuesta = await fetch("/api/tension/calcular", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instrumentoId: Number(datos.get("instrumentoId")),
        valor: Number(datos.get("valor")),
        tensionMinimaMilivoltios: Number(datos.get("tensionMinima")),
        tensionMaximaMilivoltios: Number(datos.get("tensionMaxima"))
      })
    });
    resultadoTension.textContent = JSON.stringify(await respuesta.json(), null, 2);
  });
  const resultado = await respuesta.json();

  if (!respuesta.ok) {
    mensajeGenerador.textContent = resultado.error;
    return;
  }

  mensajeGenerador.textContent = "Palabra generada.";
  resultadoGenerador.textContent = JSON.stringify(resultado, null, 2);
  bitsGenerador.innerHTML = resultado.binario
    .split("")
    .map((bit, indice) => {
      const posicion = indice + 1;
      let campo = "DATA";
      if (posicion <= 8) campo = "LABEL";
      else if (posicion <= 10) campo = "SDI";
      else if (posicion <= 29) campo = "DATA";
      else if (posicion <= 31) campo = "SSM";
      else campo = "PARITY";
      return `<span title="${campo} bit ${posicion}">${bit}</span>`;
    })
    .join("");
});

cargarInstrumentos();
cargarEnvios();
cargarDashboard();
