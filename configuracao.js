
(() => {
    "use strict";

    // ==========================================
    // CONFIGURAÇÕES
    // ==========================================

    const TOTAL_ITENS_INICIAL = 39;
    const TOTAL_CARTELA = 24;
    const ITENS_POR_PAGINA = 10;

    const salaId = localStorage.getItem("salaId") || "sem-sala";

    const papelSala = (
        localStorage.getItem("papelSala") || ""
    ).trim().toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const ehAnfitriao = papelSala === "anfitriao";

    if (!ehAnfitriao) return;

    // ==========================================
    // ARMAZENAMENTO
    // ==========================================

    const chaveItens = `bingo_itens_${salaId}`;
    const chaveDetalhesItens = `bingo_detalhes_itens_${salaId}`;

    function carregarDados(chave, padrao) {
        try {
            const dados = localStorage.getItem(chave);
            return dados ? JSON.parse(dados) : padrao;
        } catch (erro) {
            console.error("Erro ao carregar configuração:", erro);
            return padrao;
        }
    }

    function salvarDados(chave, dados) {
        try {
            localStorage.setItem(chave, JSON.stringify(dados));
            return true;
        } catch (erro) {
            console.error("Erro ao salvar configuração:", erro);

            alert(
                "Não foi possível salvar. A imagem pode ser muito grande ou o armazenamento do navegador pode estar cheio."
            );

            return false;
        }
    }

    let listaIdsItens = carregarDados(
        chaveItens,
        Array.from(
            { length: TOTAL_ITENS_INICIAL },
            (_, indice) => indice + 1
        )
    );

    if (!Array.isArray(listaIdsItens)) {
        listaIdsItens = Array.from(
            { length: TOTAL_ITENS_INICIAL },
            (_, indice) => indice + 1
        );
    }

    listaIdsItens = [...new Set(
        listaIdsItens.filter(id =>
            Number.isInteger(id) && id > 0
        )
    )].sort((a, b) => a - b);

    if (listaIdsItens.length === 0) {
        listaIdsItens = Array.from(
            { length: TOTAL_ITENS_INICIAL },
            (_, indice) => indice + 1
        );
    }

    let detalhesItens = carregarDados(
        chaveDetalhesItens,
        {}
    );

    if (
        !detalhesItens ||
        typeof detalhesItens !== "object" ||
        Array.isArray(detalhesItens)
    ) {
        detalhesItens = {};
    }

    function formatarNumero(id) {
        return String(id).padStart(2, "0");
    }

    function obterItem(id) {
        const detalhes = detalhesItens[id] || {};

        return {
            id,
            nome: detalhes.nome || `Item ${formatarNumero(id)}`,
            imagem: detalhes.imagem ||
                `assets/item${formatarNumero(id)}.png`
        };
    }

    function obterProximoId() {
        return listaIdsItens.length > 0
            ? Math.max(...listaIdsItens) + 1
            : 1;
    }

    function persistirConfiguracao() {
        const itensSalvos = salvarDados(
            chaveItens,
            listaIdsItens
        );

        const detalhesSalvos = salvarDados(
            chaveDetalhesItens,
            detalhesItens
        );

        return itensSalvos && detalhesSalvos;
    }

    // ==========================================
    // ESTILOS
    // ==========================================

    const estilo = document.createElement("style");

    estilo.textContent = `
        #config-menu-radial {
            position: fixed;
            top: 22px;
            right: 22px;
            z-index: 5000;
            width: 58px;
            height: 58px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: inherit;
        }

        #config-menu-radial button {
            cursor: pointer;
            font-family: inherit;
        }

        #config-botao-engrenagem {
            width: 58px;
            height: 58px;
            border: none;
            border-radius: 50%;
            background: #2e7d32;
            color: white;
            font-size: 29px;
            box-shadow: 0 4px 12px rgba(0,0,0,.2);
            transition: transform .25s ease, background .25s ease;
            z-index: 2;
        }

        #config-botao-engrenagem:hover {
            background: #256628;
        }

        #config-menu-radial.aberto #config-botao-engrenagem {
            transform: rotate(45deg);
        }

        .config-opcao-menu {
            position: absolute;
            width: 48px;
            height: 48px;
            border: none;
            border-radius: 50%;
            background: #ffffff;
            color: #285d2c;
            font-size: 21px;
            box-shadow: 0 3px 10px rgba(0,0,0,.2);
            opacity: 0;
            pointer-events: none;
            transform: scale(.5);
            transition: .25s ease;
        }

        #config-menu-radial.aberto .config-opcao-menu {
            opacity: 1;
            pointer-events: auto;
            transform: scale(1);
        }

        #config-opcao-itens {
            top: 68px;
            right: 5px;
        }

        #config-opcao-jogadores {
            top: 126px;
            right: 5px;
        }

        #config-opcao-fechar {
            top: 184px;
            right: 5px;
        }

        #config-painel-fundo {
            position: fixed;
            inset: 0;
            z-index: 4900;
            background: rgba(0,0,0,.48);
            display: none;
            align-items: center;
            justify-content: center;
            padding: 18px;
            box-sizing: border-box;
        }

        #config-painel-fundo.aberto {
            display: flex;
        }

        #config-painel {
            width: min(760px, 100%);
            max-height: 88vh;
            overflow-y: auto;
            background: #f4ecd9;
            border-radius: 20px;
            padding: 22px;
            box-sizing: border-box;
            box-shadow: 0 8px 30px rgba(0,0,0,.25);
            color: #29251e;
        }

        #config-painel h2 {
            text-align: center;
            font-size: 22px;
            margin: 0 0 8px;
        }

        #config-painel .config-descricao {
            text-align: center;
            font-size: 13px;
            opacity: .75;
            margin: 0 0 18px;
        }

        #config-painel-topo {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            margin-bottom: 16px;
        }

        #config-painel-topo h2 {
            margin: 0;
        }

        #config-fechar-painel {
            width: 38px;
            height: 38px;
            flex-shrink: 0;
            border: none;
            border-radius: 50%;
            background: #ded2b9;
            font-size: 23px;
        }

        #config-grade-itens {
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 10px;
        }

        .config-quadrado-item {
            position: relative;
            min-width: 0;
            min-height: 112px;
            border-radius: 12px;
            background: #fffaf0;
            border: 1px solid rgba(0,0,0,.1);
            padding: 8px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 5px;
            box-sizing: border-box;
        }

        .config-quadrado-item img {
            width: 58px;
            height: 58px;
            object-fit: contain;
        }

        .config-quadrado-item .config-numero {
            position: absolute;
            top: 5px;
            left: 7px;
            font-size: 10px;
            font-weight: 800;
            opacity: .65;
        }

        .config-quadrado-item small {
            width: 100%;
            overflow-wrap: anywhere;
            text-align: center;
            font-size: 10px;
            font-weight: 700;
        }

        .config-adicionar {
            border: 2px dashed #4c8b50;
            color: #2e7d32;
            cursor: pointer;
            font-size: 36px;
            font-weight: 700;
        }

        .config-adicionar small {
            font-size: 10px;
        }

        .config-editar,
        .config-remover {
            position: absolute;
            top: 5px;
            width: 25px;
            height: 25px;
            border: none;
            border-radius: 50%;
            color: white;
            font-size: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .config-editar {
            right: 33px;
            background: #477cba;
        }

        .config-remover {
            right: 5px;
            background: #bd4848;
        }

        #config-total-itens {
            text-align: center;
            font-size: 12px;
            margin: 16px 0 10px;
            font-weight: 700;
        }

        #config-ver-mais {
            display: block;
            margin: 12px auto 0;
            padding: 10px 20px;
            border: none;
            border-radius: 20px;
            background: #ded2b9;
            font-weight: 800;
        }

        #config-editor-fundo {
            position: fixed;
            inset: 0;
            z-index: 6000;
            background: rgba(0,0,0,.58);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            box-sizing: border-box;
        }

        #config-editor {
            width: min(420px, 100%);
            background: #fffaf0;
            border-radius: 17px;
            padding: 22px;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        #config-editor h3 {
            text-align: center;
            margin: 0 0 5px;
        }

        #config-editor input[type="text"] {
            width: 100%;
            padding: 12px;
            border: 1px solid #c9bda5;
            border-radius: 9px;
            box-sizing: border-box;
            font-size: 15px;
        }

        #config-editor label {
            font-size: 13px;
            font-weight: 700;
        }

        #config-editor input[type="file"] {
            max-width: 100%;
            font-size: 12px;
        }

        #config-preview {
            min-height: 105px;
            border: 1px dashed #b9aa8e;
            border-radius: 10px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 5px;
            padding: 8px;
            box-sizing: border-box;
            color: #776d5d;
            font-size: 12px;
        }

        #config-preview img {
            width: 82px;
            height: 82px;
            object-fit: contain;
        }

        #config-preview img[hidden] {
            display: none;
        }

        #config-editor-botoes {
            display: flex;
            gap: 10px;
        }

        #config-editor-botoes button {
            flex: 1;
            padding: 12px 8px;
            border: none;
            border-radius: 9px;
            font-weight: 800;
        }

        #config-cancelar {
            background: #ded2b9;
        }

        #config-salvar {
            background: #2e7d32;
            color: white;
        }

        @media (max-width: 600px) {
            #config-menu-radial {
                top: calc(10px + env(safe-area-inset-top));
                right: calc(10px + env(safe-area-inset-right));
                transform: scale(.88);
                transform-origin: top right;
            }

            #config-painel {
                padding: 16px;
                max-height: 86vh;
            }

            #config-grade-itens {
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 8px;
            }

            .config-quadrado-item {
                min-height: 105px;
            }
        }
    `;

    document.head.appendChild(estilo);

    // ==========================================
    // CRIAR MENU
    // ==========================================

    const menu = document.createElement("div");

    menu.id = "config-menu-radial";

    menu.innerHTML = `
        <button
            type="button"
            id="config-botao-engrenagem"
            aria-label="Abrir configurações"
            aria-expanded="false"
        >⚙</button>

        <button
            type="button"
            class="config-opcao-menu"
            id="config-opcao-itens"
            title="Configurar itens"
            aria-label="Configurar itens"
        >▦</button>

        <button
            type="button"
            class="config-opcao-menu"
            id="config-opcao-jogadores"
            title="Ver jogadores"
            aria-label="Ver jogadores"
        >♟</button>

        <button
            type="button"
            class="config-opcao-menu"
            id="config-opcao-fechar"
            title="Fechar menu"
            aria-label="Fechar menu"
        >×</button>
    `;

    document.body.appendChild(menu);

    const botaoEngrenagem = document.getElementById(
        "config-botao-engrenagem"
    );

    const botaoItens = document.getElementById(
        "config-opcao-itens"
    );

    const botaoJogadores = document.getElementById(
        "config-opcao-jogadores"
    );

    const botaoFechar = document.getElementById(
        "config-opcao-fechar"
    );

    function abrirMenu() {
        menu.classList.add("aberto");
        botaoEngrenagem.setAttribute("aria-expanded", "true");
    }

    function fecharMenu() {
        menu.classList.remove("aberto");
        botaoEngrenagem.setAttribute("aria-expanded", "false");
    }

    botaoEngrenagem.addEventListener("click", () => {
        if (menu.classList.contains("aberto")) {
            fecharMenu();
        } else {
            abrirMenu();
        }
    });

    botaoFechar.addEventListener("click", fecharMenu);

    // ==========================================
    // PAINEL DE ITENS
    // ==========================================

    const fundoPainel = document.createElement("div");

    fundoPainel.id = "config-painel-fundo";

    fundoPainel.innerHTML = `
        <section id="config-painel">
            <div id="config-painel-topo">
                <h2>ITENS DO BINGO</h2>
                <button
                    type="button"
                    id="config-fechar-painel"
                    aria-label="Fechar configurações"
                >×</button>
            </div>

            <p class="config-descricao">
                Personalize os itens antes de iniciar a partida.
            </p>

            <div id="config-grade-itens"></div>

            <p id="config-total-itens"></p>

            <button
                type="button"
                id="config-ver-mais"
                hidden
            >VER MAIS</button>
        </section>
    `;

    document.body.appendChild(fundoPainel);

    const grade = document.getElementById(
        "config-grade-itens"
    );

    const total = document.getElementById(
        "config-total-itens"
    );

    const botaoVerMais = document.getElementById(
        "config-ver-mais"
    );

    const botaoFecharPainel = document.getElementById(
        "config-fechar-painel"
    );

    let quantidadeVisivel = ITENS_POR_PAGINA;

    function abrirPainelItens() {
        fecharMenu();
        quantidadeVisivel = ITENS_POR_PAGINA;
        renderizarItens();
        fundoPainel.classList.add("aberto");
    }

    function fecharPainelItens() {
        fundoPainel.classList.remove("aberto");
    }

    botaoItens.addEventListener("click", abrirPainelItens);

    botaoFecharPainel.addEventListener(
        "click",
        fecharPainelItens
    );

    fundoPainel.addEventListener("click", evento => {
        if (evento.target === fundoPainel) {
            fecharPainelItens();
        }
    });

    // ==========================================
    // EDITOR DE ITEM
    // ==========================================

    function abrirEditorItem(id = null) {
        const itemExistente = id !== null
            ? obterItem(id)
            : null;

        const editorFundo = document.createElement("div");
        editorFundo.id = "config-editor-fundo";

        const editor = document.createElement("section");
        editor.id = "config-editor";

        const titulo = document.createElement("h3");
        titulo.textContent = id === null
            ? "ADICIONAR ITEM"
            : "EDITAR ITEM";

        const campoNome = document.createElement("input");
        campoNome.type = "text";
        campoNome.maxLength = 60;
        campoNome.placeholder = "Nome do item";
        campoNome.value = itemExistente
            ? itemExistente.nome
            : "";

        const legendaImagem = document.createElement("label");
        legendaImagem.textContent = "Imagem do item";

        const campoImagem = document.createElement("input");
        campoImagem.type = "file";
        campoImagem.accept = "image/*";

        const preview = document.createElement("div");
        preview.id = "config-preview";

        const imagemPreview = document.createElement("img");
        imagemPreview.hidden = true;

        const textoPreview = document.createElement("span");
        textoPreview.textContent = "Prévia da imagem";

        if (itemExistente && itemExistente.imagem) {
            imagemPreview.src = itemExistente.imagem;

            imagemPreview.onload = () => {
                imagemPreview.hidden = false;
                textoPreview.hidden = true;
            };

            imagemPreview.onerror = () => {
                imagemPreview.hidden = true;
            };
        }

        preview.appendChild(imagemPreview);
        preview.appendChild(textoPreview);

        campoImagem.addEventListener("change", () => {
            const arquivo = campoImagem.files[0];

            if (!arquivo) return;

            if (!arquivo.type.startsWith("image/")) {
                alert("Selecione um arquivo de imagem.");
                campoImagem.value = "";
                return;
            }

            const leitor = new FileReader();

            leitor.onload = () => {
                imagemPreview.src = leitor.result;
                imagemPreview.hidden = false;
                textoPreview.hidden = true;
            };

            leitor.onerror = () => {
                alert("Não foi possível carregar essa imagem.");
            };

            leitor.readAsDataURL(arquivo);
        });

        const botoes = document.createElement("div");
        botoes.id = "config-editor-botoes";

        const cancelar = document.createElement("button");
        cancelar.type = "button";
        cancelar.id = "config-cancelar";
        cancelar.textContent = "CANCELAR";

        const salvar = document.createElement("button");
        salvar.type = "button";
        salvar.id = "config-salvar";
        salvar.textContent = "SALVAR";

        cancelar.addEventListener("click", () => {
            editorFundo.remove();
        });

        salvar.addEventListener("click", () => {
            const nome = campoNome.value.trim();

            if (!nome) {
                alert("Digite o nome do item.");
                campoNome.focus();
                return;
            }

            function concluirSalvamento(imagemFinal) {
                const idFinal = id === null
                    ? obterProximoId()
                    : id;

                const detalhesAnteriores = detalhesItens[idFinal] || {};

                detalhesItens[idFinal] = {
                    nome,
                    imagem: imagemFinal ||
                        detalhesAnteriores.imagem ||
                        ""
                };

                const listaAnterior = [...listaIdsItens];

                if (id === null) {
                    listaIdsItens.push(idFinal);
                    listaIdsItens.sort((a, b) => a - b);
                }

                if (!persistirConfiguracao()) {
                    listaIdsItens = listaAnterior;
                    return;
                }

                editorFundo.remove();
                renderizarItens();
            }

            if (campoImagem.files.length > 0) {
                const leitor = new FileReader();

                leitor.onload = () => {
                    concluirSalvamento(leitor.result);
                };

                leitor.onerror = () => {
                    alert("Não foi possível carregar essa imagem.");
                };

                leitor.readAsDataURL(campoImagem.files[0]);
            } else {
                concluirSalvamento(
                    itemExistente ? itemExistente.imagem : ""
                );
            }
        });

        botoes.appendChild(cancelar);
        botoes.appendChild(salvar);

        editor.appendChild(titulo);
        editor.appendChild(campoNome);
        editor.appendChild(legendaImagem);
        editor.appendChild(campoImagem);
        editor.appendChild(preview);
        editor.appendChild(botoes);

        editorFundo.appendChild(editor);

        editorFundo.addEventListener("click", evento => {
            if (evento.target === editorFundo) {
                editorFundo.remove();
            }
        });

        document.body.appendChild(editorFundo);
        campoNome.focus();
    }

    // ==========================================
    // REMOVER ITEM
    // ==========================================

    function removerItem(id) {
        if (listaIdsItens.length <= TOTAL_CARTELA) {
            alert(
                `É necessário manter pelo menos ${TOTAL_CARTELA} itens para gerar as cartelas.`
            );
            return;
        }

        const item = obterItem(id);

        const confirmar = confirm(
            `Deseja realmente remover "${item.nome}"?`
        );

        if (!confirmar) return;

        const listaAnterior = [...listaIdsItens];
        const detalhesAnteriores = { ...detalhesItens };

        listaIdsItens = listaIdsItens.filter(
            itemId => itemId !== id
        );

        delete detalhesItens[id];

        if (!persistirConfiguracao()) {
            listaIdsItens = listaAnterior;
            detalhesItens = detalhesAnteriores;
            return;
        }

        renderizarItens();
    }

    // ==========================================
    // RENDERIZAR ITENS
    // ==========================================

    function renderizarItens() {
        grade.replaceChildren();

        const botaoAdicionar = document.createElement("button");

        botaoAdicionar.type = "button";
        botaoAdicionar.className =
            "config-quadrado-item config-adicionar";

        botaoAdicionar.innerHTML = `
            <span>+</span>
            <small>ADICIONAR</small>
        `;

        botaoAdicionar.addEventListener("click", () => {
            abrirEditorItem();
        });

        grade.appendChild(botaoAdicionar);

        const itensVisiveis = listaIdsItens.slice(
            0,
            quantidadeVisivel
        );

        itensVisiveis.forEach(id => {
            const item = obterItem(id);

            const quadrado = document.createElement("div");
            quadrado.className = "config-quadrado-item";

            const numero = document.createElement("span");
            numero.className = "config-numero";
            numero.textContent = formatarNumero(id);

            const imagem = document.createElement("img");
            imagem.src = item.imagem;
            imagem.alt = item.nome;

            imagem.onerror = function () {
                this.style.visibility = "hidden";
            };

            const nome = document.createElement("small");
            nome.textContent = item.nome;

            const editar = document.createElement("button");
            editar.type = "button";
            editar.className = "config-editar";
            editar.textContent = "✎";
            editar.title = "Editar item";

            editar.addEventListener("click", () => {
                abrirEditorItem(id);
            });

            const remover = document.createElement("button");
            remover.type = "button";
            remover.className = "config-remover";
            remover.textContent = "×";
            remover.title = "Remover item";

            remover.addEventListener("click", () => {
                removerItem(id);
            });

            quadrado.appendChild(numero);
            quadrado.appendChild(imagem);
            quadrado.appendChild(nome);
            quadrado.appendChild(editar);
            quadrado.appendChild(remover);

            grade.appendChild(quadrado);
        });

        total.textContent =
            `${listaIdsItens.length} itens cadastrados`;

        const restantes =
            listaIdsItens.length - itensVisiveis.length;

        if (restantes > 0) {
            botaoVerMais.hidden = false;
            botaoVerMais.textContent =
                `VER MAIS (${Math.min(ITENS_POR_PAGINA, restantes)})`;
        } else if (quantidadeVisivel > ITENS_POR_PAGINA) {
            botaoVerMais.hidden = false;
            botaoVerMais.textContent = "VER MENOS";
        } else {
            botaoVerMais.hidden = true;
        }
    }

    botaoVerMais.addEventListener("click", () => {
        if (quantidadeVisivel >= listaIdsItens.length) {
            quantidadeVisivel = ITENS_POR_PAGINA;
        } else {
            quantidadeVisivel = Math.min(
                quantidadeVisivel + ITENS_POR_PAGINA,
                listaIdsItens.length
            );
        }

        renderizarItens();
    });

    // ==========================================
    // ÁREA DE JOGADORES
    // ==========================================

    botaoJogadores.addEventListener("click", () => {
        fecharMenu();

        const listaJogadores = document.getElementById(
            "listaJogadores"
        );

        if (listaJogadores) {
            listaJogadores.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    });

    // ==========================================
    // SALVAR CONFIGURAÇÃO INICIAL
    // ==========================================

    persistirConfiguracao();

})();
