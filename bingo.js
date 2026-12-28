
// ==========================================
// CONFIGURAÇÕES
// ==========================================

const TOTAL_ITENS_INICIAL = 39;
const TOTAL_CARTELA = 24;
const ITENS_POR_PAGINA = 10;

// ==========================================
// CONFIGURAÇÃO DO SUPABASE
// ==========================================

const SUPABASE_URL = "https://shwzhmfvapbbtuwflduu.supabase.co";
const SUPABASE_KEY = "sb_publishable_hBrOFEhJxvtYcELf-w7B0Q_XWHfnEUc";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ==========================================
// DADOS DO JOGADOR E DA SALA
// ==========================================

const codigoSala = localStorage.getItem("codigoSala") || "------";
const salaId = localStorage.getItem("salaId") || "sem-sala";
const nomeJogador = localStorage.getItem("nomeUsuario") || "Jogador";
const avatarJogador = localStorage.getItem("imagemAvatar");

const papelSala = (
    localStorage.getItem("papelSala") || ""
).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const ehAnfitriao = papelSala === "anfitriao";

document.body.classList.toggle("eh-anfitriao", ehAnfitriao);
document.body.classList.toggle("eh-jogador", !ehAnfitriao);

// ==========================================
// ELEMENTOS DA TELA
// ==========================================

const elementoCodigo = document.getElementById("codigoSalaBingo");
const elementoNome = document.getElementById("nomeJogador");
const elementoAvatar = document.getElementById("avatarJogador");

const tituloCartelaJogador = document.getElementById("tituloCartelaJogador");
const textoTituloCartela = document.getElementById("textoTituloCartela");
const avatarCartela = document.getElementById("avatarCartela");
const avatarCartelaFallback = document.getElementById("avatarCartelaFallback");

const imagemSorteada = document.getElementById("imagemSorteada");
const mensagemInicial = document.getElementById("mensagemInicial");
const numeroSorteado = document.getElementById("numeroSorteado");
const itemSorteado = document.getElementById("itemSorteado");
const nomeItemSorteado = document.getElementById("nomeItemSorteado");

const botaoSortear = document.getElementById("botaoSortear");
const mensagemSorteio = document.getElementById("mensagemSorteio");

const cartela = document.getElementById("cartela");
const quantidadeMarcados = document.getElementById("quantidadeMarcados");

const menuRadial = document.getElementById("menuRadial");
const botaoEngrenagem = document.getElementById("botaoEngrenagem");
const abrirItens = document.getElementById("abrirItens");
const abrirJogadores = document.getElementById("abrirJogadores");
const fecharMenu = document.getElementById("fecharMenu");

const telaPrincipalBingo = document.getElementById("telaPrincipalBingo");
const painelItens = document.getElementById("painelItens");
const painelTodosItens = document.getElementById("painelTodosItens");
const painelJogadores = document.getElementById("painelJogadores");

const voltarPrincipal = document.getElementById("voltarPrincipal");
const voltarItens = document.getElementById("voltarItens");
const voltarJogadores = document.getElementById("voltarJogadores");

const gradeResumoItens = document.getElementById("gradeResumoItens");
const gradeGerenciarItens = document.getElementById("gradeGerenciarItens");

const totalItensResumo = document.getElementById("totalItensResumo");
const totalItensCompleto = document.getElementById("totalItensCompleto");

const verMaisItens = document.getElementById("verMaisItens");

// ==========================================
// VERIFICAR ELEMENTOS ESSENCIAIS
// ==========================================

const elementosEssenciais = [
    elementoCodigo,
    elementoNome,
    elementoAvatar,
    tituloCartelaJogador,
    textoTituloCartela,
    avatarCartela,
    avatarCartelaFallback,
    botaoSortear,
    mensagemSorteio,
    cartela,
    quantidadeMarcados,
    menuRadial,
    botaoEngrenagem,
    abrirItens,
    abrirJogadores,
    fecharMenu,
    imagemSorteada,
    mensagemInicial,
    numeroSorteado,
    itemSorteado,
    nomeItemSorteado,
    painelItens,
    painelTodosItens,
    painelJogadores,
    voltarPrincipal,
    voltarItens,
    voltarJogadores,
    gradeResumoItens,
    gradeGerenciarItens,
    totalItensResumo,
    totalItensCompleto,
    verMaisItens,
    telaPrincipalBingo
];

if (elementosEssenciais.some(elemento => !elemento)) {
    console.error(
        "Erro: um ou mais elementos necessários não foram encontrados no HTML."
    );

    throw new Error("Estrutura HTML incompleta.");
}

// ==========================================
// IDENTIFICAÇÃO DA PARTIDA
// ==========================================

elementoCodigo.textContent = codigoSala;
elementoNome.textContent = nomeJogador;

textoTituloCartela.textContent = `CARTELA DE ${nomeJogador}`;

elementoAvatar.style.display = "none";

if (!ehAnfitriao) {
    if (avatarJogador) {
        avatarCartela.src = avatarJogador;
        avatarCartela.style.display = "block";
        avatarCartelaFallback.style.display = "none";

        avatarCartela.onerror = function () {
            avatarCartela.style.display = "none";
            avatarCartelaFallback.style.display = "inline";
        };
    } else {
        avatarCartela.style.display = "none";
        avatarCartelaFallback.style.display = "inline";
    }
}

// ==========================================
// IDENTIFICAÇÃO DO ANFITRIÃO
// ==========================================

if (ehAnfitriao) {
    botaoSortear.style.display = "block";
    botaoSortear.disabled = true;
    menuRadial.style.display = "flex";
    mensagemSorteio.textContent = "Carregando partida...";
} else {
    botaoSortear.style.display = "none";
    menuRadial.style.display = "none";
    menuRadial.classList.remove("aberto");

    if (papelSala === "jogador") {
        mensagemSorteio.textContent =
            "Você está participando como jogador.";
    } else {
        mensagemSorteio.textContent =
            "Não foi possível identificar o anfitrião. Papel salvo: " +
            (papelSala || "não definido");
    }
}

// ==========================================
// ESTILOS DOS AVATARES E CORES
// ==========================================

const estiloAvatares = document.createElement("style");

estiloAvatares.textContent = `
    #telaPrincipalBingo[hidden] {
        display: none !important;
    }

    /* CORES DOS TEXTOS */

    body.eh-anfitriao #telaPrincipalBingo,
    body.eh-anfitriao #telaPrincipalBingo p,
    body.eh-anfitriao #telaPrincipalBingo span,
    body.eh-anfitriao #telaPrincipalBingo small,
    body.eh-anfitriao #telaPrincipalBingo h1,
    body.eh-anfitriao #telaPrincipalBingo h2,
    body.eh-anfitriao #telaPrincipalBingo h3,
    body.eh-anfitriao #telaPrincipalBingo label {
        color: #000000 !important;
    }

    #colunaAvatares {
        width: 100%;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 7px;
        padding: 8px 3px;
        box-sizing: border-box;
        overflow: hidden;
        color: #000000;
    }

    #colunaAvatares[hidden] {
        display: none !important;
    }

    #colunaAvatares .titulo-avatares {
        width: 100%;
        text-align: center;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.5px;
        margin: 0 0 3px;
        color: #000000 !important;
    }

    #listaAvataresBingo {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        overflow-y: auto;
        overflow-x: hidden;
        max-height: 72vh;
        padding: 3px 0;
        scrollbar-width: thin;
    }

    .avatar-jogador-bingo {
        width: var(--tamanho-avatar, 64px);
        height: var(--tamanho-avatar, 64px);
        min-width: 44px;
        min-height: 44px;
        max-width: 72px;
        max-height: 72px;
        border-radius: 50%;
        overflow: hidden;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #e8e1d5;
        border: 2px solid #ffffff;
        box-shadow: 0 2px 5px rgba(0,0,0,0.16);
        box-sizing: border-box;
        position: relative;
    }

    .avatar-jogador-bingo img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }

    .avatar-jogador-bingo .avatar-fallback-bingo {
        font-size: 23px;
        font-weight: 700;
        color: #000000 !important;
    }

    .avatar-jogador-bingo:nth-child(odd) {
        align-self: flex-start;
        margin-left: 3px;
    }

    .avatar-jogador-bingo:nth-child(even) {
        align-self: flex-end;
        margin-right: 3px;
    }

    .nome-avatar-bingo {
        display: none;
    }

    .contador-avatares {
        font-size: 10px;
        text-align: center;
        margin: 0;
        opacity: 1 !important;
        color: #000000 !important;
    }

    body.eh-anfitriao #telaPrincipalBingo:not([hidden]) {
        display: grid !important;
        grid-template-columns: minmax(76px, 0.17fr) minmax(0, 1fr);
        align-items: start;
        gap: 12px;
    }

    body.eh-anfitriao #colunaAvatares {
        grid-column: 1;
        grid-row: 1;
    }

    body.eh-anfitriao #telaPrincipalBingo > .area-sorteio {
        grid-column: 2;
        grid-row: 1;
        min-width: 0;
        width: 100%;
    }

    body.eh-anfitriao #telaPrincipalBingo > .area-cartela {
        display: none !important;
    }

    body.eh-jogador #colunaAvatares {
        display: none !important;
    }

    @media (max-width: 850px) {
        body.eh-anfitriao #telaPrincipalBingo:not([hidden]) {
            grid-template-columns: 68px minmax(0, 1fr);
            gap: 8px;
        }

        body.eh-anfitriao #listaAvataresBingo {
            max-height: 65vh;
        }
    }

    @media (max-width: 420px) {
        body.eh-anfitriao #telaPrincipalBingo:not([hidden]) {
            grid-template-columns: 58px minmax(0, 1fr);
            gap: 5px;
        }

        body.eh-anfitriao #colunaAvatares {
            padding-left: 0;
            padding-right: 0;
        }

        body.eh-anfitriao #colunaAvatares .titulo-avatares {
            font-size: 8px;
        }

        .avatar-jogador-bingo {
            min-width: 44px;
            min-height: 44px;
        }
    }
`;

document.head.appendChild(estiloAvatares);

// ==========================================
// AVATARES DOS JOGADORES
// ==========================================

const colunaAvatares = document.createElement("aside");

colunaAvatares.id = "colunaAvatares";
colunaAvatares.className = "coluna-avatares";

colunaAvatares.innerHTML = `
    <p class="titulo-avatares">JOGADORES</p>
    <div id="listaAvataresBingo" class="lista-avatares-bingo"></div>
    <p id="contadorAvatares" class="contador-avatares">0 jogadores</p>
`;

const listaAvataresBingo = colunaAvatares.querySelector(
    "#listaAvataresBingo"
);

const contadorAvatares = colunaAvatares.querySelector(
    "#contadorAvatares"
);

if (ehAnfitriao) {
    telaPrincipalBingo.insertBefore(
        colunaAvatares,
        telaPrincipalBingo.firstChild
    );
} else {
    colunaAvatares.hidden = true;
}

// ==========================================
// TAMANHO DINÂMICO DOS AVATARES
// ==========================================

function calcularTamanhoAvatar(quantidade) {
    const tamanhoMaximo = 72;
    const tamanhoMinimo = 44;
    const reducaoPorJogador = 1.6;

    const tamanho = tamanhoMaximo -
        Math.max(0, quantidade - 2) * reducaoPorJogador;

    return Math.max(
        tamanhoMinimo,
        Math.min(tamanhoMaximo, tamanho)
    );
}

// ==========================================
// RENDERIZAR AVATARES
// ==========================================

function renderizarAvatares(jogadores) {
    if (!ehAnfitriao) return;

    listaAvataresBingo.replaceChildren();

    const quantidade = jogadores.length;
    const tamanho = calcularTamanhoAvatar(quantidade);

    listaAvataresBingo.style.setProperty(
        "--tamanho-avatar",
        `${tamanho}px`
    );

    jogadores.forEach(jogador => {
        const avatar = document.createElement("div");

        avatar.className = "avatar-jogador-bingo";
        avatar.title = jogador.nome;

        if (jogador.avatar) {
            const imagem = document.createElement("img");

            imagem.src = jogador.avatar;
            imagem.alt = `Avatar de ${jogador.nome}`;

            imagem.onerror = function () {
                avatar.replaceChildren();

                const fallback = document.createElement("span");
                fallback.className = "avatar-fallback-bingo";
                fallback.textContent = "👤";

                avatar.appendChild(fallback);
            };

            avatar.appendChild(imagem);
        } else {
            const fallback = document.createElement("span");

            fallback.className = "avatar-fallback-bingo";
            fallback.textContent = "👤";

            avatar.appendChild(fallback);
        }

        const nome = document.createElement("span");

        nome.className = "nome-avatar-bingo";
        nome.textContent = jogador.nome;

        avatar.appendChild(nome);
        listaAvataresBingo.appendChild(avatar);
    });

    contadorAvatares.textContent =
        quantidade === 1
            ? "1 jogador"
            : `${quantidade} jogadores`;
}

// ==========================================
// BUSCAR JOGADORES NO SUPABASE
// ==========================================

let canalJogadores = null;

async function atualizarAvataresJogadores() {
    if (!ehAnfitriao || salaId === "sem-sala") return;

    const { data, error } = await supabaseClient
        .from("jogadores")
        .select("id, nome, avatar, eh_anfitriao, entrou_em")
        .eq("sala_id", salaId)
        .eq("eh_anfitriao", false)
        .order("entrou_em", { ascending: true });

    if (error) {
        console.error("Erro ao carregar avatares:", error);
        return;
    }

    renderizarAvatares(data || []);
}

// ==========================================
// TEMPO REAL DOS AVATARES
// ==========================================

function conectarAvataresJogadores() {
    if (!ehAnfitriao || salaId === "sem-sala") return;

    atualizarAvataresJogadores();

    canalJogadores = supabaseClient
        .channel("avatares-bingo-" + salaId)
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "jogadores",
                filter: "sala_id=eq." + salaId
            },
            function () {
                atualizarAvataresJogadores();
            }
        )
        .subscribe(status => {
            console.log("Conexão dos avatares:", status);

            if (status === "SUBSCRIBED") {
                atualizarAvataresJogadores();
            }
        });
}

// ==========================================
// ARMAZENAMENTO
// ==========================================

const chaveCartela = `bingo_cartela_${salaId}_${nomeJogador}`;
const chaveMarcados = `bingo_marcados_${salaId}_${nomeJogador}`;
const chaveSorteados = `bingo_sorteados_${salaId}`;
const chaveItens = `bingo_itens_${salaId}`;
const chaveDetalhesItens = `bingo_detalhes_itens_${salaId}`;

function carregarDados(chave, valorPadrao) {
    try {
        const dados = localStorage.getItem(chave);
        return dados ? JSON.parse(dados) : valorPadrao;
    } catch (erro) {
        console.error("Erro ao carregar dados:", erro);
        return valorPadrao;
    }
}

function salvarDados(chave, dados) {
    try {
        localStorage.setItem(chave, JSON.stringify(dados));
        return true;
    } catch (erro) {
        console.error("Erro ao salvar dados:", erro);

        alert(
            "Não foi possível salvar. A imagem pode ser muito grande ou o armazenamento do navegador pode estar cheio."
        );

        return false;
    }
}

// ==========================================
// LISTA DE ITENS DO BINGO
// ==========================================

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

let detalhesItens = carregarDados(chaveDetalhesItens, {});

if (
    !detalhesItens ||
    typeof detalhesItens !== "object" ||
    Array.isArray(detalhesItens)
) {
    detalhesItens = {};
}

salvarDados(chaveItens, listaIdsItens);

function formatarNumero(id) {
    return String(id).padStart(2, "0");
}

let todosItens = [];

function obterItem(id) {
    const detalhes = detalhesItens[id] || {};

    return {
        id: id,
        nome: detalhes.nome || `Item ${formatarNumero(id)}`,
        imagem: detalhes.imagem || ""
    };
}

function atualizarListaItens() {
    todosItens = listaIdsItens.map(id => obterItem(id));
}

// ==========================================
// CARREGAR CONFIGURAÇÕES COMPARTILHADAS
// ==========================================

async function carregarConfiguracoesCompartilhadas() {
    if (salaId === "sem-sala") {
        throw new Error("Sala não identificada.");
    }

    console.log("Buscando configurações da sala:", salaId);

    const { data, error } = await supabaseClient
        .from("sala_configuracoes")
        .select("itens")
        .eq("sala_id", salaId)
        .maybeSingle();

    if (error) {
        console.error("Erro ao buscar configurações:", error);
        throw error;
    }

    if (!data || data.itens == null) {
        throw new Error(
            "Esta sala ainda não possui configurações salvas."
        );
    }

    let itensRecebidos = data.itens;

    if (typeof itensRecebidos === "string") {
        try {
            itensRecebidos = JSON.parse(itensRecebidos);
        } catch (erro) {
            throw new Error("O JSON dos itens da sala é inválido.");
        }
    }

    if (!Array.isArray(itensRecebidos)) {
        throw new Error("O formato dos itens da sala é inválido.");
    }

    const itens = itensRecebidos
        .filter(item =>
            item &&
            Number.isInteger(Number(item.id)) &&
            Number(item.id) > 0 &&
            typeof item.nome === "string" &&
            item.nome.trim() !== ""
        )
        .map(item => ({
            id: Number(item.id),
            nome: item.nome.trim(),
            imagem: item.imagem || ""
        }));

    if (itens.length < TOTAL_CARTELA) {
        throw new Error("A sala precisa ter pelo menos 24 itens.");
    }

    const ids = itens.map(item => item.id);

    if (new Set(ids).size !== ids.length) {
        throw new Error("Existem IDs duplicados nas configurações.");
    }

    listaIdsItens = ids.sort((a, b) => a - b);
    detalhesItens = {};

    itens.forEach(item => {
        detalhesItens[item.id] = {
            nome: item.nome,
            imagem: item.imagem
        };
    });

    salvarDados(chaveItens, listaIdsItens);
    salvarDados(chaveDetalhesItens, detalhesItens);

    atualizarListaItens();

    console.log("Configurações carregadas:", listaIdsItens.length);

    return true;
}

// ==========================================
// EMBARALHAR ITENS
// ==========================================

function embaralhar(lista) {
    const resultado = [...lista];

    for (let i = resultado.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [resultado[i], resultado[j]] = [
            resultado[j],
            resultado[i]
        ];
    }

    return resultado;
}

// ==========================================
// GERAR CARTELA INDIVIDUAL
// ==========================================

let itensCartela = ehAnfitriao
    ? []
    : carregarDados(chaveCartela, null);

function cartelaValida(lista) {
    return (
        Array.isArray(lista) &&
        lista.length === TOTAL_CARTELA &&
        lista.every(id => listaIdsItens.includes(id)) &&
        new Set(lista).size === TOTAL_CARTELA
    );
}

function completarCartela(listaAtual = []) {
    const validos = [...new Set(listaAtual)].filter(id =>
        listaIdsItens.includes(id)
    );

    const faltantes = todosItens
        .filter(item => !validos.includes(item.id))
        .map(item => item.id);

    return [
        ...validos,
        ...embaralhar(faltantes).slice(
            0,
            Math.max(0, TOTAL_CARTELA - validos.length)
        )
    ].slice(0, TOTAL_CARTELA);
}

// ==========================================
// ITENS MARCADOS
// ==========================================

let itensMarcados = ehAnfitriao
    ? []
    : carregarDados(chaveMarcados, []);

if (!Array.isArray(itensMarcados)) {
    itensMarcados = [];
}

// ==========================================
// ITENS SORTEADOS
// ==========================================

let itensSorteados = carregarDados(chaveSorteados, []);

if (!Array.isArray(itensSorteados)) {
    itensSorteados = [];
}

// ==========================================
// AUTENTICAÇÃO
// ==========================================

async function garantirAutenticacao() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        throw error;
    }

    if (data.session) {
        console.log("Sessão autenticada:", data.session.user.id);
        return data.session;
    }

    const { data: novaSessao, error: erroLogin } =
        await supabaseClient.auth.signInAnonymously();

    if (erroLogin) {
        throw erroLogin;
    }

    if (!novaSessao.session) {
        throw new Error("Não foi possível criar uma sessão.");
    }

    console.log(
        "Sessão anônima criada:",
        novaSessao.session.user.id
    );

    return novaSessao.session;
}

// ==========================================
// CARREGAR HISTÓRICO DE SORTEIOS
// ==========================================

let ultimoSorteioServidor = null;

async function carregarSorteiosServidor() {
    if (salaId === "sem-sala") {
        throw new Error("Sala não identificada.");
    }

    const { data, error } = await supabaseClient
        .from("sorteios")
        .select("numero, item_nome, criado_em")
        .eq("sala_id", salaId)
        .order("criado_em", { ascending: true });

    if (error) {
        console.error("Erro ao carregar sorteios:", error);
        throw error;
    }

    const sorteios = data || [];

    const idsSorteados = sorteios
        .map(sorteio => Number(sorteio.numero))
        .filter(id => listaIdsItens.includes(id));

    itensSorteados = [...new Set(idsSorteados)];

    salvarDados(chaveSorteados, itensSorteados);

    ultimoSorteioServidor = sorteios.length > 0
        ? Number(sorteios[sorteios.length - 1].numero)
        : null;

    if (
        ultimoSorteioServidor !== null &&
        listaIdsItens.includes(ultimoSorteioServidor)
    ) {
        mostrarItemSorteado(ultimoSorteioServidor);
    } else {
        limparItemSorteado();
    }

    atualizarEstadoSorteio();

    console.log(
        "Histórico de sorteios atualizado:",
        itensSorteados.length
    );

    return sorteios;
}

// ==========================================
// SINCRONIZAÇÃO DOS SORTEIOS EM TEMPO REAL
// ==========================================

let canalSorteios = null;

function conectarSorteiosTempoReal() {
    if (salaId === "sem-sala") return;

    if (canalSorteios) {
        supabaseClient.removeChannel(canalSorteios);
    }

    canalSorteios = supabaseClient
        .channel("sorteios-bingo-" + salaId)
        .on(
            "postgres_changes",
            {
                event: "INSERT",
                schema: "public",
                table: "sorteios",
                filter: "sala_id=eq." + salaId
            },
            async function (payload) {
                console.log("Novo sorteio recebido:", payload.new);

                try {
                    await carregarSorteiosServidor();
                } catch (erro) {
                    console.error(
                        "Erro ao atualizar sorteio recebido:",
                        erro
                    );
                }
            }
        )
        .subscribe(async status => {
            console.log("Conexão dos sorteios:", status);

            if (status === "SUBSCRIBED") {
                try {
                    await carregarSorteiosServidor();
                } catch (erro) {
                    console.error(
                        "Erro ao carregar histórico inicial:",
                        erro
                    );
                }
            }
        });
}

// ==========================================
// MENU RADIAL
// ==========================================

function abrirMenuRadial() {
    if (!ehAnfitriao) return;

    menuRadial.classList.add("aberto");
    botaoEngrenagem.setAttribute("aria-expanded", "true");
}

function fecharMenuRadial() {
    menuRadial.classList.remove("aberto");
    botaoEngrenagem.setAttribute("aria-expanded", "false");
}

botaoEngrenagem.addEventListener("click", function () {
    if (!ehAnfitriao) return;

    if (menuRadial.classList.contains("aberto")) {
        fecharMenuRadial();
    } else {
        abrirMenuRadial();
    }
});

fecharMenu.addEventListener("click", fecharMenuRadial);

// ==========================================
// NAVEGAÇÃO ENTRE PAINÉIS
// ==========================================

function esconderTodosPaineis() {
    telaPrincipalBingo.hidden = true;
    painelItens.hidden = true;
    painelTodosItens.hidden = true;
    painelJogadores.hidden = true;
}

function voltarParaTelaPrincipal() {
    esconderTodosPaineis();
    telaPrincipalBingo.hidden = false;
    fecharMenuRadial();
}

function abrirPainelItens() {
    if (!ehAnfitriao) return;

    esconderTodosPaineis();
    painelItens.hidden = false;

    renderizarResumoItens();
    fecharMenuRadial();
}

function abrirPainelTodosItens() {
    if (!ehAnfitriao) return;

    esconderTodosPaineis();
    painelTodosItens.hidden = false;

    quantidadeVisivel = ITENS_POR_PAGINA;

    renderizarTodosItens();
}

function abrirPainelJogadores() {
    if (!ehAnfitriao) return;

    esconderTodosPaineis();
    painelJogadores.hidden = false;

    fecharMenuRadial();
}

abrirItens.addEventListener("click", abrirPainelItens);
abrirJogadores.addEventListener("click", abrirPainelJogadores);

voltarPrincipal.addEventListener("click", voltarParaTelaPrincipal);
voltarItens.addEventListener("click", abrirPainelItens);
voltarJogadores.addEventListener("click", voltarParaTelaPrincipal);

// ==========================================
// RESUMO DOS ITENS
// ==========================================

function renderizarResumoItens() {
    gradeResumoItens.innerHTML = "";

    const primeirosItens = listaIdsItens.slice(0, 3);

    primeirosItens.forEach(id => {
        const quadrado = document.createElement("div");

        quadrado.className = "quadrado-item";
        quadrado.textContent = formatarNumero(id);

        gradeResumoItens.appendChild(quadrado);
    });

    const restantes = listaIdsItens.length - primeirosItens.length;

    if (restantes > 0) {
        const botaoMais = document.createElement("button");

        botaoMais.type = "button";
        botaoMais.className = "quadrado-item quadrado-mais";

        const numero = document.createElement("span");
        numero.textContent = `+${restantes}`;

        const legenda = document.createElement("small");
        legenda.textContent = "VER TODOS";

        botaoMais.appendChild(numero);
        botaoMais.appendChild(legenda);

        botaoMais.addEventListener("click", abrirPainelTodosItens);

        gradeResumoItens.appendChild(botaoMais);
    }

    totalItensResumo.textContent =
        `${listaIdsItens.length} itens cadastrados`;
}

// ==========================================
// EDITOR DE ITEM
// ==========================================

function abrirEditorItem(id = null) {
    if (!ehAnfitriao) return;

    const itemExistente = id !== null ? obterItem(id) : null;

    const fundo = document.createElement("div");
    fundo.className = "editor-item-fundo";

    const painel = document.createElement("div");
    painel.className = "editor-item-painel";

    const titulo = document.createElement("h3");
    titulo.textContent = id === null ? "ADICIONAR ITEM" : "EDITAR ITEM";

    const campoNome = document.createElement("input");
    campoNome.type = "text";
    campoNome.placeholder = "Nome do item";
    campoNome.maxLength = 60;
    campoNome.value = itemExistente ? itemExistente.nome : "";

    const legendaImagem = document.createElement("label");
    legendaImagem.className = "legenda-imagem-item";
    legendaImagem.textContent = "Imagem do item";

    const campoImagem = document.createElement("input");
    campoImagem.type = "file";
    campoImagem.accept = "image/*";
    campoImagem.className = "campo-imagem-item";

    const preview = document.createElement("div");
    preview.className = "preview-imagem-item";

    const imagemPreview = document.createElement("img");
    imagemPreview.alt = "Prévia da imagem";

    const textoPreview = document.createElement("span");
    textoPreview.textContent = "Nenhuma imagem selecionada";

    if (itemExistente && itemExistente.imagem) {
        imagemPreview.src = itemExistente.imagem;

        imagemPreview.onload = () => {
            preview.classList.add("tem-imagem");
            textoPreview.style.display = "none";
        };

        imagemPreview.onerror = () => {
            imagemPreview.removeAttribute("src");
        };
    }

    preview.appendChild(imagemPreview);
    preview.appendChild(textoPreview);

    campoImagem.addEventListener("change", function () {
        const arquivo = campoImagem.files[0];

        if (!arquivo) return;

        if (!arquivo.type.startsWith("image/")) {
            alert("Selecione um arquivo de imagem.");
            campoImagem.value = "";
            return;
        }

        const leitor = new FileReader();

        leitor.onload = function () {
            imagemPreview.src = leitor.result;
            preview.classList.add("tem-imagem");
            textoPreview.style.display = "none";
        };

        leitor.readAsDataURL(arquivo);
    });

    const botoes = document.createElement("div");
    botoes.className = "botoes-editor-item";

    const cancelar = document.createElement("button");
    cancelar.type = "button";
    cancelar.textContent = "CANCELAR";
    cancelar.className = "botao-cancelar-editor";

    const salvar = document.createElement("button");
    salvar.type = "button";
    salvar.textContent = "SALVAR";
    salvar.className = "botao-salvar-editor";

    cancelar.addEventListener("click", () => fundo.remove());

    salvar.addEventListener("click", function () {
        const nome = campoNome.value.trim();

        if (!nome) {
            alert("Digite o nome do item.");
            campoNome.focus();
            return;
        }

        function concluirSalvamento(imagemFinal) {
            const idFinal = id === null ? obterProximoId() : id;

            detalhesItens[idFinal] = {
                nome: nome,
                imagem: imagemFinal || ""
            };

            if (id === null) {
                listaIdsItens.push(idFinal);
                listaIdsItens.sort((a, b) => a - b);
            }

            if (!salvarDados(chaveDetalhesItens, detalhesItens)) {
                if (id === null) {
                    listaIdsItens = listaIdsItens.filter(
                        itemId => itemId !== idFinal
                    );
                }
                return;
            }

            salvarDados(chaveItens, listaIdsItens);

            atualizarListaItens();

            if (!ehAnfitriao && !cartelaValida(itensCartela)) {
                itensCartela = completarCartela(itensCartela);
                salvarDados(chaveCartela, itensCartela);
            }

            itensMarcados = itensMarcados.filter(itemId =>
                listaIdsItens.includes(itemId)
            );

            itensSorteados = itensSorteados.filter(itemId =>
                listaIdsItens.includes(itemId)
            );

            salvarDados(chaveMarcados, itensMarcados);
            salvarDados(chaveSorteados, itensSorteados);

            atualizarEstadoSorteio();
            renderizarTodosItens();
            renderizarResumoItens();

            if (!ehAnfitriao) {
                montarCartela();
            }

            fundo.remove();
        }

        if (campoImagem.files.length > 0) {
            const arquivo = campoImagem.files[0];
            const leitor = new FileReader();

            leitor.onload = function () {
                concluirSalvamento(leitor.result);
            };

            leitor.onerror = function () {
                alert("Não foi possível carregar essa imagem.");
            };

            leitor.readAsDataURL(arquivo);
        } else {
            const imagemAtual = itemExistente
                ? itemExistente.imagem
                : "";

            concluirSalvamento(imagemAtual);
        }
    });

    botoes.appendChild(cancelar);
    botoes.appendChild(salvar);

    painel.appendChild(titulo);
    painel.appendChild(campoNome);
    painel.appendChild(legendaImagem);
    painel.appendChild(campoImagem);
    painel.appendChild(preview);
    painel.appendChild(botoes);

    fundo.appendChild(painel);

    fundo.addEventListener("click", function (evento) {
        if (evento.target === fundo) {
            fundo.remove();
        }
    });

    document.body.appendChild(fundo);

    campoNome.focus();
}

function obterProximoId() {
    return listaIdsItens.length > 0
        ? Math.max(...listaIdsItens) + 1
        : 1;
}

// ==========================================
// ADICIONAR / EDITAR ITEM
// ==========================================

function adicionarItem() {
    if (!ehAnfitriao) return;
    abrirEditorItem();
}

function editarItem(id) {
    if (!ehAnfitriao) return;
    abrirEditorItem(id);
}

// ==========================================
// REMOVER ITEM
// ==========================================

function removerItem(id) {
    if (!ehAnfitriao) return;

    const item = obterItem(id);

    const confirmar = confirm(
        `Deseja realmente remover "${item.nome}"?`
    );

    if (!confirmar) return;

    listaIdsItens = listaIdsItens.filter(itemId => itemId !== id);

    delete detalhesItens[id];

    itensSorteados = itensSorteados.filter(itemId => itemId !== id);

    salvarDados(chaveItens, listaIdsItens);
    salvarDados(chaveDetalhesItens, detalhesItens);
    salvarDados(chaveSorteados, itensSorteados);

    atualizarListaItens();
    atualizarEstadoSorteio();

    renderizarTodosItens();
    renderizarResumoItens();

    const ultimoSorteado = itensSorteados.length > 0
        ? itensSorteados[itensSorteados.length - 1]
        : null;

    if (ultimoSorteado !== null) {
        mostrarItemSorteado(ultimoSorteado);
    } else {
        limparItemSorteado();
    }
}

// ==========================================
// GERENCIAR TODOS OS ITENS
// ==========================================

let quantidadeVisivel = ITENS_POR_PAGINA;

function renderizarTodosItens() {
    gradeGerenciarItens.innerHTML = "";

    const botaoAdicionar = document.createElement("button");

    botaoAdicionar.type = "button";
    botaoAdicionar.className = "quadrado-item quadrado-adicionar";
    botaoAdicionar.setAttribute("aria-label", "Adicionar item");

    const simboloMais = document.createElement("span");
    simboloMais.textContent = "+";

    const textoAdicionar = document.createElement("small");
    textoAdicionar.textContent = "ADICIONAR";

    botaoAdicionar.appendChild(simboloMais);
    botaoAdicionar.appendChild(textoAdicionar);

    botaoAdicionar.addEventListener("click", adicionarItem);

    gradeGerenciarItens.appendChild(botaoAdicionar);

    const itensVisiveis = listaIdsItens.slice(0, quantidadeVisivel);

    itensVisiveis.forEach(id => {
        const item = obterItem(id);

        const quadrado = document.createElement("div");
        quadrado.className = "quadrado-item quadrado-numero";

        const numero = document.createElement("span");
        numero.className = "numero-item";
        numero.textContent = formatarNumero(id);

        const imagem = document.createElement("img");
        imagem.className = "imagem-quadrado-item";
        imagem.alt = item.nome;

        if (item.imagem) {
            imagem.src = item.imagem;

            imagem.onerror = function () {
                this.style.display = "none";
            };
        } else {
            imagem.style.display = "none";
        }

        const nome = document.createElement("small");
        nome.className = "nome-quadrado-item";
        nome.textContent = item.nome;

        const botaoEditar = document.createElement("button");
        botaoEditar.type = "button";
        botaoEditar.className = "editar-item";
        botaoEditar.textContent = "✎";
        botaoEditar.title = "Editar item";

        botaoEditar.addEventListener("click", function (evento) {
            evento.stopPropagation();
            editarItem(id);
        });

        const botaoRemover = document.createElement("button");
        botaoRemover.type = "button";
        botaoRemover.className = "remover-item";
        botaoRemover.textContent = "×";
        botaoRemover.title = "Remover item";

        botaoRemover.addEventListener("click", function (evento) {
            evento.stopPropagation();
            removerItem(id);
        });

        quadrado.appendChild(imagem);
        quadrado.appendChild(numero);
        quadrado.appendChild(nome);
        quadrado.appendChild(botaoEditar);
        quadrado.appendChild(botaoRemover);

        gradeGerenciarItens.appendChild(quadrado);
    });

    totalItensCompleto.textContent =
        `${listaIdsItens.length} itens cadastrados`;

    const restantes = listaIdsItens.length - itensVisiveis.length;

    if (restantes > 0) {
        verMaisItens.hidden = false;
        verMaisItens.textContent =
            `VER MAIS (${Math.min(ITENS_POR_PAGINA, restantes)})`;
    } else if (quantidadeVisivel > ITENS_POR_PAGINA) {
        verMaisItens.hidden = false;
        verMaisItens.textContent = "VER MENOS";
    } else {
        verMaisItens.hidden = true;
    }
}

// ==========================================
// BOTÃO VER MAIS / VER MENOS
// ==========================================

verMaisItens.addEventListener("click", function () {
    if (quantidadeVisivel >= listaIdsItens.length) {
        quantidadeVisivel = ITENS_POR_PAGINA;
    } else {
        quantidadeVisivel = Math.min(
            quantidadeVisivel + ITENS_POR_PAGINA,
            listaIdsItens.length
        );
    }

    renderizarTodosItens();
});

// ==========================================
// CONTROLE DO SORTEIO
// ==========================================

function atualizarEstadoSorteio() {
    const disponiveis = todosItens.filter(item =>
        !itensSorteados.includes(item.id)
    );

    botaoSortear.disabled =
        !ehAnfitriao ||
        disponiveis.length === 0 ||
        sorteioEmAndamento;

    if (itensSorteados.length === 0) {
        botaoSortear.textContent = "SORTEAR";
    } else {
        botaoSortear.textContent = "SORTEAR NOVAMENTE";
    }

    if (disponiveis.length === 0 && todosItens.length > 0) {
        mensagemSorteio.textContent =
            "Todos os itens foram sorteados!";
    }
}

// ==========================================
// CONTADOR DA CARTELA
// ==========================================

function atualizarContador() {
    if (ehAnfitriao) return;

    quantidadeMarcados.textContent = itensMarcados.length;
}

// ==========================================
// MARCAR ITEM NA CARTELA
// ==========================================

function marcarItem(id, elemento) {
    if (ehAnfitriao) return;

    if (!itensSorteados.includes(id)) {
        mensagemSorteio.textContent =
            "Você só pode marcar um item depois que ele for sorteado.";
        return;
    }

    if (itensMarcados.includes(id)) {
        itensMarcados = itensMarcados.filter(item => item !== id);
        elemento.classList.remove("marcado");
    } else {
        itensMarcados.push(id);
        elemento.classList.add("marcado");
    }

    salvarDados(chaveMarcados, itensMarcados);

    atualizarContador();

    mensagemSorteio.textContent = "";
}

// ==========================================
// MONTAR CARTELA
// ==========================================

function montarCartela() {
    if (ehAnfitriao) {
        cartela.replaceChildren();
        return;
    }

    cartela.innerHTML = "";

    itensCartela.forEach(id => {
        const item = todosItens.find(
            elemento => elemento.id === id
        );

        if (!item) return;

        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "item-cartela";
        botao.setAttribute("aria-label", item.nome);

        const imagem = document.createElement("img");
        imagem.alt = item.nome;

        if (item.imagem) {
            imagem.src = item.imagem;

            imagem.onerror = function () {
                this.style.display = "none";

                const aviso = document.createElement("span");
                aviso.textContent = formatarNumero(id);

                botao.appendChild(aviso);
            };
        } else {
            imagem.style.display = "none";

            const aviso = document.createElement("span");
            aviso.textContent = formatarNumero(id);

            botao.appendChild(aviso);
        }

        const legenda = document.createElement("small");
        legenda.className = "nome-item-cartela";
        legenda.textContent = item.nome;

        botao.appendChild(imagem);
        botao.appendChild(legenda);

        if (itensMarcados.includes(id)) {
            botao.classList.add("marcado");
        }

        botao.addEventListener("click", function () {
            marcarItem(id, botao);
        });

        cartela.appendChild(botao);
    });

    atualizarContador();
}

// ==========================================
// LIMPAR ITEM SORTEADO
// ==========================================

function limparItemSorteado() {
    mensagemInicial.style.display = "block";
    imagemSorteada.style.display = "flex";

    numeroSorteado.textContent = "--";
    numeroSorteado.style.display = "none";

    itemSorteado.removeAttribute("src");
    itemSorteado.style.display = "none";

    nomeItemSorteado.textContent = "Boa sorte!";
}

// ==========================================
// EXIBIR ITEM SORTEADO
// ==========================================

function mostrarItemSorteado(id) {
    const item = todosItens.find(
        elemento => elemento.id === id
    );

    if (!item) return;

    mensagemInicial.style.display = "none";
    imagemSorteada.style.display = "flex";

    numeroSorteado.textContent = formatarNumero(id);
    numeroSorteado.style.display = "block";

    nomeItemSorteado.textContent = item.nome;

    itemSorteado.style.display = "none";
    itemSorteado.removeAttribute("src");

    if (item.imagem) {
        itemSorteado.src = item.imagem;

        itemSorteado.onload = function () {
            numeroSorteado.style.display = "none";
            itemSorteado.style.display = "block";
        };

        itemSorteado.onerror = function () {
            itemSorteado.style.display = "none";
            numeroSorteado.style.display = "block";
        };
    }

    mensagemSorteio.textContent = "Item sorteado com sucesso!";
}

// ==========================================
// REALIZAR SORTEIO NO SUPABASE
// ==========================================

let sorteioEmAndamento = false;

async function sortearItem() {
    if (!ehAnfitriao || sorteioEmAndamento) return;

    if (salaId === "sem-sala") {
        mensagemSorteio.textContent = "Sala não identificada.";
        return;
    }

    const disponiveis = todosItens.filter(
        item => !itensSorteados.includes(item.id)
    );

    if (disponiveis.length === 0) {
        mensagemSorteio.textContent =
            "Todos os itens já foram sorteados!";

        atualizarEstadoSorteio();
        return;
    }

    const indiceAleatorio = Math.floor(
        Math.random() * disponiveis.length
    );

    const itemEscolhido = disponiveis[indiceAleatorio];

    sorteioEmAndamento = true;
    botaoSortear.disabled = true;
    botaoSortear.textContent = "SORTEANDO...";
    mensagemSorteio.textContent = "Registrando sorteio...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "registrar_sorteio",
            {
                p_sala_id: salaId,
                p_numero: itemEscolhido.id,
                p_item_nome: itemEscolhido.nome
            }
        );

        if (error) {
            throw error;
        }

        if (data && data.sucesso === false) {
            throw new Error(
                data.mensagem || "O Supabase recusou o sorteio."
            );
        }

        console.log("Sorteio registrado:", data);

        await carregarSorteiosServidor();

        mensagemSorteio.textContent =
            "Item sorteado e sincronizado com a sala!";

    } catch (erro) {
        console.error("Erro ao registrar sorteio:", erro);

        mensagemSorteio.textContent =
            erro.message || "Não foi possível registrar o sorteio.";

    } finally {
        sorteioEmAndamento = false;
        atualizarEstadoSorteio();
    }
}

// ==========================================
// EVENTO DO BOTÃO SORTEAR
// ==========================================

botaoSortear.addEventListener("click", function () {
    if (!ehAnfitriao) return;

    sortearItem();
});

// ==========================================
// ATALHO DE TECLADO PARA O ANFITRIÃO
// ==========================================

document.addEventListener("keydown", function (evento) {
    if (!ehAnfitriao) return;

    if (evento.code !== "Space") return;

    const elementoAtivo = document.activeElement;

    const digitando =
        elementoAtivo &&
        (
            elementoAtivo.tagName === "INPUT" ||
            elementoAtivo.tagName === "TEXTAREA" ||
            elementoAtivo.isContentEditable
        );

    if (digitando) return;

    if (
        painelItens.hidden === false ||
        painelTodosItens.hidden === false ||
        painelJogadores.hidden === false
    ) {
        return;
    }

    evento.preventDefault();

    if (!botaoSortear.disabled) {
        sortearItem();
    }
});

// ==========================================
// INICIALIZAÇÃO
// ==========================================

async function inicializarBingo() {
    try {
        if (salaId === "sem-sala") {
            throw new Error("Não foi possível identificar a sala.");
        }

        mensagemSorteio.textContent = "Conectando à sala...";

        // 1. Garantir autenticação.
        await garantirAutenticacao();

        // 2. Carregar itens oficiais da sala.
        await carregarConfiguracoesCompartilhadas();

        // 3. Validar a cartela com os itens oficiais.
        if (!ehAnfitriao) {
            if (!cartelaValida(itensCartela)) {
                itensCartela = completarCartela(itensCartela || []);
                salvarDados(chaveCartela, itensCartela);
            }

            itensMarcados = itensMarcados.filter(id =>
                itensCartela.includes(id)
            );

            salvarDados(chaveMarcados, itensMarcados);
            montarCartela();
        }

        // 4. Carregar o histórico de sorteios.
        await carregarSorteiosServidor();

        // 5. Conectar todos os participantes aos sorteios em tempo real.
        conectarSorteiosTempoReal();

        // 6. Conectar os avatares do anfitrião.
        if (ehAnfitriao) {
            conectarAvataresJogadores();
        }

        // 7. Atualizar os painéis.
        atualizarListaItens();
        renderizarResumoItens();
        renderizarTodosItens();
        atualizarEstadoSorteio();

        if (!ehAnfitriao) {
            atualizarContador();
        }

        console.log("Bingo inicializado com sucesso.");

        if (ehAnfitriao) {
            mensagemSorteio.textContent = "";
        } else {
            mensagemSorteio.textContent =
                "Você está participando como jogador.";
        }

    } catch (erro) {
        console.error("Erro ao inicializar bingo:", erro);

        mensagemSorteio.textContent =
            erro.message || "Não foi possível carregar o bingo.";

        botaoSortear.disabled = true;
    }
}

inicializarBingo();

// ==========================================
// ENCERRAR CONEXÕES
// ==========================================

window.addEventListener("beforeunload", function () {
    if (canalJogadores) {
        supabaseClient.removeChannel(canalJogadores);
    }

    if (canalSorteios) {
        supabaseClient.removeChannel(canalSorteios);
    }
});
