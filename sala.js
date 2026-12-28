
// ============================================
// CONFIGURAÇÃO DO SUPABASE
// ============================================

const SUPABASE_URL = "https://shwzhmfvapbbtuwflduu.supabase.co";

const SUPABASE_KEY = "sb_publishable_hBrOFEhJxvtYcELf-w7B0Q_XWHfnEUc";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ============================================
// ELEMENTOS DA PÁGINA
// ============================================

const listaJogadores = document.getElementById("listaJogadores");
const statusSala = document.getElementById("statusSala");

// ============================================
// DADOS DA SALA
// ============================================

const salaId = localStorage.getItem("salaId");
const papelSala = localStorage.getItem("papelSala");

let canalSala = null;
let redirecionando = false;

// ============================================
// VALIDAR PARTICIPANTE
// ============================================

if (!salaId || papelSala !== "jogador") {

    alert("Você não está conectado a uma sala.");

    window.location.href = "index.html";

}

// ============================================
// MOSTRAR PARTICIPANTES
// ============================================

function mostrarJogadores(jogadores) {

    listaJogadores.replaceChildren();

    if (!jogadores || jogadores.length === 0) {

        const mensagem = document.createElement("p");

        mensagem.textContent = "Nenhum participante encontrado.";

        listaJogadores.appendChild(mensagem);

        return;
    }

    jogadores.forEach((jogador) => {

        const elemento = document.createElement("div");
        elemento.className = "jogador";

        const avatar = document.createElement("div");
        avatar.className = "jogador-avatar";

        if (jogador.avatar) {

            const imagem = document.createElement("img");

            imagem.src = jogador.avatar;
            imagem.alt = "Avatar de " + jogador.nome;

            avatar.appendChild(imagem);

        } else {

            avatar.textContent = "?";
        }

        const nome = document.createElement("p");

        nome.textContent = jogador.eh_anfitriao
            ? jogador.nome + " (Anfitrião)"
            : jogador.nome;

        elemento.appendChild(avatar);
        elemento.appendChild(nome);

        listaJogadores.appendChild(elemento);
    });
}

// ============================================
// BUSCAR PARTICIPANTES
// ============================================

async function atualizarJogadores() {

    const { data, error } = await supabaseClient
        .from("jogadores")
        .select("*")
        .eq("sala_id", salaId)
        .order("entrou_em", { ascending: true });

    if (error) {

        console.error("Erro ao carregar participantes:", error);

        statusSala.textContent =
            "Não foi possível carregar os participantes.";

        return;
    }

    mostrarJogadores(data || []);
}

// ============================================
// VERIFICAR ESTADO DA PARTIDA
// ============================================

async function verificarEstadoSala() {

    const { data, error } = await supabaseClient
        .from("salas")
        .select("status")
        .eq("id", salaId)
        .maybeSingle();

    if (error) {

        console.error("Erro ao verificar sala:", error);

        statusSala.textContent =
            "Erro ao verificar a partida.";

        return;
    }

    if (!data) {

        statusSala.textContent =
            "Esta sala não existe mais.";

        return;
    }

    if (data.status === "em_andamento") {

        if (!redirecionando) {

            redirecionando = true;

            statusSala.textContent =
                "A partida começou! Entrando no bingo...";

            window.location.href = "bingo.html";
        }

    } else if (data.status === "finalizada") {

        statusSala.textContent =
            "Esta partida foi finalizada.";

    } else {

        statusSala.textContent =
            "Você está conectado! Aguardando o anfitrião...";
    }
}

// ============================================
// CONEXÃO EM TEMPO REAL
// ============================================

async function conectarSala() {

    await atualizarJogadores();

    await verificarEstadoSala();

    if (redirecionando) return;

    canalSala = supabaseClient
        .channel("participante-" + salaId)

        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "jogadores",
                filter: "sala_id=eq." + salaId
            },
            () => {

                atualizarJogadores();

            }
        )

        .on(
            "postgres_changes",
            {
                event: "UPDATE",
                schema: "public",
                table: "salas",
                filter: "id=eq." + salaId
            },
            () => {

                verificarEstadoSala();

            }
        )

        .subscribe((status) => {

            console.log("Conexão da sala:", status);

            if (status === "SUBSCRIBED") {

                statusSala.textContent =
                    "Conectado! Aguardando o anfitrião...";

                // Conferir novamente após conectar,
                // evitando perder um início ocorrido durante a conexão.

                verificarEstadoSala();
            }

            if (status === "CHANNEL_ERROR") {

                statusSala.textContent =
                    "Problema na conexão em tempo real.";

            }

            if (status === "TIMED_OUT") {

                statusSala.textContent =
                    "Tempo de conexão esgotado.";

            }
        });
}

// ============================================
// INICIAR
// ============================================

if (
    salaId &&
    papelSala === "jogador" &&
    listaJogadores &&
    statusSala
) {

    conectarSala();

}

// ============================================
// ENCERRAR CONEXÃO
// ============================================

window.addEventListener("beforeunload", () => {

    if (canalSala) {
        supabaseClient.removeChannel(canalSala);
    }

});

