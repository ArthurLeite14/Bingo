
// ==========================================
// CONFIGURAÇÃO DO SUPABASE
// ==========================================

const SUPABASE_URL = "https://shwzhmfvapbbtuwflduu.supabase.co";

const SUPABASE_KEY = "sb_publishable_hBrOFEhJxvtYcELf-w7B0Q_XWHfnEUc";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const MINIMO_JOGADORES = 1;

// ==========================================
// AUTENTICAÇÃO ANÔNIMA
// ==========================================

async function garantirAutenticacao() {

    const { data: sessaoAtual, error: erroSessao } =
        await supabaseClient.auth.getSession();

    if (erroSessao) throw erroSessao;

    if (sessaoAtual.session) {
        return sessaoAtual.session;
    }

    const { data, error } =
        await supabaseClient.auth.signInAnonymously();

    if (error) throw error;

    if (!data.session) {
        throw new Error("Não foi possível iniciar sua sessão.");
    }

    return data.session;
}

const autenticacaoPronta = garantirAutenticacao()
    .catch(erro => {
        console.error("Erro na autenticação:", erro);
        return null;
    });

async function exigirAutenticacao() {

    const sessao = await autenticacaoPronta;

    if (!sessao) {
        throw new Error(
            "Não foi possível conectar sua sessão ao Supabase. Atualize a página."
        );
    }

    return sessao;
}

// ==========================================
// ELEMENTOS DO HTML
// ==========================================

const campoNome = document.getElementById("nomeUsuario");
const campoArquivo = document.getElementById("arquivoAvatar");
const botaoAvatar = document.getElementById("avatar");
const imagemAvatar = document.getElementById("imagemAvatar");
const simboloAvatar = document.getElementById("simboloAvatar");

// ==========================================
// PERFIL DO JOGADOR
// ==========================================

function obterPerfil() {

    return {
        nome: localStorage.getItem("nomeUsuario"),
        avatar: localStorage.getItem("imagemAvatar")
    };
}

function salvarPerfil(nome, avatar) {

    localStorage.setItem("nomeUsuario", nome);
    localStorage.setItem("imagemAvatar", avatar);
}

function verificarPerfil() {

    const perfil = obterPerfil();

    if (!perfil.nome || !perfil.avatar) {
        alert("Digite seu nome e adicione uma imagem de avatar.");
        return false;
    }

    return true;
}

// ==========================================
// MOSTRAR AVATAR SALVO
// ==========================================

function mostrarAvatar(imagem) {

    if (!imagemAvatar || !simboloAvatar) return;

    imagemAvatar.src = imagem;
    imagemAvatar.style.display = "block";
    simboloAvatar.style.display = "none";
}

if (campoNome) {

    campoNome.value =
        localStorage.getItem("nomeUsuario") || "";
}

if (campoArquivo && botaoAvatar) {

    const avatarSalvo =
        localStorage.getItem("imagemAvatar");

    if (avatarSalvo) {
        mostrarAvatar(avatarSalvo);
    }

    botaoAvatar.addEventListener("click", function () {
        campoArquivo.click();
    });

    campoArquivo.addEventListener("change", function () {

        const arquivo = this.files[0];

        if (!arquivo) return;

        if (!arquivo.type.startsWith("image/")) {
            alert("Selecione um arquivo de imagem válido.");
            this.value = "";
            return;
        }

        if (arquivo.size > 5 * 1024 * 1024) {
            alert("A imagem deve ter no máximo 5 MB.");
            this.value = "";
            return;
        }

        const leitor = new FileReader();

        leitor.onload = function (evento) {

            const imagem = new Image();

            imagem.onload = function () {

                const canvas = document.createElement("canvas");

                const tamanhoMaximo = 400;

                let largura = imagem.width;
                let altura = imagem.height;

                if (largura > altura && largura > tamanhoMaximo) {

                    altura = altura * tamanhoMaximo / largura;
                    largura = tamanhoMaximo;

                } else if (altura > tamanhoMaximo) {

                    largura = largura * tamanhoMaximo / altura;
                    altura = tamanhoMaximo;
                }

                canvas.width = largura;
                canvas.height = altura;

                const contexto = canvas.getContext("2d");

                contexto.drawImage(
                    imagem,
                    0,
                    0,
                    largura,
                    altura
                );

                const imagemConvertida = canvas.toDataURL(
                    "image/jpeg",
                    0.75
                );

                localStorage.setItem(
                    "imagemAvatar",
                    imagemConvertida
                );

                mostrarAvatar(imagemConvertida);
            };

            imagem.onerror = function () {
                alert("Não foi possível carregar essa imagem.");
            };

            imagem.src = evento.target.result;
        };

        leitor.onerror = function () {
            alert("Erro ao ler o arquivo.");
        };

        leitor.readAsDataURL(arquivo);
    });
}

// ==========================================
// CRIAR PARTIDA
// ==========================================

const botaoCriar = document.getElementById("criarPartida");

if (botaoCriar) {

    botaoCriar.addEventListener("click", async function () {

        const nome = campoNome.value.trim();
        const avatar = localStorage.getItem("imagemAvatar");

        if (nome) {
            localStorage.setItem("nomeUsuario", nome);
        }

        if (!nome) {
            alert("Digite seu nome antes de criar a partida.");
            campoNome.focus();
            return;
        }

        if (!avatar) {
            alert("Adicione uma imagem de avatar antes de criar a partida.");
            return;
        }

        salvarPerfil(nome, avatar);

        botaoCriar.disabled = true;
        botaoCriar.textContent = "CRIANDO...";

        try {

            await exigirAutenticacao();

            const { data: sala, error } = await supabaseClient
                .rpc("criar_sala", {
                    p_nome: nome,
                    p_avatar: avatar
                });

            if (error) throw error;

            if (!sala || !sala.id || !sala.codigo) {
                throw new Error(
                    "O Supabase não retornou os dados da sala."
                );
            }

            localStorage.setItem("codigoSala", sala.codigo);
            localStorage.setItem("salaId", sala.id);
            localStorage.setItem("papelSala", "anfitriao");

            window.location.href = "criar.html";

        } catch (erro) {

            console.error("Erro ao criar sala:", erro);

            alert(
                erro.message ||
                "Não foi possível criar a sala. Tente novamente."
            );

            botaoCriar.disabled = false;
            botaoCriar.textContent = "CRIAR PARTIDA";
        }
    });
}

// ==========================================
// ENTRAR EM UMA PARTIDA
// ==========================================

const botaoEntrar = document.getElementById("entrarPartida");

if (botaoEntrar) {

    botaoEntrar.addEventListener("click", function () {

        const nome = campoNome.value.trim();
        const avatar = localStorage.getItem("imagemAvatar");

        if (!nome) {
            alert("Digite seu nome antes de entrar.");
            campoNome.focus();
            return;
        }

        if (!avatar) {
            alert("Adicione uma imagem de avatar antes de entrar.");
            return;
        }

        salvarPerfil(nome, avatar);

        window.location.href = "entrar.html";
    });
}

// ==========================================
// CONFIRMAR ENTRADA NA SALA
// ==========================================

const botaoConfirmarEntrada =
    document.getElementById("confirmarEntrada");

if (botaoConfirmarEntrada) {

    botaoConfirmarEntrada.addEventListener("click", async function () {

        const campoCodigo =
            document.getElementById("codigoEntrada");

        const codigo =
            campoCodigo.value.trim().toUpperCase();

        if (codigo.length !== 6) {
            alert("Digite um código válido de 6 caracteres.");
            campoCodigo.focus();
            return;
        }

        if (!verificarPerfil()) return;

        const perfil = obterPerfil();

        botaoConfirmarEntrada.disabled = true;
        botaoConfirmarEntrada.textContent = "ENTRANDO...";

        try {

            await exigirAutenticacao();

            const { data: jogador, error } = await supabaseClient
                .rpc("entrar_sala", {
                    p_codigo: codigo,
                    p_nome: perfil.nome,
                    p_avatar: perfil.avatar
                });

            if (error) throw error;

            if (!jogador || !jogador.sala_id) {
                throw new Error(
                    "Não foi possível confirmar sua entrada na sala."
                );
            }

            localStorage.setItem("salaId", jogador.sala_id);
            localStorage.setItem("codigoSala", codigo);
            localStorage.setItem("papelSala", "jogador");

            window.location.href = "sala.html";

        } catch (erro) {

            console.error("Erro ao entrar:", erro);

            alert(
                erro.message ||
                "Não foi possível entrar na sala."
            );

        } finally {

            botaoConfirmarEntrada.disabled = false;
            botaoConfirmarEntrada.textContent = "ENTRAR";
        }
    });
}

// ==========================================
// VOLTAR PARA INÍCIO
// ==========================================

const botaoVoltar = document.getElementById("voltarInicio");

if (botaoVoltar) {

    botaoVoltar.addEventListener("click", function () {
        window.location.href = "index.html";
    });
}

// ==========================================
// MOSTRAR CÓDIGO DA SALA
// ==========================================

const elementoCodigo = document.getElementById("codigoSala");

if (elementoCodigo) {

    elementoCodigo.textContent =
        localStorage.getItem("codigoSala") || "------";
}

// ==========================================
// ATUALIZAR LISTA DE JOGADORES
// ==========================================

async function atualizarListaJogadores() {

    const salaId = localStorage.getItem("salaId");
    const lista = document.getElementById("listaJogadores");

    if (!salaId || !lista) return;

    try {

        await exigirAutenticacao();

        const { data: jogadores, error } = await supabaseClient
            .from("jogadores")
            .select("*")
            .eq("sala_id", salaId)
            .eq("eh_anfitriao", false)
            .order("entrou_em", { ascending: true });

        if (error) throw error;

        lista.innerHTML = "";

        jogadores.forEach(function (jogador) {

            const item = document.createElement("div");
            item.className = "jogador";

            const avatar = document.createElement("div");
            avatar.className = "jogador-avatar";

            const imagem = document.createElement("img");
            imagem.src = jogador.avatar;
            imagem.alt = "Avatar de " + jogador.nome;

            const nome = document.createElement("p");
            nome.textContent = jogador.nome;

            avatar.appendChild(imagem);
            item.appendChild(avatar);
            item.appendChild(nome);

            lista.appendChild(item);
        });

        const botaoIniciar =
            document.getElementById("iniciarPartida");

        if (botaoIniciar) {

            botaoIniciar.disabled =
                jogadores.length < MINIMO_JOGADORES;
        }

    } catch (erro) {

        console.error(
            "Erro ao atualizar jogadores:",
            erro
        );
    }
}

// ==========================================
// SINCRONIZAÇÃO DA LISTA DE JOGADORES
// ==========================================

const salaIdAtual = localStorage.getItem("salaId");

if (
    document.getElementById("listaJogadores") &&
    salaIdAtual
) {

    autenticacaoPronta.then(sessao => {

        if (!sessao) return;

        atualizarListaJogadores();

        supabaseClient
            .channel("jogadores-" + salaIdAtual)
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "jogadores",
                    filter: "sala_id=eq." + salaIdAtual
                },
                function () {
                    atualizarListaJogadores();
                }
            )
            .subscribe();
    });
}

// ==========================================
// INICIAR PARTIDA
// ==========================================

const botaoIniciar =
    document.getElementById("iniciarPartida");

if (botaoIniciar) {

    botaoIniciar.addEventListener("click", async function () {

        const salaId = localStorage.getItem("salaId");

        botaoIniciar.disabled = true;
        botaoIniciar.textContent = "INICIANDO...";

        try {

            if (!salaId) {
                throw new Error(
                    "Identificação da sala não encontrada."
                );
            }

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

            botaoIniciar.disabled = false;
            botaoIniciar.textContent = "INICIAR PARTIDA";
        }
    });
}
