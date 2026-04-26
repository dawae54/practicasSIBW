document.addEventListener('DOMContentLoaded', function () {
    const panelTrigger = document.querySelector('.panel-trigger');
    const panelDerecha = document.querySelector('.panel-derecha');
    const listaComentarios = document.querySelector('.lista-comentarios');
    const botonNuevoComentario = document.querySelector('.btn-nuevo-comentario');
    const contenedorAccion = botonNuevoComentario ? botonNuevoComentario.closest('li') : null;
    const tituloComentarios = panelDerecha ? panelDerecha.querySelector('h2') : null;

    // Permite reutilizar este fichero en otras páginas sin romper si no existe el panel.
    if (!panelTrigger || !panelDerecha || !listaComentarios || !botonNuevoComentario || !contenedorAccion || !tituloComentarios) {
        return;
    }

    const comentariosGuardados = [
        {
            autor: 'Laura Jimenez',
            email: 'laura@example.com',
            fechaHora: '24/03/2026 18:42',
            texto: 'Muy util la nueva plataforma, he reportado una farola averiada y se ha tramitado rapido.'
        },
        {
            autor: 'Miguel Rojas',
            email: 'miguel@example.com',
            fechaHora: '25/03/2026 09:15',
            texto: 'El seguimiento del estado de la incidencia funciona bien y se entiende perfectamente.'
        },
        {
            autor: 'Ana Carmona',
            email: 'ana@example.com',
            fechaHora: '26/03/2026 21:07',
            texto: 'Seria genial poder filtrar por barrios, pero en general la herramienta esta muy bien.'
        }
    ];

    const localidadesCercanas = [
        'Priego',
        'Carcabuey',
        'Almedinilla',
        'Luque',
        'Rute',
        'Cabra',
        'Iznajar',
        'Iznájar',
        'Zuheros',
        'Baena'
    ];

    function escaparParaRegex(texto) {
        return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    const patronLocalidades = new RegExp(
        '(?<![\\p{L}\\p{M}-])(' + localidadesCercanas.map(escaparParaRegex).join('|') + ')(?![\\p{L}\\p{M}-])',
        'giu'
    );

    function abrirPanel() {
        panelDerecha.classList.add('abierto');
    }

    function cerrarPanel() {
        panelDerecha.classList.remove('abierto');
    }

    panelTrigger.addEventListener('mouseenter', abrirPanel);
    panelTrigger.addEventListener('click', abrirPanel);

    document.addEventListener('click', function (event) {
        const rutaEvento = event.composedPath();
        const clicEnPanel = rutaEvento.includes(panelDerecha);
        const clicEnTrigger = rutaEvento.includes(panelTrigger);

        if (!clicEnPanel && !clicEnTrigger) {
            cerrarPanel();
        }
    });

    function obtenerFechaHoraActual() {
        return new Intl.DateTimeFormat('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(new Date());
    }

    function crearComentarioElemento(comentario) {
        const elemento = document.createElement('li');
        elemento.className = 'comentario';

        const autor = document.createElement('p');
        autor.className = 'autor';
        autor.textContent = comentario.autor;

        const fechaHora = document.createElement('p');
        fechaHora.className = 'fecha-hora';
        fechaHora.textContent = comentario.fechaHora;

        const textoComentario = document.createElement('p');
        textoComentario.className = 'texto';
        textoComentario.textContent = comentario.texto;

        elemento.appendChild(autor);
        elemento.appendChild(fechaHora);
        elemento.appendChild(textoComentario);

        return elemento;
    }

    function renderizarComentariosIniciales() {
        comentariosGuardados.forEach(function (comentario) {
            listaComentarios.appendChild(crearComentarioElemento(comentario));
        });
    }

    function insertarComentarioEnLista(comentario) {
        const nuevoElemento = crearComentarioElemento(comentario);
        const primerComentario = listaComentarios.querySelector('.comentario');

        if (primerComentario) {
            listaComentarios.insertBefore(nuevoElemento, primerComentario);
        }
        else {
            listaComentarios.appendChild(nuevoElemento);
        }
    }

    function mostrarBotonNuevoComentario() {
        contenedorAccion.innerHTML = '';

        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'btn-nuevo-comentario';
        boton.textContent = 'Nuevo comentario';
        boton.addEventListener('click', mostrarFormularioComentario);

        contenedorAccion.appendChild(boton);
    }

    function mostrarFormularioComentario() {
        contenedorAccion.innerHTML = '';

        const formulario = document.createElement('form');
        formulario.className = 'form-comentario';

        formulario.innerHTML = [
            '<label for="nombre-comentario">Nombre</label>',
            '<input id="nombre-comentario" name="nombre" type="text" required>',
            '<label for="email-comentario">E-mail</label>',
            '<input id="email-comentario" name="email" type="email" pattern="^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$" required>',
            '<label for="texto-comentario">Texto del comentario</label>',
            '<textarea id="texto-comentario" name="texto" rows="3" required></textarea>',
            '<button type="submit" class="btn-enviar-comentario">Enviar</button>'
        ].join('');

        const campoEmail = formulario.elements.email;
        const campoTexto = formulario.elements.texto;

        function actualizarMensajeEmail() {
            if (campoEmail.validity.patternMismatch) {
                campoEmail.setCustomValidity('E-mail no válido');
            }
            else {
                campoEmail.setCustomValidity('');
            }
        }

        campoEmail.addEventListener('invalid', function () {
            actualizarMensajeEmail();
        });

        campoEmail.addEventListener('input', function () {
            actualizarMensajeEmail();
        });

        campoTexto.addEventListener('input', function () {
            const textoActual = campoTexto.value;
            const textoTransformado = textoActual.replace(patronLocalidades, function (coincidencia) {
                return coincidencia.toUpperCase();
            });

            if (textoTransformado !== textoActual) {
                campoTexto.value = textoTransformado;
            }
        });

        formulario.addEventListener('submit', function (event) {
            event.preventDefault();

            if (!formulario.reportValidity()) {
                return;
            }

            const nombre = formulario.elements.nombre.value.trim();
            const email = formulario.elements.email.value.trim();
            const texto = formulario.elements.texto.value.trim();

            if (!nombre || !email || !texto) {
                return;
            }

            const nuevoComentario = {
                autor: nombre,
                email: email,
                fechaHora: obtenerFechaHoraActual(),
                texto: texto
            };

            comentariosGuardados.unshift(nuevoComentario);

            insertarComentarioEnLista(nuevoComentario);
            mostrarBotonNuevoComentario();
        });

        contenedorAccion.appendChild(formulario);
        formulario.elements.nombre.focus();
    }

    botonNuevoComentario.addEventListener('click', mostrarFormularioComentario);
    tituloComentarios.textContent = 'Comentarios';
    renderizarComentariosIniciales();
});
