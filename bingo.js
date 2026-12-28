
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
const botaoBingo = document.getElementById("botaoBingo");
const mensagemBingo = document.getElementById("mensagemBingo");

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
    botaoBingo,
    mensagemBingo,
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
// ESTADO GERAL DA PARTIDA
// ==========================================

let partidaFinalizada = false;
let bingoConfirmado = false;
let bingoConfirmando = false;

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
// ESTILO DOS AVATARES E NOTIFICAÇÃO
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

    .avatar-jogador-bingo.confirmado-bingo {
        border: 3px solid #2e9b55;
        box-shadow: 0 0 0 2px rgba(46,155,85,0.18);
    }

    .avatar-jogador-bingo.confirmado-bingo::after {
        content: "✓";
        position: absolute;
        right: -1px;
        bottom: -1px;
        width: 19px;
        height: 19px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        color: #ffffff;
        background: #2e9b55;
        font-size: 12px;
        font-weight: 900;
        border: 1px solid #ffffff;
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

    #notificacaoBingo {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
        background: rgba(0,0,0,0.55);
    }

    #notificacaoBingo.visivel {
        display: flex;
    }

    #notificacaoBingo .notificacao-bingo-conteudo {
        width: min(360px, 100%);
        padding: 28px 22px;
        border-radius: 20px;
        background: #ffffff;
        box-shadow: 0 12px 45px rgba(0,0,0,0.28);
        text-align: center;
        animation: entradaNotificacaoBingo 0.25s ease;
    }

    #notificacaoBingo .notificacao-bingo-titulo {
        margin: 0 0 12px;
        font-size: 23px;
        font-weight: 900;
        color: #2e7d32;
    }

    #notificacaoBingo .notificacao-bingo-avatar {
        width: 100px;
        height: 100px;
        margin: 0 auto 14px;
        border-radius: 50%;
        overflow: hidden;
        background: #e8e1d5;
        border: 4px solid #2e9b55;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 40px;
    }

    #notificacaoBingo .notificacao-bingo-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    #notificacaoBingo .notificacao-bingo-nome {
        margin: 0 0 8px;
        font-size: 21px;
        font-weight: 800;
        color: #222222;
    }

    #notificacaoBingo .notificacao-bingo-texto {
        margin: 0 0 20px;
        font-size: 15px;
        color: #555555;
    }

    #notificacaoBingo .notificacao-bingo-fechar {
        padding: 11px 25px;
        border: none;
        border-radius: 10px;
        background: #2e7d32;
        color: #ffffff;
        font-weight: 800;
        cursor: pointer;
    }

    @keyframes entradaNotificacaoBingo {
        from {
            opacity: 0;
            transform: scale(0.9);
        }

        to {
            opacity: 1;
            transform: scale(1);
        }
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
// NOTIFICAÇÃO DE BINGO
// ==========================================

const notificacaoBingo = document.createElement("div");

notificacaoBingo.id = "notificacaoBingo";

notificacaoBingo.innerHTML = `
    <div class="notificacao-bingo-conteudo">
        <h2 class="notificacao-bingo-titulo">BINGO!</h2>

        <div class="notificacao-bingo-avatar" id="notificacaoBingoAvatar">
            👤
        </div>

        <p class="notificacao-bingo-nome" id="notificacaoBingoNome">
            Jogador
        </p>

        <p class="notificacao-bingo-texto">
            Confirmou o BINGO!
        </p>

        <button
            type="button"
            class="notificacao-bingo-fechar"
            id="fecharNotificacaoBingo"
        >
            CONTINUAR
        </button>
    </div>
`;

document.body.appendChild(notificacaoBingo);

const notificacaoBingoAvatar = document.getElementById(
    "notificacaoBingoAvatar"
);

const notificacaoBingoNome = document.getElementById(
    "notificacaoBingoNome"
);

const fecharNotificacaoBingo = document.getElementById(
    "fecharNotificacaoBingo"
);

let temporizadorNotificacaoBingo = null;

function fecharNotificacao() {
    notificacaoBingo.classList.remove("visivel");

    if (temporizadorNotificacaoBingo) {
        clearTimeout(temporizadorNotificacaoBingo);
        temporizadorNotificacaoBingo = null;
    }
}

fecharNotificacaoBingo.addEventListener(
    "click",
    fecharNotificacao
);

notificacaoBingo.addEventListener("click", function (evento) {
    if (evento.target === notificacaoBingo) {
        fecharNotificacao();
    }
});

function mostrarNotificacaoBingo(jogador) {
    if (!ehAnfitriao || !jogador) return;

    notificacaoBingoNome.textContent =
        jogador.nome || "Jogador";

    notificacaoBingoAvatar.replaceChildren();

    if (jogador.avatar) {
        const imagem = document.createElement("img");

        imagem.src = jogador.avatar;
        imagem.alt = `Avatar de ${jogador.nome || "jogador"}`;

        imagem.onerror = function () {
            notificacaoBingoAvatar.textContent = "👤";
        };

        notificacaoBingoAvatar.appendChild(imagem);
    } else {
        notificacaoBingoAvatar.textContent = "👤";
    }

    notificacaoBingo.classList.add("visivel");

    if (temporizadorNotificacaoBingo) {
        clearTimeout(temporizadorNotificacaoBingo);
    }

    temporizadorNotificacaoBingo = setTimeout(
        fecharNotificacao,
        7000
    );
}

// ==========================================
// AUTENTICAÇÃO
// ==========================================

let sessaoAtual = null;

async function garantirAutenticacao() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        throw new Error(
            "Não foi possível verificar a autenticação: " + error.message
        );
    }

    if (data.session) {
        sessaoAtual = data.session;

        console.log(
            "Usuário autenticado:",
            sessaoAtual.user.id
        );

        return sessaoAtual;
    }

    const { data: novaSessao, error: erroLogin } =
        await supabaseClient.auth.signInAnonymously();

    if (erroLogin) {
        throw new Error(
            "Não foi possível autenticar o jogador: " +
            erroLogin.message
        );
    }

    sessaoAtual = novaSessao.session;

    console.log(
        "Autenticação anônima realizada:",
        sessaoAtual.user.id
    );

    return sessaoAtual;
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
// CONFIRMAÇÕES DOS JOGADORES
// ==========================================

let confirmacoesPorJogador = new Map();

let canalConfirmacoes = null;
let notificacoesExibidas = new Set();

async function carregarConfirmacoesAnfitriao() {
    if (!ehAnfitriao || salaId === "sem-sala") return [];

    const { data, error } = await supabaseClient
        .from("confirmacoes_bingo")
        .select("jogador_id, confirmado_em")
        .eq("sala_id", salaId)
        .order("confirmado_em", { ascending: true });

    if (error) {
        console.error(
            "Erro ao carregar confirmações:",
            error
        );

        return [];
    }

    confirmacoesPorJogador = new Map();

    (data || []).forEach(confirmacao => {
        confirmacoesPorJogador.set(
            confirmacao.jogador_id,
            confirmacao.confirmado_em
        );

        // Confirmações antigas não devem gerar
        // notificações novamente ao carregar a página.

        notificacoesExibidas.add(confirmacao.jogador_id);
    });

    return data || [];
}

// ==========================================
// RENDERIZAR AVATARES
// ==========================================

function renderizarAvatares(jogadores) {
    if (!ehAnfitriao) return;

    listaAvataresBingo.replaceChildren();

    // Jogadores confirmados primeiro.
    // Entre eles, respeita a ordem de confirmação.

    const jogadoresOrdenados = [...jogadores].sort(
        (a, b) => {
            const confirmacaoA = confirmacoesPorJogador.get(a.id);
            const confirmacaoB = confirmacoesPorJogador.get(b.id);

            if (confirmacaoA && !confirmacaoB) return -1;
            if (!confirmacaoA && confirmacaoB) return 1;

            if (confirmacaoA && confirmacaoB) {
                return new Date(confirmacaoA) - new Date(confirmacaoB);
            }

            return new Date(a.entrou_em) - new Date(b.entrou_em);
        }
    );

    const quantidade = jogadoresOrdenados.length;
    const tamanho = calcularTamanhoAvatar(quantidade);

    listaAvataresBingo.style.setProperty(
        "--tamanho-avatar",
        `${tamanho}px`
    );

    jogadoresOrdenados.forEach(jogador => {
        const avatar = document.createElement("div");

        avatar.className = "avatar-jogador-bingo";
        avatar.title = jogador.nome;

        if (confirmacoesPorJogador.has(jogador.id)) {
            avatar.classList.add("confirmado-bingo");
            avatar.title += " — BINGO confirmado";
        }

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

    await carregarConfirmacoesAnfitriao();

    renderizarAvatares(data || []);
}

// ==========================================
// BUSCAR JOGADOR PARA NOTIFICAÇÃO
// ==========================================

async function buscarJogadorConfirmado(jogadorIdConfirmado) {
    const { data, error } = await supabaseClient
        .from("jogadores")
        .select("id, nome, avatar")
        .eq("id", jogadorIdConfirmado)
        .eq("sala_id", salaId)
        .eq("eh_anfitriao", false)
        .maybeSingle();

    if (error) {
        console.error(
            "Erro ao buscar jogador confirmado:",
            error
        );

        return null;
    }

    return data;
}

// ==========================================
// ATUALIZAÇÃO EM TEMPO REAL DOS AVATARES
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
// TEMPO REAL DAS CONFIRMAÇÕES
// ==========================================

function conectarConfirmacoesBingo() {
    if (!ehAnfitriao || salaId === "sem-sala") return;

    canalConfirmacoes = supabaseClient
        .channel("confirmacoes-bingo-" + salaId)
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "confirmacoes_bingo",
                filter: "sala_id=eq." + salaId
            },
            async function (payload) {
                console.log(
                    "Alteração nas confirmações de BINGO:",
                    payload
                );

                const jogadorIdConfirmado =
                    payload.new?.jogador_id;

                if (
                    payload.eventType === "INSERT" &&
                    jogadorIdConfirmado &&
                    !notificacoesExibidas.has(jogadorIdConfirmado)
                ) {
                    notificacoesExibidas.add(jogadorIdConfirmado);

                    const jogador = await buscarJogadorConfirmado(
                        jogadorIdConfirmado
                    );

                    if (jogador) {
                        mostrarNotificacaoBingo(jogador);
                    }
                }

                await atualizarAvataresJogadores();
            }
        )
        .subscribe(status => {
            console.log(
                "Conexão das confirmações:",
                status
            );

            if (status === "SUBSCRIBED") {
                atualizarAvataresJogadores();
            }
        });
}

// ==========================================
// ESTADO DA PARTIDA NO SUPABASE
// ==========================================

let canalSala = null;

function definirPartidaFinalizada() {
    if (partidaFinalizada) return;

    partidaFinalizada = true;

    botaoSortear.disabled = true;
    botaoBingo.disabled = true;

    botaoSortear.textContent = "PARTIDA FINALIZADA";

    if (ehAnfitriao) {
        mensagemSorteio.textContent =
            "Partida finalizada! Todos os jogadores confirmaram BINGO.";
    } else {
        mensagemBingo.textContent = bingoConfirmado
            ? "BINGO confirmado! A partida foi finalizada."
            : "A partida foi finalizada.";
    }

    atualizarEstadoSorteio();
    atualizarEstadoBingo();

    console.log("Partida finalizada.");
}

async function carregarStatusSala() {
    const { data, error } = await supabaseClient
        .from("salas")
        .select("status")
        .eq("id", salaId)
        .maybeSingle();

    if (error) {
        console.error(
            "Erro ao consultar status da sala:",
            error
        );

        return;
    }

    if (data?.status === "finalizada") {
        definirPartidaFinalizada();
    }
}

function conectarStatusSala() {
    if (salaId === "sem-sala") return;

    canalSala = supabaseClient
        .channel("status-sala-bingo-" + salaId)
        .on(
            "postgres_changes",
            {
                event: "UPDATE",
                schema: "public",
                table: "salas",
                filter: "id=eq." + salaId
            },
            function (payload) {
                console.log(
                    "Atualização do status da sala:",
                    payload.new?.status
                );

                if (payload.new?.status === "finalizada") {
                    definirPartidaFinalizada();
                }
            }
        )
        .subscribe(status => {
            console.log("Conexão do status da sala:", status);

            if (status === "SUBSCRIBED") {
                carregarStatusSala();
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
        imagem: detalhes.imagem || `assets/item${formatarNumero(id)}.png`
    };
}

function atualizarListaItens() {
    todosItens = listaIdsItens.map(id => obterItem(id));
}

atualizarListaItens();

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
            "Esta sala ainda não possui configurações salvas no Supabase."
        );
    }

    let itensRecebidos = data.itens;

    if (typeof itensRecebidos === "string") {
        try {
            itensRecebidos = JSON.parse(itensRecebidos);
        } catch (erro) {
            console.error("Erro ao interpretar JSON:", erro);

            throw new Error("As configurações possuem JSON inválido.");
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

    console.log(
        "Configurações carregadas:",
        listaIdsItens.length,
        "itens."
    );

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
// CARTELA OFICIAL DO SUPABASE
// ==========================================

let jogadorId = null;
let cartelaId = null;

let itensCartela = [];
let itensMarcados = [];

let cartelaCarregada = false;
let marcacaoEmAndamento = false;

// ==========================================
// VALIDAR CARTELA
// ==========================================

function cartelaValida(lista) {
    return (
        Array.isArray(lista) &&
        lista.length === TOTAL_CARTELA &&
        lista.every(id =>
            Number.isInteger(id) &&
            listaIdsItens.includes(id)
        ) &&
        new Set(lista).size === TOTAL_CARTELA
    );
}

// ==========================================
// BUSCAR CARTELA OFICIAL
// ==========================================

async function carregarCartelaServidor() {
    if (ehAnfitriao) return true;

    if (!sessaoAtual || !sessaoAtual.user) {
        throw new Error(
            "Não foi possível identificar sua sessão de jogador."
        );
    }

    const { data: jogador, error: erroJogador } =
        await supabaseClient
            .from("jogadores")
            .select("id, nome")
            .eq("sala_id", salaId)
            .eq("user_id", sessaoAtual.user.id)
            .eq("eh_anfitriao", false)
            .maybeSingle();

    if (erroJogador) {
        console.error("Erro ao buscar jogador:", erroJogador);

        throw new Error(
            "Não foi possível localizar seu cadastro na sala: " +
            erroJogador.message
        );
    }

    if (!jogador) {
        throw new Error(
            "Seu usuário não está registrado como jogador nesta sala. " +
            "Entre novamente pelo código da sala."
        );
    }

    jogadorId = jogador.id;

    const { data: cartelaServidor, error: erroCartela } =
        await supabaseClient
            .from("cartelas")
            .select("id, sala_id, jogador_id, itens, marcados")
            .eq("sala_id", salaId)
            .eq("jogador_id", jogadorId)
            .maybeSingle();

    if (erroCartela) {
        console.error("Erro ao buscar cartela:", erroCartela);

        throw new Error(
            "Não foi possível carregar sua cartela: " +
            erroCartela.message
        );
    }

    if (!cartelaServidor) {
        throw new Error(
            "Sua cartela ainda não foi gerada. " +
            "Aguarde o anfitrião iniciar a partida."
        );
    }

    const itensRecebidos = Array.isArray(cartelaServidor.itens)
        ? cartelaServidor.itens.map(Number)
        : [];

    const marcadosRecebidos = Array.isArray(cartelaServidor.marcados)
        ? cartelaServidor.marcados.map(Number)
        : [];

    if (!cartelaValida(itensRecebidos)) {
        throw new Error(
            "A cartela recebida do servidor é inválida. " +
            "Verifique se os itens da sala correspondem à configuração oficial."
        );
    }

    itensCartela = [...itensRecebidos];

    itensMarcados = [...new Set(
        marcadosRecebidos.filter(id =>
            itensCartela.includes(id)
        )
    )];

    cartelaId = cartelaServidor.id;
    cartelaCarregada = true;

    console.log("Cartela oficial carregada:", {
        cartelaId,
        jogadorId,
        itensCartela,
        itensMarcados
    });

    salvarDados(chaveCartela, itensCartela);
    salvarDados(chaveMarcados, itensMarcados);

    return true;
}

// ==========================================
// RECUPERAR CONFIRMAÇÃO DO JOGADOR
// ==========================================

async function carregarConfirmacaoJogador() {
    if (ehAnfitriao || !jogadorId) return;

    const { data, error } = await supabaseClient
        .from("confirmacoes_bingo")
        .select("jogador_id, confirmado_em")
        .eq("sala_id", salaId)
        .eq("jogador_id", jogadorId)
        .maybeSingle();

    if (error) {
        console.error(
            "Erro ao recuperar confirmação do jogador:",
            error
        );

        throw new Error(
            "Não foi possível verificar sua confirmação de BINGO: " +
            error.message
        );
    }

    bingoConfirmado = Boolean(data);

    if (bingoConfirmado) {
        mensagemBingo.textContent =
            "BINGO confirmado! Sua confirmação está salva.";

        atualizarEstadoBingo();
    }
}

// ==========================================
// ITENS SORTEADOS
// ==========================================

let itensSorteados = carregarDados(chaveSorteados, []);

if (!Array.isArray(itensSorteados)) {
    itensSorteados = [];
}

itensSorteados = itensSorteados.filter(id =>
    listaIdsItens.includes(id)
);

// ==========================================
// HISTÓRICO DE SORTEIOS NO SUPABASE
// ==========================================

let canalSorteios = null;
let carregandoSorteios = false;
let sorteioEmAndamento = false;

async function carregarSorteiosServidor() {
    if (salaId === "sem-sala") {
        throw new Error("Sala não identificada.");
    }

    if (carregandoSorteios) return;

    carregandoSorteios = true;

    try {
        const { data, error } = await supabaseClient
            .from("sorteios")
            .select("numero, item_nome, criado_em")
            .eq("sala_id", salaId)
            .order("criado_em", { ascending: true });

        if (error) {
            throw error;
        }

        const registros = data || [];

        const novosSorteados = registros
            .map(registro => Number(registro.numero))
            .filter(id =>
                Number.isInteger(id) &&
                listaIdsItens.includes(id)
            );

        itensSorteados = [...new Set(novosSorteados)];

        salvarDados(chaveSorteados, itensSorteados);

        atualizarEstadoSorteio();

        if (itensSorteados.length > 0) {
            mostrarItemSorteado(
                itensSorteados[itensSorteados.length - 1]
            );
        } else {
            limparItemSorteado();
        }

        console.log(
            "Histórico de sorteios carregado:",
            itensSorteados
        );

    } finally {
        carregandoSorteios = false;
    }
}

// ==========================================
// REALTIME DOS SORTEIOS
// ==========================================

function conectarSorteios() {
    if (salaId === "sem-sala") return;

    if (canalSorteios) {
        supabaseClient.removeChannel(canalSorteios);
        canalSorteios = null;
    }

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
            async function (payload) {
                console.log(
                    "Alteração recebida nos sorteios:",
                    payload
                );

                try {
                    await carregarSorteiosServidor();
                } catch (erro) {
                    console.error(
                        "Erro ao atualizar sorteios:",
                        erro
                    );
                }
            }
        )
        .subscribe(status => {
            console.log("Conexão dos sorteios:", status);

            if (status === "SUBSCRIBED") {
                carregarSorteiosServidor().catch(erro => {
                    console.error(
                        "Erro ao carregar histórico:",
                        erro
                    );
                });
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

            itensSorteados = itensSorteados.filter(itemId =>
                listaIdsItens.includes(itemId)
            );

            salvarDados(chaveSorteados, itensSorteados);

            atualizarEstadoSorteio();
            renderizarTodosItens();
            renderizarResumoItens();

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
        imagem.src = item.imagem;
        imagem.alt = item.nome;

        imagem.onerror = function () {
            this.style.display = "none";
        };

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
        partidaFinalizada ||
        disponiveis.length === 0 ||
        sorteioEmAndamento;

    if (partidaFinalizada) {
        botaoSortear.textContent = "PARTIDA FINALIZADA";
        return;
    }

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
// MECÂNICA DO BINGO
// ==========================================

const POSICAO_CASA_LIVRE = 12;

const sequenciasVencedoras = [
    // Linhas horizontais
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14],
    [15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24],

    // Colunas verticais
    [0, 5, 10, 15, 20],
    [1, 6, 11, 16, 21],
    [2, 7, 12, 17, 22],
    [3, 8, 13, 18, 23],
    [4, 9, 14, 19, 24],

    // Diagonais
    [0, 6, 12, 18, 24],
    [4, 8, 12, 16, 20]
];

function posicaoEstaMarcada(posicao) {
    if (posicao === POSICAO_CASA_LIVRE) {
        return true;
    }

    const indiceItem = posicao < POSICAO_CASA_LIVRE
        ? posicao
        : posicao - 1;

    const idItem = itensCartela[indiceItem];

    return idItem !== undefined &&
        itensMarcados.includes(idItem);
}

function verificarBingo() {
    return sequenciasVencedoras.some(sequencia =>
        sequencia.every(posicao => posicaoEstaMarcada(posicao))
    );
}

// ==========================================
// ATUALIZAR BOTÃO BINGO
// ==========================================

function atualizarEstadoBingo() {
    if (ehAnfitriao || !botaoBingo) return;

    botaoBingo.hidden = false;

    const bingoCompleto = verificarBingo();

    botaoBingo.disabled =
        !bingoCompleto ||
        bingoConfirmado ||
        bingoConfirmando ||
        partidaFinalizada;

    if (partidaFinalizada) {
        if (!bingoConfirmado) {
            mensagemBingo.textContent =
                "A partida foi finalizada.";
        }

        return;
    }

    if (bingoConfirmado) {
        mensagemBingo.textContent =
            "BINGO confirmado! Sua confirmação está salva.";

        return;
    }

    if (bingoConfirmando) {
        mensagemBingo.textContent =
            "Enviando confirmação...";
        return;
    }

    if (!bingoCompleto) {
        mensagemBingo.textContent = "";
    }
}

// ==========================================
// CONFIRMAR BINGO NO SUPABASE
// ==========================================

async function confirmarBingo() {
    if (
        ehAnfitriao ||
        !cartelaCarregada ||
        !verificarBingo() ||
        bingoConfirmado ||
        bingoConfirmando ||
        partidaFinalizada
    ) {
        return;
    }

    bingoConfirmando = true;

    atualizarEstadoBingo();

    mensagemBingo.textContent =
        "Enviando confirmação ao servidor...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "confirmar_bingo",
            {
                p_sala_id: salaId
            }
        );

        if (error) {
            throw error;
        }

        const resultado = Array.isArray(data)
            ? data[0]
            : data;

        if (
            !resultado ||
            resultado.sucesso !== true
        ) {
            throw new Error(
                resultado?.mensagem ||
                resultado?.erro ||
                "O servidor não confirmou o BINGO."
            );
        }

        bingoConfirmado = true;

        mensagemBingo.textContent =
            "BINGO confirmado! Sua confirmação está salva.";

        console.log(
            "BINGO confirmado no servidor:",
            resultado
        );

        if (resultado.partida_finalizada === true) {
            definirPartidaFinalizada();
        }

    } catch (erro) {
        console.error(
            "Erro ao confirmar BINGO:",
            erro
        );

        mensagemBingo.textContent =
            erro.message ||
            "Não foi possível confirmar o BINGO.";

    } finally {
        bingoConfirmando = false;

        atualizarEstadoBingo();
    }
}

botaoBingo.addEventListener(
    "click",
    confirmarBingo
);

// ==========================================
// CONTADOR DA CARTELA
// ==========================================

function atualizarContador() {
    if (ehAnfitriao) return;

    quantidadeMarcados.textContent =
        itensMarcados.length + 1;

    atualizarEstadoBingo();
}

// ==========================================
// ATUALIZAR MARCAÇÕES A PARTIR DO SERVIDOR
// ==========================================

function atualizarMarcacoesServidor(registro) {
    if (!registro || !Array.isArray(registro.marcados)) {
        throw new Error(
            "O servidor não retornou as marcações atualizadas."
        );
    }

    itensMarcados = [...new Set(
        registro.marcados.map(Number).filter(id =>
            itensCartela.includes(id)
        )
    )];

    salvarDados(chaveMarcados, itensMarcados);

    montarCartela();
}

// ==========================================
// MARCAR ITEM NA CARTELA
// ==========================================

async function marcarItem(id, elemento) {
    if (
        ehAnfitriao ||
        !cartelaCarregada ||
        partidaFinalizada ||
        bingoConfirmado
    ) {
        return;
    }

    if (marcacaoEmAndamento) return;

    if (!itensSorteados.includes(id)) {
        mensagemSorteio.textContent =
            "Você só pode marcar um item depois que ele for sorteado.";

        return;
    }

    if (!itensCartela.includes(id)) {
        mensagemSorteio.textContent =
            "Este item não pertence à sua cartela.";

        return;
    }

    const novoEstado = !itensMarcados.includes(id);

    marcacaoEmAndamento = true;
    elemento.disabled = true;

    mensagemSorteio.textContent = "Salvando marcação...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "marcar_item_cartela",
            {
                p_sala_id: salaId,
                p_numero: id,
                p_marcado: novoEstado
            }
        );

        if (error) {
            throw error;
        }

        const registro = Array.isArray(data)
            ? data[0]
            : data;

        if (!registro || !Array.isArray(registro.marcados)) {
            throw new Error(
                "A resposta do servidor não contém as marcações da cartela."
            );
        }

        atualizarMarcacoesServidor(registro);

        mensagemSorteio.textContent = "";

        console.log(
            "Marcação salva no Supabase:",
            itensMarcados
        );

    } catch (erro) {
        console.error("Erro ao salvar marcação:", erro);

        mensagemSorteio.textContent =
            erro.message || "Não foi possível salvar sua marcação.";

    } finally {
        marcacaoEmAndamento = false;

        if (cartelaCarregada) {
            montarCartela();
        }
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

    if (!cartelaCarregada || !cartelaValida(itensCartela)) {
        cartela.replaceChildren();

        botaoBingo.disabled = true;
        botaoBingo.hidden = false;

        return;
    }

    cartela.innerHTML = "";

    botaoBingo.hidden = false;

    for (let posicao = 0; posicao < 25; posicao++) {

        // CASA LIVRE CENTRAL

        if (posicao === POSICAO_CASA_LIVRE) {
            const casaLivre = document.createElement("div");

            casaLivre.className =
                "item-cartela casa-livre marcado";

            casaLivre.setAttribute(
                "aria-label",
                "Casa livre, marcada automaticamente"
            );

            const legenda = document.createElement("small");

            legenda.className = "nome-item-cartela";
            legenda.textContent = "LIVRE";

            casaLivre.appendChild(legenda);
            cartela.appendChild(casaLivre);

            continue;
        }

        // ITENS NORMAIS

        const indiceItem = posicao < POSICAO_CASA_LIVRE
            ? posicao
            : posicao - 1;

        const id = itensCartela[indiceItem];

        const item = todosItens.find(
            elemento => elemento.id === id
        );

        if (!item) {
            throw new Error(
                `O item ${id} da cartela não foi encontrado nas configurações.`
            );
        }

        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "item-cartela";
        botao.setAttribute("aria-label", item.nome);

        const imagem = document.createElement("img");

        imagem.src = item.imagem;
        imagem.alt = item.nome;

        imagem.onerror = function () {
            this.style.display = "none";

            const aviso = document.createElement("span");
            aviso.textContent = formatarNumero(id);

            botao.appendChild(aviso);
        };

        const legenda = document.createElement("small");

        legenda.className = "nome-item-cartela";
        legenda.textContent = item.nome;

        botao.appendChild(imagem);
        botao.appendChild(legenda);

        if (itensMarcados.includes(id)) {
            botao.classList.add("marcado");
        }

        botao.disabled =
            bingoConfirmado ||
            partidaFinalizada;

        botao.addEventListener("click", function () {
            marcarItem(id, botao);
        });

        cartela.appendChild(botao);
    }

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

async function sortearItem() {
    if (
        !ehAnfitriao ||
        sorteioEmAndamento ||
        partidaFinalizada
    ) {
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

    atualizarEstadoSorteio();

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
            throw new Error("O banco não confirmou o sorteio.");
        }

        console.log("Sorteio registrado no servidor:", data);

        await carregarSorteiosServidor();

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
    if (!ehAnfitriao || partidaFinalizada) return;

    sortearItem();
});

// ==========================================
// ATALHO DE TECLADO PARA O ANFITRIÃO
// ==========================================

document.addEventListener("keydown", function (evento) {
    if (!ehAnfitriao || partidaFinalizada) return;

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
// INICIALIZAÇÃO DO BINGO
// ==========================================

async function iniciarBingo() {
    try {
        if (salaId === "sem-sala") {
            throw new Error(
                "Sala não identificada. Entre novamente pelo menu inicial."
            );
        }

        // 1. Garantir autenticação.

        await garantirAutenticacao();

        // 2. Carregar configuração oficial da sala.

        await carregarConfiguracoesCompartilhadas();

        // 3. Carregar cartela do jogador.

        if (!ehAnfitriao) {
            await carregarCartelaServidor();

            // Recuperar confirmação anterior.

            await carregarConfirmacaoJogador();
        }

        // 4. Consultar estado atual da partida.

        await carregarStatusSala();

        // 5. Carregar histórico verdadeiro do servidor.

        await carregarSorteiosServidor();

        // 6. Montar interface.

        if (!ehAnfitriao) {
            montarCartela();
        } else {
            conectarAvataresJogadores();
            conectarConfirmacoesBingo();
        }

        renderizarResumoItens();
        atualizarEstadoSorteio();

        // 7. Conectar atualizações em tempo real.

        conectarSorteios();
        conectarStatusSala();

        console.log("Bingo inicializado com sucesso.");

    } catch (erro) {
        console.error("Erro ao iniciar bingo:", erro);

        botaoSortear.disabled = true;
        botaoBingo.disabled = true;

        mensagemSorteio.textContent =
            erro.message || "Não foi possível carregar o bingo.";

        if (!ehAnfitriao) {
            cartela.replaceChildren();
        }

        alert(
            "Não foi possível carregar o bingo:\n\n" +
            (erro.message || "Erro desconhecido.")
        );
    }
}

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

    if (canalConfirmacoes) {
        supabaseClient.removeChannel(canalConfirmacoes);
    }

    if (canalSala) {
        supabaseClient.removeChannel(canalSala);
    }

    fecharNotificacao();
});

// ==========================================
// INICIAR
// ==========================================

iniciarBingo();
