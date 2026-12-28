
(() => {

    // ==========================================
    // CONFIGURAÇÕES
    // ==========================================

    const TOTAL_ITENS_INICIAL = 39;
    const TOTAL_ITENS_MAXIMO = 200;
    const TOTAL_ITENS_MINIMO = 24;

    const salaId = localStorage.getItem("salaId");
    const papelSala = (
        localStorage.getItem("papelSala") || ""
    ).trim().toLowerCase();

    const ehAnfitriao = papelSala === "anfitriao";

    // ==========================================
    // ELEMENTOS
    // ==========================================

    const botaoConfiguracoes =
        document.getElementById("botaoConfiguracoes");

    const painelConfiguracoes =
        document.getElementById("painelConfiguracoesSala");

    const fecharConfiguracoes =
        document.getElementById("fecharConfiguracoes");

    const adicionarItemConfig =
        document.getElementById("adicionarItemConfig");

    const listaConfiguracoesItens =
        document.getElementById("listaConfiguracoesItens");

    const statusConfiguracoes =
        document.getElementById("statusConfiguracoes");

    const botaoIniciar =
        document.getElementById("iniciarPartida");

    // ==========================================
    // ESTADO
    // ==========================================

    let itensConfigurados = [];
    let configuracoesProntas = false;
    let salvando = false;

    // ==========================================
    // ITENS PADRÃO
    // ==========================================

    function criarItensPadrao() {

        return Array.from(
            { length: TOTAL_ITENS_INICIAL },
            (_, indice) => {

                const id = indice + 1;

                return {
                    id,
                    nome: `Item ${String(id).padStart(2, "0")}`,
                    imagem: `assets/item${String(id).padStart(2, "0")}.png`
                };

            }
        );
    }

    // ==========================================
    // NORMALIZAR DADOS
    // ==========================================

    function normalizarItens(itens) {

        if (!Array.isArray(itens)) {
            return criarItensPadrao();
        }

        const resultado = itens
            .filter(item =>
                item &&
                Number.isInteger(Number(item.id)) &&
                Number(item.id) > 0
            )
            .map(item => ({
                id: Number(item.id),
                nome: String(item.nome || `Item ${item.id}`),
                imagem: typeof item.imagem === "string"
                    ? item.imagem
                    : ""
            }));

        const ids = new Set();

        return resultado.filter(item => {
            if (ids.has(item.id)) return false;

            ids.add(item.id);
            return true;
        }).sort((a, b) => a.id - b.id);
    }

    // ==========================================
    // STATUS
    // ==========================================

    function mostrarStatus(mensagem) {
        statusConfiguracoes.textContent = mensagem;
    }

    // ==========================================
    // SALVAR NO SUPABASE
    // ==========================================

    async function salvarConfiguracoes(lista) {

        if (!ehAnfitriao || !salaId) {
            throw new Error("Sala ou anfitrião não identificado.");
        }

        const { error } = await supabaseClient.rpc(
            "salvar_configuracoes_sala",
            {
                p_sala_id: salaId,
                p_itens: lista
            }
        );

        if (error) throw error;
    }

    // ==========================================
    // CARREGAR CONFIGURAÇÕES
    // ==========================================

    async function carregarConfiguracoes() {

        await exigirAutenticacao();

        const { data, error } = await supabaseClient
            .from("sala_configuracoes")
            .select("itens")
            .eq("sala_id", salaId)
            .maybeSingle();

        if (error) throw error;

        if (data && Array.isArray(data.itens)) {

            itensConfigurados = normalizarItens(data.itens);

            if (itensConfigurados.length < TOTAL_ITENS_MINIMO) {
                throw new Error(
                    "A configuração atual possui menos de 24 itens. Ajuste a lista antes de continuar."
                );
            }

        } else {

            itensConfigurados = criarItensPadrao();

            await salvarConfiguracoes(itensConfigurados);
        }

        configuracoesProntas = true;

        renderizarItens();

        mostrarStatus(
            `${itensConfigurados.length} itens cadastrados. Alterações salvas no Supabase.`
        );
    }

    // ==========================================
    // RENDERIZAR ITENS
    // ==========================================

    function renderizarItens() {

        listaConfiguracoesItens.replaceChildren();

        itensConfigurados.forEach(item => {

            const card = document.createElement("article");
            card.className = "config-item";

            const imagem = document.createElement("img");
            imagem.alt = item.nome;

            if (item.imagem) {
                imagem.src = item.imagem;

                imagem.onerror = function () {
                    this.style.display = "none";
                };
            } else {
                imagem.style.display = "none";
            }

            const nome = document.createElement("strong");
            nome.textContent = item.nome;

            const numero = document.createElement("small");
            numero.textContent = `Item ${item.id}`;

            const acoes = document.createElement("div");
            acoes.className = "config-item-acoes";

            const editar = document.createElement("button");
            editar.type = "button";
            editar.className = "config-editar";
            editar.textContent = "EDITAR";

            editar.addEventListener("click", () => {
                abrirEditor(item.id);
            });

            const remover = document.createElement("button");
            remover.type = "button";
            remover.className = "config-remover";
            remover.textContent = "REMOVER";

            remover.addEventListener("click", () => {
                removerItem(item.id);
            });

            acoes.append(editar, remover);

            card.append(
                imagem,
                nome,
                numero,
                acoes
            );

            listaConfiguracoesItens.appendChild(card);
        });

        adicionarItemConfig.disabled =
            itensConfigurados.length >= TOTAL_ITENS_MAXIMO;
    }

    // ==========================================
    // UPLOAD DE IMAGEM
    // ==========================================

    async function enviarImagem(arquivo, id) {

        const tiposPermitidos = [
            "image/png",
            "image/jpeg",
            "image/webp"
        ];

        if (!tiposPermitidos.includes(arquivo.type)) {
            throw new Error(
                "Formato inválido. Utilize PNG, JPG ou WEBP."
            );
        }

        if (arquivo.size > 5 * 1024 * 1024) {
            throw new Error(
                "A imagem deve ter no máximo 5 MB."
            );
        }

        const extensoes = {
            "image/png": "png",
            "image/jpeg": "jpg",
            "image/webp": "webp"
        };

        const extensao = extensoes[arquivo.type];

        const caminho =
            `${salaId}/${id}-${Date.now()}.${extensao}`;

        const { error } = await supabaseClient
            .storage
            .from("bingo-itens")
            .upload(caminho, arquivo, {
                cacheControl: "3600",
                upsert: false,
                contentType: arquivo.type
            });

        if (error) throw error;

        const { data } = supabaseClient
            .storage
            .from("bingo-itens")
            .getPublicUrl(caminho);

        return data.publicUrl;
    }

    // ==========================================
    // EDITOR
    // ==========================================

    function abrirEditor(id = null) {

        const itemExistente = id !== null
            ? itensConfigurados.find(item => item.id === id)
            : null;

        const fundo = document.createElement("div");
        fundo.className = "editor-config-fundo";

        const painel = document.createElement("div");
        painel.className = "editor-config-painel";

        const titulo = document.createElement("h3");
        titulo.textContent = itemExistente
            ? "EDITAR ITEM"
            : "ADICIONAR ITEM";

        const campoNome = document.createElement("input");
        campoNome.type = "text";
        campoNome.maxLength = 60;
        campoNome.placeholder = "Nome do item";
        campoNome.value = itemExistente
            ? itemExistente.nome
            : "";

        const legendaImagem = document.createElement("p");
        legendaImagem.textContent = "Imagem do item";

        const campoImagem = document.createElement("input");
        campoImagem.type = "file";
        campoImagem.accept = "image/png,image/jpeg,image/webp";

        const preview = document.createElement("div");
        preview.className = "editor-config-preview";

        const imagemPreview = document.createElement("img");
        imagemPreview.alt = "Prévia da imagem";
        imagemPreview.style.display = "none";

        const textoPreview = document.createElement("span");
        textoPreview.textContent = "Nenhuma imagem selecionada";

        if (itemExistente && itemExistente.imagem) {

            imagemPreview.src = itemExistente.imagem;
            imagemPreview.style.display = "block";
            textoPreview.style.display = "none";

            imagemPreview.onerror = function () {
                imagemPreview.style.display = "none";
                textoPreview.style.display = "block";
            };
        }

        campoImagem.addEventListener("change", () => {

            const arquivo = campoImagem.files[0];

            if (!arquivo) return;

            if (![
                "image/png",
                "image/jpeg",
                "image/webp"
            ].includes(arquivo.type)) {

                alert("Utilize uma imagem PNG, JPG ou WEBP.");
                campoImagem.value = "";
                return;
            }

            if (arquivo.size > 5 * 1024 * 1024) {
                alert("A imagem deve ter no máximo 5 MB.");
                campoImagem.value = "";
                return;
            }

            const leitor = new FileReader();

            leitor.onload = () => {
                imagemPreview.src = leitor.result;
                imagemPreview.style.display = "block";
                textoPreview.style.display = "none";
            };

            leitor.readAsDataURL(arquivo);
        });

        preview.append(
            imagemPreview,
            textoPreview
        );

        const acoes = document.createElement("div");
        acoes.className = "editor-config-acoes";

        const cancelar = document.createElement("button");
        cancelar.type = "button";
        cancelar.className = "editor-cancelar";
        cancelar.textContent = "CANCELAR";

        const salvar = document.createElement("button");
        salvar.type = "button";
        salvar.className = "editor-salvar";
        salvar.textContent = "SALVAR";

        cancelar.addEventListener("click", () => {
            fundo.remove();
        });

        salvar.addEventListener("click", async () => {

            if (salvando) return;

            const nome = campoNome.value.trim();

            if (!nome) {
                alert("Digite o nome do item.");
                campoNome.focus();
                return;
            }

            if (
                !itemExistente &&
                itensConfigurados.length >= TOTAL_ITENS_MAXIMO
            ) {
                alert("Limite máximo de itens atingido.");
                return;
            }

            const idFinal = itemExistente
                ? itemExistente.id
                : (
                    itensConfigurados.length > 0
                        ? Math.max(
                            ...itensConfigurados.map(item => item.id)
                        ) + 1
                        : 1
                );

            salvando = true;
            salvar.disabled = true;
            cancelar.disabled = true;
            salvar.textContent = "SALVANDO...";

            try {

                let imagemFinal = itemExistente
                    ? itemExistente.imagem
                    : "";

                const arquivo = campoImagem.files[0];

                if (arquivo) {
                    imagemFinal = await enviarImagem(
                        arquivo,
                        idFinal
                    );
                }

                const novoItem = {
                    id: idFinal,
                    nome,
                    imagem: imagemFinal
                };

                const novaLista = [...itensConfigurados];

                const indice = novaLista.findIndex(
                    item => item.id === idFinal
                );

                if (indice >= 0) {
                    novaLista[indice] = novoItem;
                } else {
                    novaLista.push(novoItem);
                }

                novaLista.sort((a, b) => a.id - b.id);

                await salvarConfiguracoes(novaLista);

                itensConfigurados = novaLista;

                renderizarItens();

                mostrarStatus(
                    `${itensConfigurados.length} itens cadastrados. Configurações salvas.`
                );

                fundo.remove();

            } catch (erro) {

                console.error("Erro ao salvar item:", erro);

                alert(
                    erro.message ||
                    "Não foi possível salvar o item."
                );

                salvar.disabled = false;
                cancelar.disabled = false;
                salvar.textContent = "TENTAR NOVAMENTE";

            } finally {
                salvando = false;
            }
        });

        acoes.append(cancelar, salvar);

        painel.append(
            titulo,
            campoNome,
            legendaImagem,
            campoImagem,
            preview,
            acoes
        );

        fundo.appendChild(painel);

        fundo.addEventListener("click", evento => {
            if (evento.target === fundo) {
                fundo.remove();
            }
        });

        document.body.appendChild(fundo);

        campoNome.focus();
    }

    // ==========================================
    // ADICIONAR ITEM
    // ==========================================

    function adicionarItem() {

        if (itensConfigurados.length >= TOTAL_ITENS_MAXIMO) {
            alert("Limite máximo de itens atingido.");
            return;
        }

        abrirEditor();
    }

    // ==========================================
    // REMOVER ITEM
    // ==========================================

    async function removerItem(id) {

        if (itensConfigurados.length <= TOTAL_ITENS_MINIMO) {
            alert(
                `O bingo precisa ter pelo menos ${TOTAL_ITENS_MINIMO} itens.`
            );
            return;
        }

        const item = itensConfigurados.find(
            elemento => elemento.id === id
        );

        if (!item) return;

        const confirmar = confirm(
            `Deseja realmente remover "${item.nome}"?`
        );

        if (!confirmar) return;

        try {

            const novaLista = itensConfigurados.filter(
                elemento => elemento.id !== id
            );

            await salvarConfiguracoes(novaLista);

            itensConfigurados = novaLista;

            renderizarItens();

            mostrarStatus(
                `${itensConfigurados.length} itens cadastrados. Configurações salvas.`
            );

        } catch (erro) {

            console.error("Erro ao remover item:", erro);

            alert(
                erro.message ||
                "Não foi possível remover o item."
            );
        }
    }

    // ==========================================
    // ABRIR E FECHAR CONFIGURAÇÕES
    // ==========================================

    botaoConfiguracoes.addEventListener("click", () => {
        if (!configuracoesProntas) return;

        painelConfiguracoes.hidden = false;
    });

    fecharConfiguracoes.addEventListener("click", () => {
        painelConfiguracoes.hidden = true;
    });

    painelConfiguracoes.addEventListener("click", evento => {
        if (evento.target === painelConfiguracoes) {
            painelConfiguracoes.hidden = true;
        }
    });

    adicionarItemConfig.addEventListener("click", adicionarItem);

    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    async function inicializar() {

        if (!ehAnfitriao || !salaId) {

            botaoConfiguracoes.style.display = "none";

            mostrarStatus(
                "Não foi possível identificar o anfitrião desta sala."
            );

            return;
        }

        try {

            await carregarConfiguracoes();

        } catch (erro) {

            console.error(
                "Erro ao carregar configurações:",
                erro
            );

            mostrarStatus("Erro ao carregar as configurações.");

            alert(
                erro.message ||
                "Não foi possível carregar as configurações."
            );
        }
    }

    // ==========================================
    // INICIAR PARTIDA COM CONFIGURAÇÕES SALVAS
    // ==========================================

    botaoIniciar.addEventListener("click", async evento => {

        evento.preventDefault();
        evento.stopImmediatePropagation();

        if (salvando) return;

        const quantidadeJogadores =
            document.querySelectorAll("#listaJogadores .jogador").length;

        if (quantidadeJogadores < 2) {
            alert("É necessário ter pelo menos 2 jogadores.");
            return;
        }

        const textoOriginal = botaoIniciar.textContent;

        botaoIniciar.disabled = true;
        botaoIniciar.textContent = "PREPARANDO PARTIDA...";

        try {

            if (!configuracoesProntas) {
                await inicializar();
            }

            if (!configuracoesProntas) {
                throw new Error(
                    "Não foi possível carregar as configurações."
                );
            }

            await salvarConfiguracoes(itensConfigurados);

            await exigirAutenticacao();

            const { data, error } = await supabaseClient
                .rpc("iniciar_partida", {
                    p_sala_id: salaId
                });

            if (error) throw error;

            if (!data || !data.sucesso) {
                throw new Error(
                    "Não foi possível iniciar a partida."
                );
            }

            localStorage.setItem("papelSala", "anfitriao");

            window.location.href = "bingo.html";

        } catch (erro) {

            console.error("Erro ao iniciar partida:", erro);

            alert(
                erro.message ||
                "Não foi possível iniciar a partida."
            );

            botaoIniciar.disabled =
                quantidadeJogadores < 2;

            botaoIniciar.textContent = textoOriginal;
        }
    }, true);

    inicializar();

})();

