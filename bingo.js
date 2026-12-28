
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
    textoTituloCartela,
    avatarCartela,
    avatarCartelaFallback,
    botaoSortear,
    mensagemSorteio,
    cartela,
    quantidadeMarcados,
    menuRadial,
    botaoEngrenagem,
    imagemSorteada,
    mensagemInicial,
    numeroSorteado,
    itemSorteado,
    nomeItemSorteado,
    gradeResumoItens,
    gradeGerenciarItens,
    totalItensResumo,
    totalItensCompleto,
    verMaisItens,
    telaPrincipalBingo,
    painelItens,
    painelTodosItens,
    painelJogadores,
    abrirItens,
    abrirJogadores,
    fecharMenu,
    voltarPrincipal,
    voltarItens,
    voltarJogadores
];

if (elementosEssenciais.some(elemento => !elemento)) {
    console.error("Estrutura HTML incompleta.");
    throw new Error("Um ou mais elementos necessários não foram encontrados.");
}

// ==========================================
// ESTADO DA PARTIDA
// ==========================================

let todosItens = [];
let listaIdsItens = [];
let detalhesItens = {};

let itensCartela = [];
let itensMarcados = [];
let itensSorteados = [];

let cartelaId = null;
let jogadorId = null;

let quantidadeVisivel = ITENS_POR_PAGINA;

let canalJogadores = null;
let canalSorteios = null;
let canalCartela = null;

let carregamentoConcluido = false;
let sorteioEmAndamento = false;
let marcacaoEmAndamento = false;

// ==========================================
// IDENTIFICAÇÃO VISUAL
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

if (ehAnfitriao) {
    botaoSortear.style.display = "block";
    botaoSortear.disabled = true;
    menuRadial.style.display = "flex";
    mensagemSorteio.textContent = "Carregando partida...";
} else {
    botaoSortear.style.display = "none";
    menuRadial.style.display = "none";
    menuRadial.classList.remove("aberto");

    mensagemSorteio.textContent =
        "Você está participando como jogador.";
}

// ==========================================
// AUTENTICAÇÃO
// ==========================================

async function garantirAutenticacao() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) throw error;

    if (data.session) {
        return data.session;
    }

    const { data: novaSessao, error: erroLogin } =
        await supabaseClient.auth.signInAnonymously();

    if (erroLogin) throw erroLogin;

    if (!novaSessao.session) {
        throw new Error("Não foi possível autenticar o jogador.");
    }

    return novaSessao.session;
}

// ==========================================
// ARMAZENAMENTO LOCAL AUXILIAR
// ==========================================

const chaveItens = `bingo_itens_${salaId}`;
const chaveDetalhesItens = `bingo_detalhes_itens_${salaId}`;

function salvarDados(chave, dados) {
    try {
        localStorage.setItem(chave, JSON.stringify(dados));
        return true;
    } catch (erro) {
        console.error("Erro ao salvar dados locais:", erro);
        return false;
    }
}

// ==========================================
// UTILITÁRIOS
// ==========================================

function formatarNumero(id) {
    return String(id).padStart(2, "0");
}

function embaralhar(lista) {
    const resultado = [...lista];

    for (let i = resultado.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [resultado[i], resultado[j]] =
            [resultado[j], resultado[i]];
    }

    return resultado;
}

function obterItem(id) {
    const detalhes = detalhesItens[id] || {};

    return {
        id,
        nome: detalhes.nome || `Item ${formatarNumero(id)}`,
        imagem: detalhes.imagem || `assets/item${formatarNumero(id)}.png`
    };
}

function atualizarListaItens() {
    todosItens = listaIdsItens.map(id => obterItem(id));
}

// ==========================================
// CARREGAR CONFIGURAÇÕES COMPARTILHADAS
// ==========================================


async function carregarConfiguracoesCompartilhadas() {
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
            "Esta sala ainda não possui configurações salvas no Supabase."
        );
    }

    let itensRecebidos = data.itens;

    // Aceita JSONB em formato de texto ou array.
    if (typeof itensRecebidos === "string") {
        try {
            itensRecebidos = JSON.parse(itensRecebidos);
        } catch (erro) {
            console.error("Erro ao interpretar JSON dos itens:", erro);
            throw new Error("As configurações da sala possuem JSON inválido.");
        }
    }

    if (!Array.isArray(itensRecebidos)) {
        console.error("Formato recebido:", itensRecebidos);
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

    console.log(
        "Configurações carregadas:",
        listaIdsItens.length,
        "itens."
    );

    return true;
}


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

const listaAvataresBingo =
    colunaAvatares.querySelector("#listaAvataresBingo");

const contadorAvatares =
    colunaAvatares.querySelector("#contadorAvatares");

if (ehAnfitriao) {
    telaPrincipalBingo.insertBefore(
        colunaAvatares,
        telaPrincipalBingo.firstChild
    );
} else {
    colunaAvatares.hidden = true;
}

// ==========================================
// ESTILO DOS AVATARES
// ==========================================

const estiloAvatares = document.createElement("style");

estiloAvatares.textContent = `
    #telaPrincipalBingo[hidden] {
        display: none !important;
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
        color: #555;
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
        opacity: 0.75;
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
// TAMANHO DOS AVATARES
// ==========================================

function calcularTamanhoAvatar(quantidade) {
    return Math.max(
        44,
        Math.min(72, 72 - Math.max(0, quantidade - 2) * 1.6)
    );
}

// ==========================================
// RENDERIZAR AVATARES
// ==========================================

function renderizarAvatares(jogadores) {
    if (!ehAnfitriao) return;

    listaAvataresBingo.replaceChildren();

    const tamanho = calcularTamanhoAvatar(jogadores.length);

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
        jogadores.length === 1
            ? "1 jogador"
            : `${jogadores.length} jogadores`;
}

// ==========================================
// ATUALIZAR AVATARES
// ==========================================

async function atualizarAvataresJogadores() {
    if (!ehAnfitriao) return;

    const { data, error } = await supabaseClient
        .from("jogadores")
        .select("id, nome, avatar, eh_anfitriao, entrou_em")
        .eq("sala_id", salaId)
        .eq("eh_anfitriao", false)
        .order("entrou_em", { ascending: true });

    if (error) {
        console.error("Erro ao carregar jogadores:", error);
        return;
    }

    renderizarAvatares(data || []);
}

// ==========================================
// CARREGAR SORTEIOS DO SUPABASE
// ==========================================

async function carregarSorteios() {
    const { data, error } = await supabaseClient
        .from("sorteios")
        .select("id, numero, item_nome, criado_em")
        .eq("sala_id", salaId)
        .order("id", { ascending: true });

    if (error) throw error;

    itensSorteados = (data || [])
        .map(sorteio => Number(sorteio.numero))
        .filter(id => listaIdsItens.includes(id));

    atualizarEstadoSorteio();

    if (itensSorteados.length > 0) {
        mostrarItemSorteado(
            itensSorteados[itensSorteados.length - 1]
        );
    } else {
        limparItemSorteado();
    }

    if (!ehAnfitriao) {
        montarCartela();
    }
}

// ==========================================
// CARREGAR CARTELA DO JOGADOR
// ==========================================

async function carregarCartela() {
    if (ehAnfitriao) return;

    const { data, error } = await supabaseClient.rpc(
        "gerar_cartela",
        {
            p_sala_id: salaId
        }
    );

    if (error) throw error;

    if (!data || !data.id) {
        throw new Error("Não foi possível carregar sua cartela.");
    }

    cartelaId = data.id;
    itensCartela = Array.isArray(data.itens)
        ? data.itens.map(Number)
        : [];

    itensMarcados = Array.isArray(data.marcados)
        ? data.marcados.map(Number)
        : [];

    if (
        itensCartela.length !== TOTAL_CARTELA ||
        itensCartela.some(id => !listaIdsItens.includes(id))
    ) {
        throw new Error("A cartela recebida possui itens inválidos.");
    }

    itensMarcados = itensMarcados.filter(id =>
        itensCartela.includes(id)
    );

    montarCartela();
}

// ==========================================
// ATUALIZAR CARTELA DO SUPABASE
// ==========================================

async function atualizarCartelaCompartilhada() {
    if (ehAnfitriao || !cartelaId) return;

    const { data, error } = await supabaseClient
        .from("cartelas")
        .select("id, itens, marcados")
        .eq("id", cartelaId)
        .eq("sala_id", salaId)
        .maybeSingle();

    if (error) {
        console.error("Erro ao atualizar cartela:", error);
        return;
    }

    if (!data) return;

    itensCartela = (data.itens || []).map(Number);
    itensMarcados = (data.marcados || []).map(Number);

    montarCartela();
}

// ==========================================
// CONEXÃO REALTIME DOS JOGADORES
// ==========================================

function conectarAvataresJogadores() {
    if (!ehAnfitriao) return;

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
            atualizarAvataresJogadores
        )
        .subscribe(status => {
            if (status === "SUBSCRIBED") {
                atualizarAvataresJogadores();
            }
        });
}

// ==========================================
// CONEXÃO REALTIME DOS SORTEIOS
// ==========================================

function conectarSorteios() {
    canalSorteios = supabaseClient
        .channel("sorteios-bingo-" + salaId)
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "sorteios",
                filter: "sala_id=eq." + salaId
            },
            async () => {
                try {
                    await carregarSorteios();
                } catch (erro) {
                    console.error("Erro ao sincronizar sorteios:", erro);
                }
            }
        )
        .subscribe(status => {
            if (status === "SUBSCRIBED") {
                carregarSorteios().catch(console.error);
            }
        });
}

// ==========================================
// CONEXÃO REALTIME DA CARTELA
// ==========================================

function conectarCartela() {
    if (ehAnfitriao || !cartelaId) return;

    canalCartela = supabaseClient
        .channel("cartela-bingo-" + cartelaId)
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "cartelas",
                filter: "sala_id=eq." + salaId
            },
            atualizarCartelaCompartilhada
        )
        .subscribe(status => {
            if (status === "SUBSCRIBED") {
                atualizarCartelaCompartilhada();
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
    gradeResumoItens.replaceChildren();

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
// GERENCIAR TODOS OS ITENS
// ==========================================

function renderizarTodosItens() {
    gradeGerenciarItens.replaceChildren();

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
        imagem.src = item.imagem;
        imagem.alt = item.nome;

        imagem.onerror = function () {
            this.style.display = "none";
        };

        const nome = document.createElement("small");
        nome.className = "nome-quadrado-item";
        nome.textContent = item.nome;

        quadrado.appendChild(imagem);
        quadrado.appendChild(numero);
        quadrado.appendChild(nome);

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
        !carregamentoConcluido ||
        sorteioEmAndamento ||
        disponiveis.length === 0;

    botaoSortear.textContent =
        itensSorteados.length === 0
            ? "SORTEAR"
            : "SORTEAR NOVAMENTE";

    if (
        carregamentoConcluido &&
        disponiveis.length === 0 &&
        todosItens.length > 0
    ) {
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

async function marcarItem(id, elemento) {
    if (ehAnfitriao || marcacaoEmAndamento) return;

    if (!itensSorteados.includes(id)) {
        mensagemSorteio.textContent =
            "Você só pode marcar um item depois que ele for sorteado.";
        return;
    }

    marcacaoEmAndamento = true;

    const estavaMarcado = itensMarcados.includes(id);
    const novoEstado = !estavaMarcado;

    elemento.disabled = true;

    try {
        const { data, error } = await supabaseClient.rpc(
            "marcar_item_cartela",
            {
                p_sala_id: salaId,
                p_numero: id,
                p_marcado: novoEstado
            }
        );

        if (error) throw error;

        if (!data) {
            throw new Error("O Supabase não retornou a cartela atualizada.");
        }

        itensMarcados = Array.isArray(data.marcados)
            ? data.marcados.map(Number)
            : [];

        montarCartela();

        mensagemSorteio.textContent = "";
    } catch (erro) {
        console.error("Erro ao marcar item:", erro);

        mensagemSorteio.textContent =
            erro.message || "Não foi possível atualizar sua marcação.";
    } finally {
        marcacaoEmAndamento = false;
        montarCartela();
    }
}

// ==========================================
// MONTAR CARTELA
// ==========================================

function montarCartela() {
    if (ehAnfitriao) {
        cartela.replaceChildren();
        return;
    }

    cartela.replaceChildren();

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

        imagem.src = item.imagem;
        imagem.alt = item.nome;

        imagem.onerror = function () {
            this.style.display = "none";

            if (!botao.querySelector(".fallback-item-cartela")) {
                const aviso = document.createElement("span");

                aviso.className = "fallback-item-cartela";
                aviso.textContent = formatarNumero(id);

                botao.appendChild(aviso);
            }
        };

        const legenda = document.createElement("small");

        legenda.className = "nome-item-cartela";
        legenda.textContent = item.nome;

        botao.appendChild(imagem);
        botao.appendChild(legenda);

        if (itensMarcados.includes(id)) {
            botao.classList.add("marcado");
        }

        if (!itensSorteados.includes(id)) {
            botao.classList.add("nao-sorteado");
        }

        botao.disabled = marcacaoEmAndamento;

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

    if (item.imagem) {
        itemSorteado.onload = function () {
            numeroSorteado.style.display = "none";
            itemSorteado.style.display = "block";
        };

        itemSorteado.onerror = function () {
            itemSorteado.style.display = "none";
            numeroSorteado.style.display = "block";
        };

        itemSorteado.src = item.imagem;
    }

    if (!ehAnfitriao) {
        mensagemSorteio.textContent =
            "Um novo item foi sorteado!";
    } else {
        mensagemSorteio.textContent =
            "Item sorteado com sucesso!";
    }
}

// ==========================================
// REALIZAR SORTEIO NO SUPABASE
// ==========================================

async function sortearItem() {
    if (!ehAnfitriao || sorteioEmAndamento || !carregamentoConcluido) {
        return;
    }

    const disponiveis = todosItens.filter(item =>
        !itensSorteados.includes(item.id)
    );

    if (disponiveis.length === 0) {
        mensagemSorteio.textContent =
            "Todos os itens já foram sorteados!";

        atualizarEstadoSorteio();
        return;
    }

    sorteioEmAndamento = true;
    atualizarEstadoSorteio();

    const indiceAleatorio = Math.floor(
        Math.random() * disponiveis.length
    );

    const itemEscolhido = disponiveis[indiceAleatorio];

    try {
        const { data, error } = await supabaseClient.rpc(
            "registrar_sorteio",
            {
                p_sala_id: salaId,
                p_numero: itemEscolhido.id,
                p_item_nome: itemEscolhido.nome
            }
        );

        if (error) throw error;

        if (!data || data.sucesso !== true) {
            throw new Error("O sorteio não foi confirmado pelo servidor.");
        }

        await carregarSorteios();

        mensagemSorteio.textContent =
            "Item sorteado e sincronizado com sucesso!";
    } catch (erro) {
        console.error("Erro ao registrar sorteio:", erro);

        mensagemSorteio.textContent =
            erro.message || "Não foi possível realizar o sorteio.";
    } finally {
        sorteioEmAndamento = false;
        atualizarEstadoSorteio();
    }
}

// ==========================================
// EVENTO DO BOTÃO SORTEAR
// ==========================================

botaoSortear.addEventListener("click", function () {
    sortearItem();
});

// ==========================================
// ATALHO DE TECLADO
// ==========================================

document.addEventListener("keydown", function (evento) {
    if (!ehAnfitriao || evento.code !== "Space") return;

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
// INICIALIZAÇÃO DA PARTIDA
// ==========================================

async function iniciarBingo() {
    try {
        if (salaId === "sem-sala") {
            throw new Error("Não foi possível identificar a sala.");
        }

        botaoSortear.disabled = true;

        mensagemSorteio.textContent =
            "Conectando ao servidor...";

        await garantirAutenticacao();

        await carregarConfiguracoesCompartilhadas();

        renderizarResumoItens();
        renderizarTodosItens();

        if (!ehAnfitriao) {
            await carregarCartela();
        }

        await carregarSorteios();

        carregamentoConcluido = true;

        atualizarEstadoSorteio();

        conectarSorteios();

        if (ehAnfitriao) {
            conectarAvataresJogadores();
        } else {
            conectarCartela();
        }

        if (!ehAnfitriao) {
            mensagemSorteio.textContent =
                "Você está participando como jogador.";
        }

        console.log("Bingo inicializado com sucesso.");
    } catch (erro) {
        console.error("Erro ao inicializar o bingo:", erro);

        mensagemSorteio.textContent =
            erro.message || "Erro ao carregar a partida.";

        botaoSortear.disabled = true;

        alert(
            "Não foi possível carregar o bingo.\n\n" +
            (erro.message || "Verifique sua conexão e tente novamente.")
        );
    }
}

iniciarBingo();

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

    if (canalCartela) {
        supabaseClient.removeChannel(canalCartela);
    }
});
