import {
  NEGOCIO,
  RESUMEN,
  RECIENTES,
  SOLICITUDES,
  TRABAJOS,
  CLIENTES,
  GUIA_EMPRESAS,
} from './data.js';

// ---------- formateo ----------

const fmtMonto = (n) =>
  n === null || n === undefined
    ? '—'
    : new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 0,
      }).format(n);

const fmtFecha = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '—';

const fmtFechaHora = (iso) =>
  iso ? new Date(iso).toLocaleString('es-AR') : '—';

const fmtHoras = (h) => {
  if (h === null || h === undefined) return '—';
  if (h < 1) return `${Math.round(h * 60)} min`;
  return `${h.toFixed(1)} h`;
};

const escapeHtml = (s) =>
  String(s)
    .replaceAll('&', '\u0026amp;')
    .replaceAll('<', '\u0026lt;')
    .replaceAll('>', '\u0026gt;')
    .replaceAll('"', '\u0026quot;');

// ---------- badges (mismos del panel) ----------

const BADGES_SOLICITUD = {
  recibida: ['Recibida', 'bg-zinc-800 text-zinc-300'],
  autorizada: ['Autorizada', 'bg-emerald-500/10 text-emerald-400'],
  presupuestada: ['Presupuestada', 'bg-amber-500/10 text-amber-400'],
  en_trabajo: ['En trabajo', 'bg-cyan-500/10 text-cyan-400'],
  cerrada: ['Cerrada', 'bg-emerald-500/10 text-emerald-400'],
  cancelada: ['Cancelada', 'bg-red-500/10 text-red-400'],
};

const BADGES_TRABAJO = {
  presupuestado: ['Presupuestado', 'bg-amber-500/10 text-amber-400'],
  aceptado: ['Aceptado', 'bg-emerald-500/10 text-emerald-400'],
  en_proceso: ['En proceso', 'bg-cyan-500/10 text-cyan-400'],
  pendiente_repuestos: ['Pendiente repuestos', 'bg-orange-500/10 text-orange-400'],
  segunda_intervencion: ['2.ª intervención', 'bg-violet-500/10 text-violet-400'],
  finalizado: ['Finalizado', 'bg-emerald-500/10 text-emerald-400'],
  cancelado: ['Cancelado', 'bg-red-500/10 text-red-400'],
};

const BADGES_CANAL = {
  whatsapp: ['WhatsApp', 'bg-emerald-500/10 text-emerald-400'],
  instagram: ['Instagram', 'bg-fuchsia-500/10 text-fuchsia-400'],
};

const ORIGENES = {
  manual: 'Manual',
  telefono: 'Teléfono',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  telegram: 'Telegram',
  cotizador: 'Cotizador',
  otro: 'Otro',
};

const ESTADOS_CICLO = [
  'recibida',
  'autorizada',
  'presupuestada',
  'en_trabajo',
  'cerrada',
  'cancelada',
];

const ESTADOS_TRABAJO = [
  ['presupuestado', 'Presupuestado'],
  ['aceptado', 'Aceptado'],
  ['en_proceso', 'En proceso'],
  ['pendiente_repuestos', 'Pendiente repuestos'],
  ['segunda_intervencion', '2.ª intervención'],
  ['finalizado', 'Finalizado'],
  ['cancelado', 'Cancelado'],
];

function badge(estado, mapa) {
  const [label, className] = mapa[estado] ?? [estado, 'bg-zinc-800 text-zinc-300'];
  return `<span class="inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${className}">${label}</span>`;
}

const badgeSolicitud = (e) => badge(e, BADGES_SOLICITUD);
const badgeTrabajo = (e) => badge(e, BADGES_TRABAJO);
const badgeCanal = (c) =>
  badge(c, BADGES_CANAL) ??
  `<span class="inline-flex rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-300">${c}</span>`;

// ---------- toast ----------

let toastTimer = null;
function toast(mensaje) {
  const el = document.getElementById('toast');
  el.textContent = mensaje;
  el.classList.remove('is-hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('is-hidden'), 3200);
}

// ---------- vistas ----------

function kpi(label, value, hint) {
  return `
    <div class="rounded-2xl border border-[#33415F] border-t-2 border-t-[#22E3E6] bg-[#1B2642] p-5">
      <p class="text-xs font-medium uppercase tracking-wide text-[#B8C4D6]">${label}</p>
      <p class="mt-2 break-words text-2xl font-semibold text-white">${value}</p>
      ${hint ? `<p class="mt-1 text-xs text-[#B8C4D6]">${hint}</p>` : ''}
    </div>`;
}

function renderDashboard() {
  const r = RESUMEN;
  const conv = (r.tasa_conversion ?? 0) * 100;
  const pico =
    (r.horarios_pico ?? []).length > 0
      ? r.horarios_pico.map((h) => `${String(h.hora).padStart(2, '0')}h`).join(' · ')
      : '—';

  const recientes = RECIENTES.map(
    (s) => `
      <li class="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="min-w-0">
          <p class="break-words text-sm leading-relaxed text-[#D5DCE8]">${escapeHtml(s.servicio)}</p>
          <p class="mt-0.5 text-xs text-[#B8C4D6]">${fmtFecha(s.created_at)}</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 sm:shrink-0">
          <span class="text-sm font-medium text-white">${fmtMonto(s.monto)}</span>
          ${badgeSolicitud(s.estado)}
        </div>
      </li>`
  ).join('');

  return `
    <h2 class="text-2xl font-semibold text-white">Dashboard</h2>
    <p class="mt-1 text-sm text-[#B8C4D6]">Últimos 30 días · tu negocio en un vistazo</p>

    <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      ${kpi('Consultas', String(r.total_solicitudes))}
      ${kpi('Conversión a trabajo', `${conv.toFixed(0)} %`, `${r.cotizaciones_aceptadas} aceptadas`)}
      ${kpi('Trabajos cerrados', String(r.trabajos_cerrados))}
      ${kpi('Ticket promedio', fmtMonto(r.ticket_promedio))}
      ${kpi('Tiempo de respuesta', fmtHoras(r.tiempo_respuesta_horas_prom), 'promedio entre consulta y respuesta')}
      ${kpi('Clientes recurrentes', String(r.clientes_recurrentes.con_mas_de_una), `de ${r.clientes_recurrentes.total_clientes} clientes`)}
      ${kpi('Horarios pico', pico, 'horas con más consultas')}
      ${kpi('Cotizaciones enviadas', String(r.cotizaciones_enviadas))}
    </div>

    <div class="mt-8 overflow-hidden rounded-2xl border border-[#33415F] bg-[#1B2642]">
      <div class="border-b border-[#33415F] bg-[#0B1630] px-5 py-4">
        <h3 class="text-sm font-semibold text-white">Consultas recientes</h3>
      </div>
      <ul class="divide-y divide-[#33415F]">${recientes}</ul>
    </div>`;
}

function formNuevaSolicitud(contactos) {
  const opciones = contactos
    .map((c) => `<option value="${c.id}">${escapeHtml(c.nombre ?? c.identificador)}</option>`)
    .join('');
  const origenes = Object.entries(ORIGENES)
    .map(([v, label]) => `<option value="${v}"${v === 'manual' ? ' selected' : ''}>${label}</option>`)
    .join('');

  return `
    <section class="rounded-2xl border border-[#33415F] bg-[#1B2642] p-5">
      <h3 class="mb-4 font-semibold text-white">Nueva solicitud</h3>
      <form data-demo-form="nueva-solicitud" class="grid gap-4 sm:grid-cols-2">
        <label class="text-sm text-[#B8C4D6] sm:col-span-2">
          Descripción *
          <textarea name="descripcion" required rows="3" placeholder="Qué necesita el cliente"
            class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]"></textarea>
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Cliente
          <select name="contacto_id" class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
            <option value="">Sin vincular</option>
            ${opciones}
          </select>
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Origen *
          <select name="origen" class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">${origenes}</select>
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Referencia externa (opcional)
          <input name="referencia_externa" type="text" maxlength="200" placeholder="Link, id de mensaje, nota"
            class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Próxima acción (opcional)
          <input name="proxima_accion" type="text" maxlength="200" placeholder="Ej. Llamar al cliente"
            class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Fecha próxima acción
          <input name="proxima_fecha" type="date"
            class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
        </label>
        <div class="sm:col-span-2">
          <button type="submit" class="rounded-lg bg-[#22E3E6] px-5 py-3 text-sm font-semibold text-[#0B1630] transition-colors hover:bg-[#71F2F3]">Crear solicitud</button>
        </div>
      </form>
    </section>`;
}

function renderSolicitudes() {
  const filas = SOLICITUDES.map((s) => {
    const vinculos = [
      s.cotizacion_id ? 'Presupuesto' : '',
      s.trabajo_id ? 'Trabajo' : '',
    ]
      .filter(Boolean)
      .join(' · ');

    return `
      <tr class="hover:bg-[#0B1630]/60">
        <td class="px-4 py-3">
          <a href="#/solicitudes/${s.id}" class="font-medium text-[#22E3E6] hover:underline">${escapeHtml(s.contacto?.nombre ?? 'Sin cliente')}</a>
        </td>
        <td class="max-w-xs truncate px-4 py-3 text-[#D5DCE8]">${escapeHtml(s.descripcion)}</td>
        <td class="px-4 py-3 capitalize text-zinc-300">${ORIGENES[s.origen] ?? s.origen}</td>
        <td class="px-4 py-3">
          ${badgeSolicitud(s.estado)}
          ${s.bloqueado ? '<span class="ml-2 rounded-full bg-orange-500/15 px-2 py-0.5 text-xs text-orange-400">Bloqueada</span>' : ''}
        </td>
        <td class="px-4 py-3 text-sm text-zinc-400">
          ${s.proxima_accion ?? '—'}${s.proxima_fecha ? ` · ${fmtFecha(s.proxima_fecha)}` : ''}
        </td>
        <td class="px-4 py-3 text-xs text-zinc-500">${vinculos || '—'}</td>
      </tr>`;
  }).join('');

  return `
    <div>
      <h2 class="text-2xl font-semibold text-white">Solicitudes</h2>
      <p class="mt-1 text-sm text-[#B8C4D6]">Solicitudes de servicio del negocio (modelo V3). Aisladas por negocio vía autenticación y RLS.</p>
    </div>

    ${formNuevaSolicitud(CLIENTES)}

    <section class="mt-6">
      <h3 class="mb-3 font-semibold text-white">Listado</h3>
      <div class="overflow-x-auto rounded-2xl border border-[#33415F] bg-[#1B2642]">
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead class="border-b border-[#33415F] bg-[#0B1630] text-xs uppercase text-[#B8C4D6]">
            <tr>
              <th class="px-4 py-3">Cliente</th>
              <th class="px-4 py-3">Descripción</th>
              <th class="px-4 py-3">Origen</th>
              <th class="px-4 py-3">Estado</th>
              <th class="px-4 py-3">Próxima</th>
              <th class="px-4 py-3">Vínculos</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#33415F]">${filas}</tbody>
        </table>
      </div>
      <p class="mt-3 text-xs text-zinc-600">Estados: ${ESTADOS_CICLO.join(' · ')} — bloqueo es metadata aparte del ciclo.</p>
    </section>`;
}

function renderSolicitud(id) {
  const s = SOLICITUDES.find((x) => x.id === id);
  if (!s) {
    return `
      <a href="#/solicitudes" class="text-sm text-[#22E3E6] hover:underline">← Volver a solicitudes</a>
      <p class="mt-4 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-4 text-sm text-zinc-400">No existe esa solicitud en la demo.</p>`;
  }

  const autorizacion = `
    <section class="rounded-2xl border border-[#33415F] bg-[#1B2642] p-5">
      <h3 class="mb-3 font-semibold text-white">Autorización (trazable)</h3>
      <dl class="grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt class="text-xs text-[#B8C4D6]">Autorizada por</dt>
          <dd class="mt-1 text-white">${s.autorizada_por ? escapeHtml(s.autorizada_por.slice(0, 8)) + '…' : 'Pendiente'}</dd>
        </div>
        <div>
          <dt class="text-xs text-[#B8C4D6]">Fecha</dt>
          <dd class="mt-1 text-white">${s.autorizada_en ? fmtFechaHora(s.autorizada_en) : '—'}</dd>
        </div>
        <div>
          <dt class="text-xs text-[#B8C4D6]">Notas</dt>
          <dd class="mt-1 text-[#D5DCE8]">${s.autorizacion_notas ? escapeHtml(s.autorizacion_notas) : '—'}</dd>
        </div>
      </dl>

      ${
        s.autorizada_en
          ? ''
          : `<form data-demo-form="autorizar" data-solicitud="${s.id}" class="mt-4 flex flex-col gap-3 sm:flex-row">
              <input type="hidden" name="id" value="${s.id}">
              <input name="autorizacion_notas" maxlength="500" placeholder="Notas de autorización (opcional)"
                class="min-w-0 flex-1 rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
              <button type="submit" class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700">Registrar autorización</button>
            </form>`
      }
    </section>`;

  const bloqueo = `
    <section class="rounded-2xl border border-[#33415F] bg-[#1B2642] p-5">
      <h3 class="mb-3 font-semibold text-white">Bloqueo (independiente del estado)</h3>
      <p class="mb-3 text-sm text-[#B8C4D6]">
        Motivo actual: ${s.bloqueo_motivo ? escapeHtml(s.bloqueo_motivo) : '—'}${s.bloqueo_fase ? ` · fase: ${s.bloqueo_fase}` : ''}
      </p>
      <form data-demo-form="bloqueo" data-solicitud="${s.id}" class="grid gap-3 sm:grid-cols-2">
        <input type="hidden" name="id" value="${s.id}">
        <label class="flex items-center gap-2 text-sm text-[#D5DCE8] sm:col-span-2">
          <input type="checkbox" name="bloqueado" value="si" ${s.bloqueado ? 'checked' : ''} class="size-4 accent-orange-500">
          Solicitud bloqueada
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Motivo
          <input name="bloqueo_motivo" maxlength="300" value="${s.bloqueo_motivo ? escapeHtml(s.bloqueo_motivo) : ''}"
            class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Fase del ciclo
          <select name="bloqueo_fase" class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
            ${ESTADOS_CICLO.filter((e) => e !== 'cerrada' && e !== 'cancelada')
              .map(
                (e) =>
                  `<option value="${e}"${(s.bloqueo_fase ?? s.estado) === e ? ' selected' : ''}>${e}</option>`
              )
              .join('')}
          </select>
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Próxima acción
          <input name="proxima_accion" maxlength="200" value="${s.proxima_accion ? escapeHtml(s.proxima_accion) : ''}"
            class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
        </label>
        <label class="text-sm text-[#B8C4D6]">
          Fecha
          <input name="proxima_fecha" type="date" value="${s.proxima_fecha ?? ''}"
            class="mt-1 w-full rounded-lg border border-[#33415F] bg-[#0B1630] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
        </label>
        <div class="sm:col-span-2">
          <button type="submit" class="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-700">Guardar bloqueo</button>
        </div>
      </form>
    </section>`;

  const vinculos = `
    <section class="rounded-2xl border border-[#33415F] bg-[#1B2642] p-5">
      <h3 class="mb-3 font-semibold text-white">Vínculos</h3>
      <ul class="space-y-2 text-sm text-[#D5DCE8]">
        <li>Presupuesto: ${s.cotizacion_id ? `<span class="text-[#22E3E6]">ver consulta/presupuesto</span>` : 'sin vincular (path B)'}</li>
        <li>Trabajo: ${s.trabajo_id ? `<a href="#/trabajos" class="text-[#22E3E6] hover:underline">ver en trabajos</a>` : 'sin crear aún'}</li>
      </ul>
      ${
        s.trabajo_id
          ? ''
          : `<form data-demo-form="crear-trabajo" data-solicitud="${s.id}" class="mt-4">
              <input type="hidden" name="id" value="${s.id}">
              <button type="submit" class="rounded-lg bg-[#22E3E6] px-4 py-2 text-sm font-semibold text-[#0B1630] transition-colors hover:bg-[#71F2F3]">Crear trabajo desde solicitud (panel_crear_trabajo_v3)</button>
              <p class="mt-2 text-xs text-zinc-500">Requiere presupuesto aceptado o autorización trazable (contrato V3).</p>
            </form>`
      }
    </section>`;

  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <a href="#/solicitudes" class="text-sm text-[#22E3E6] hover:underline">← Solicitudes</a>
          <h2 class="mt-1 text-2xl font-semibold text-white">Solicitud de servicio</h2>
        </div>
        <div class="flex items-center gap-2">
          ${badgeSolicitud(s.estado)}
          ${s.bloqueado ? '<span class="rounded-full bg-orange-500/15 px-2 py-0.5 text-xs text-orange-400">Bloqueada</span>' : ''}
        </div>
      </div>

      <section class="rounded-2xl border border-[#33415F] bg-[#1B2642] p-5">
        <h3 class="mb-4 font-semibold text-white">Datos</h3>
        <dl class="grid gap-4 sm:grid-cols-2">
          <div>
            <dt class="text-xs text-[#B8C4D6]">Cliente</dt>
            <dd class="mt-1 text-white">${escapeHtml(s.contacto?.nombre ?? 'Sin vincular')}</dd>
          </div>
          <div>
            <dt class="text-xs text-[#B8C4D6]">Origen</dt>
            <dd class="mt-1 capitalize text-white">${ORIGENES[s.origen] ?? s.origen}</dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="text-xs text-[#B8C4D6]">Descripción</dt>
            <dd class="mt-1 whitespace-pre-wrap text-[#D5DCE8]">${escapeHtml(s.descripcion)}</dd>
          </div>
          <div>
            <dt class="text-xs text-[#B8C4D6]">Referencia externa</dt>
            <dd class="mt-1 break-all text-[#D5DCE8]">${s.referencia_externa ? escapeHtml(s.referencia_externa) : '—'}</dd>
          </div>
          <div>
            <dt class="text-xs text-[#B8C4D6]">Creada</dt>
            <dd class="mt-1 text-[#D5DCE8]">${fmtFechaHora(s.created_at)}</dd>
          </div>
          <div>
            <dt class="text-xs text-[#B8C4D6]">Próxima acción</dt>
            <dd class="mt-1 text-[#D5DCE8]">${s.proxima_accion ? escapeHtml(s.proxima_accion) : '—'}${s.proxima_fecha ? ` · ${fmtFecha(s.proxima_fecha)}` : ''}</dd>
          </div>
          <div>
            <dt class="text-xs text-[#B8C4D6]">Ciclo de estados</dt>
            <dd class="mt-1 text-xs text-zinc-500">${ESTADOS_CICLO.join(' → ')}</dd>
          </div>
        </dl>
      </section>

      ${autorizacion}
      ${bloqueo}
      ${vinculos}
    </div>`;
}

function accionesTrabajo(t) {
  const opciones = ESTADOS_TRABAJO.map(
    ([value, label]) =>
      `<option value="${value}"${t.estado === value ? ' selected' : ''}>${label}</option>`
  ).join('');

  return `
    <select data-trabajo-estado="${t.job_id}" aria-label="Estado del trabajo de ${escapeHtml(t.cliente ?? 'cliente')}"
      class="min-w-[125px] rounded-lg border border-[#33415F] bg-[#0B1630] p-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#22E3E6]">
      ${opciones}
    </select>
    <button type="button" data-demo-action="guardar-estado" data-trabajo="${t.job_id}"
      class="rounded-lg bg-[#22E3E6] px-3 py-2 text-xs font-semibold text-[#0B1630] transition-colors hover:bg-[#71F2F3] focus:outline-none focus:ring-2 focus:ring-white">
      Guardar
    </button>`;
}

function renderTrabajos() {
  const cards = TRABAJOS.map(
    (t) => `
      <article class="rounded-2xl border border-[#33415F] bg-[#1B2642] p-4">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs text-[#B8C4D6]">CLIENTE</p>
            <h3 class="mt-1 break-words font-semibold text-white">${escapeHtml(t.cliente ?? 'Sin nombre')}</h3>
          </div>
          <div class="shrink-0" data-badge-trabajo="${t.job_id}">${badgeTrabajo(t.estado)}</div>
        </div>
        <div class="mt-4">
          <p class="text-xs text-[#B8C4D6]">DESCRIPCIÓN</p>
          <p class="mt-1 break-words text-sm leading-relaxed text-[#D5DCE8]">${escapeHtml(t.descripcion ?? '—')}</p>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-3 border-t border-[#33415F] pt-3">
          <div>
            <p class="text-xs text-[#B8C4D6]">MONTO</p>
            <p class="mt-1 font-semibold text-white">${fmtMonto(t.monto)}</p>
          </div>
          <div>
            <p class="text-xs text-[#B8C4D6]">FECHA</p>
            <p class="mt-1 text-sm text-white">${fmtFecha(t.fecha_inicio ?? t.created_at)}</p>
          </div>
        </div>
        <div class="mt-4 flex flex-col gap-2 border-t border-[#33415F] pt-4">
          <p class="text-xs font-medium text-[#B8C4D6]">ACTUALIZAR ESTADO</p>
          ${accionesTrabajo(t)}
        </div>
      </article>`
  ).join('');

  const filas = TRABAJOS.map(
    (t) => `
      <tr class="transition-colors hover:bg-[#0B1630]/60">
        <td class="px-5 py-3 text-zinc-100">${escapeHtml(t.cliente ?? 'Sin nombre')}</td>
        <td class="min-w-64 max-w-lg px-5 py-3 text-[#D5DCE8]">${escapeHtml(t.descripcion ?? '—')}</td>
        <td class="px-5 py-3" data-badge-trabajo="${t.job_id}">${badgeTrabajo(t.estado)}</td>
        <td class="px-5 py-3 text-zinc-300">${fmtMonto(t.monto)}</td>
        <td class="px-5 py-3 text-zinc-500">${fmtFecha(t.fecha_inicio ?? t.created_at)}</td>
        <td class="px-5 py-3"><div class="flex items-center gap-2">${accionesTrabajo(t)}</div></td>
      </tr>`
  ).join('');

  return `
    <div>
      <h2 class="text-2xl font-semibold text-white">Trabajos</h2>
      <p class="mt-1 text-sm text-[#B8C4D6]">Trabajos presupuestados, aceptados, en proceso, finalizados y cancelados de tu negocio.</p>
    </div>

    <div class="mt-6 space-y-3 lg:hidden">${cards}</div>

    <div class="mt-6 hidden overflow-x-auto rounded-2xl border border-[#33415F] bg-[#1B2642] lg:block">
      <table class="w-full min-w-[980px] text-left text-sm">
        <thead class="border-b border-[#33415F] bg-[#0B1630] text-xs uppercase tracking-wide text-[#B8C4D6]">
          <tr>
            <th class="px-5 py-3 font-medium">Cliente</th>
            <th class="px-5 py-3 font-medium">Descripción</th>
            <th class="px-5 py-3 font-medium">Estado</th>
            <th class="px-5 py-3 font-medium">Monto</th>
            <th class="px-5 py-3 font-medium">Fecha</th>
            <th class="px-5 py-3 font-medium">Acción</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#33415F]">${filas}</tbody>
      </table>
    </div>`;
}

function renderClientes() {
  const cards = CLIENTES.map(
    (c) => `
      <article class="rounded-2xl border border-[#33415F] bg-[#1B2642] p-4">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs text-[#B8C4D6]">CLIENTE</p>
            <h3 class="mt-1 break-words font-semibold text-white">${escapeHtml(c.nombre ?? 'Sin nombre')}</h3>
          </div>
          <div class="shrink-0">${badgeCanal(c.canal)}</div>
        </div>
        <div class="mt-4">
          <p class="text-xs text-[#B8C4D6]">CONTACTO</p>
          <p class="mt-1 break-all text-sm text-[#D5DCE8]">${escapeHtml(c.identificador ?? '—')}</p>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-3 border-t border-[#33415F] pt-3">
          <div>
            <p class="text-xs text-[#B8C4D6]">ACTIVIDAD</p>
            <p class="mt-1 text-sm font-medium text-white">${c.consultas} ${c.consultas === 1 ? 'consulta' : 'consultas'}</p>
          </div>
          <div>
            <p class="text-xs text-[#B8C4D6]">ALTA</p>
            <p class="mt-1 text-sm text-white">${fmtFecha(c.created_at)}</p>
          </div>
        </div>
      </article>`
  ).join('');

  const filas = CLIENTES.map(
    (c) => `
      <tr class="transition-colors hover:bg-[#0B1630]/60">
        <td class="px-5 py-3 font-medium text-white">${escapeHtml(c.nombre ?? 'Sin nombre')}</td>
        <td class="min-w-[180px] max-w-sm break-all px-5 py-3 text-[#D5DCE8]">${escapeHtml(c.identificador)}</td>
        <td class="px-5 py-3">${badgeCanal(c.canal)}</td>
        <td class="px-5 py-3 text-zinc-300">${c.consultas} ${c.consultas === 1 ? 'consulta' : 'consultas'}</td>
        <td class="px-5 py-3 text-zinc-500">${fmtFecha(c.created_at)}</td>
      </tr>`
  ).join('');

  return `
    <div>
      <h2 class="text-2xl font-semibold text-white">Clientes</h2>
      <p class="mt-1 text-sm text-[#B8C4D6]">Contactos de tu negocio, ordenados por actividad reciente.</p>
    </div>

    <div class="mt-6 space-y-3 lg:hidden">${cards}</div>

    <div class="mt-6 hidden overflow-x-auto rounded-2xl border border-[#33415F] bg-[#1B2642] lg:block">
      <table class="w-full min-w-[760px] text-left text-sm">
        <thead class="border-b border-[#33415F] bg-[#0B1630] text-xs uppercase tracking-wide text-[#B8C4D6]">
          <tr>
            <th class="px-5 py-3 font-medium">Nombre</th>
            <th class="px-5 py-3 font-medium">Contacto</th>
            <th class="px-5 py-3 font-medium">Canal</th>
            <th class="px-5 py-3 font-medium">Actividad</th>
            <th class="px-5 py-3 font-medium">Alta</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#33415F]">${filas}</tbody>
      </table>
    </div>`;
}

function renderAyuda() {
  const cards = GUIA_EMPRESAS.map(
    (g) => `
      <article class="rounded-2xl border border-[#33415F] bg-[#1B2642] p-5">
        <h3 class="font-semibold text-white">${escapeHtml(g.titulo)}</h3>
        <p class="mt-2 text-sm leading-relaxed text-[#B8C4D6]">${escapeHtml(g.pasos)}</p>
      </article>`
  ).join('');

  return `
    <div>
      <h2 class="text-2xl font-semibold text-white">Ayuda</h2>
      <p class="mt-1 text-sm text-[#B8C4D6]">Guía de uso de Maestranza Empresas.</p>
    </div>
    <div class="mt-6 grid gap-4 sm:grid-cols-2">${cards}</div>`;
}

// ---------- router ----------

const TITULOS = {
  dashboard: 'Dashboard',
  solicitudes: 'Solicitudes',
  solicitud: 'Solicitudes',
  trabajos: 'Trabajos',
  clientes: 'Clientes',
  ayuda: 'Ayuda',
};

const NAV_ASOCIADA = {
  dashboard: 'dashboard',
  solicitudes: 'solicitudes',
  solicitud: 'solicitudes',
  trabajos: 'trabajos',
  clientes: 'clientes',
  ayuda: 'ayuda',
};

const RENDER = {
  dashboard: renderDashboard,
  solicitudes: renderSolicitudes,
  trabajos: renderTrabajos,
  clientes: renderClientes,
  ayuda: renderAyuda,
};

function setView(view, arg) {
  const existe = view in TITULOS;
  const nombre = existe ? view : 'dashboard';

  if (nombre === 'solicitud') {
    document.getElementById('view-solicitud').innerHTML = renderSolicitud(arg);
  } else {
    const contenedor = document.getElementById(`view-${nombre}`);
    if (contenedor.dataset.rendered !== '1') {
      contenedor.innerHTML = RENDER[nombre]();
      contenedor.dataset.rendered = '1';
    }
  }

  document.querySelectorAll('.view').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.view === nombre);
  });

  const navKey = NAV_ASOCIADA[nombre];
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.nav === navKey);
  });

  document.getElementById('view-title').textContent = TITULOS[nombre];
  window.scrollTo({ top: 0 });
  document.querySelector('main').scrollTo?.({ top: 0 });

  const detalle = document.querySelector('details[open]');
  if (detalle) detalle.open = false;
}

function parseHash() {
  const bruto = window.location.hash.replace(/^#\/?/, '');
  const [vista, arg] = bruto.split('/');
  return { vista: vista || 'dashboard', arg };
}

function rutaActual() {
  const { vista, arg } = parseHash();
  if (vista === 'solicitudes' && arg) return { vista: 'solicitud', arg };
  return { vista, arg };
}

function router() {
  const { vista, arg } = rutaActual();
  setView(vista, arg);
}

// ---------- interacciones simuladas ----------

function refrescarVistaActual() {
  const { vista, arg } = rutaActual();
  if (vista === 'solicitud') {
    document.getElementById('view-solicitud').innerHTML = renderSolicitud(arg);
    return;
  }
  const contenedor = document.getElementById(`view-${vista}`);
  if (contenedor) {
    contenedor.innerHTML = RENDER[vista]();
    contenedor.dataset.rendered = '1';
  }
}

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-demo-form]');
  if (!form) return;
  e.preventDefault();

  const tipo = form.dataset.demoForm;

  if (tipo === 'autorizar') {
    const s = SOLICITUDES.find((x) => x.id === form.dataset.solicitud);
    const notas = form.autorizacion_notas.value.trim();
    if (s) {
      s.autorizada_en = new Date().toISOString();
      s.autorizada_por = 'a1c9e3f5-77d2-4b6e-9c11-2f8ad4e7b610';
      s.autorizacion_notas = notas || null;
      if (s.estado === 'recibida') s.estado = 'autorizada';
    }
    refrescarVistaActual();
    toast('Autorización registrada (demostración — no se guardó nada)');
    return;
  }

  if (tipo === 'bloqueo') {
    const s = SOLICITUDES.find((x) => x.id === form.dataset.solicitud);
    if (s) {
      s.bloqueado = form.bloqueado.checked;
      s.bloqueo_motivo = form.bloqueo_motivo.value.trim() || null;
      s.bloqueo_fase = s.bloqueado ? form.bloqueo_fase.value : null;
      s.proxima_accion = form.proxima_accion.value.trim() || null;
      s.proxima_fecha = form.proxima_fecha.value || null;
    }
    refrescarVistaActual();
    toast('Bloqueo actualizado (demostración — no se guardó nada)');
    return;
  }

  if (tipo === 'crear-trabajo') {
    const s = SOLICITUDES.find((x) => x.id === form.dataset.solicitud);
    if (s) s.trabajo_id = 'job-demo';
    refrescarVistaActual();
    toast('Trabajo creado desde solicitud (demostración — no se guardó nada)');
    return;
  }

  if (tipo === 'nueva-solicitud') {
    form.reset();
    toast('Solicitud creada (demostración — no se guardó nada)');
  }
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-demo-action]');
  if (!btn) return;

  const accion = btn.dataset.demoAction;

  if (accion === 'guardar-estado') {
    const jobId = btn.dataset.trabajo;
    const select = btn.parentElement?.querySelector(`select[data-trabajo-estado="${jobId}"]`);
    const trabajo = TRABAJOS.find((t) => t.job_id === jobId);
    if (select && trabajo) {
      trabajo.estado = select.value;
      document
        .querySelectorAll(`[data-badge-trabajo="${jobId}"]`)
        .forEach((el) => (el.innerHTML = badgeTrabajo(trabajo.estado)));
    }
    toast('Estado actualizado (demostración — no se guardó nada)');
    return;
  }

  if (accion === 'logout') {
    toast('Demostración: no hay sesión real que cerrar');
  }
});

// ---------- init ----------

document.getElementById('sidebar-empresa').textContent = NEGOCIO.empresa;
document.getElementById('sidebar-empresa-mobile').textContent = NEGOCIO.empresa;
document.getElementById('user-name').textContent = NEGOCIO.usuario;
document.getElementById('user-initial').textContent = NEGOCIO.usuario.charAt(0).toUpperCase();

window.addEventListener('hashchange', router);
router();
