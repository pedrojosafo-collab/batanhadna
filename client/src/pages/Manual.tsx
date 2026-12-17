import { useLocation } from "wouter";

type SectionProps = {
  icon: string;
  title: string;
  children: React.ReactNode;
};

function Section({ icon, title, children }: SectionProps) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[.045] p-4 sm:rounded-3xl sm:p-6">
      <h2 className="flex items-center gap-3 text-lg font-black text-white sm:text-xl">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-xl">
          {icon}
        </span>
        {title}
      </h2>
      <div className="mt-4 space-y-3 text-sm leading-7 text-slate-300 sm:text-base">
        {children}
      </div>
    </section>
  );
}

function Skill({ name, description }: { name: string; description: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
      <p className="font-bold text-violet-200">{name}</p>
      <p className="mt-1 text-sm leading-6 text-slate-300">{description}</p>
    </div>
  );
}

const shopItems = [
  [
    "Saber a resposta",
    "3 moedas",
    "Mostra a explicação da questão no painel do desafio.",
  ],
  [
    "Ajuda",
    "5 moedas",
    "Elimina aleatoriamente uma ou duas alternativas incorretas.",
  ],
  [
    "Bloquear jogador",
    "8 moedas",
    "Escolha um adversário para perder o próximo turno. Um escudo pode proteger contra o bloqueio.",
  ],
  ["Escudo", "Preço exibido na loja", "Protege contra uma ação de bloqueio."],
];

export default function Manual() {
  const [, setLocation] = useLocation();

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080d19] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_10%_0%,rgba(111,70,220,.2),transparent_35%),radial-gradient(circle_at_95%_90%,rgba(14,165,233,.12),transparent_30%)]" />
      <div className="relative mx-auto w-full max-w-5xl px-4 py-5 sm:px-7 sm:py-8">
        <header className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[.25em] text-violet-300">
              Batalha DNA
            </p>
            <h1 className="mt-2 text-3xl font-black sm:text-5xl">
              Manual do jogador
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Aprenda a entrar em uma sala, jogar cartas de pergunta, usar
              habilidades e alcançar a vitória.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="w-full rounded-xl border border-violet-300/30 bg-violet-500/15 px-5 py-3 text-sm font-extrabold text-violet-100 transition hover:bg-violet-500/25 sm:w-auto"
          >
            ← Voltar ao início
          </button>
        </header>

        <div className="mt-6 grid gap-4 sm:mt-8">
          <div className="rounded-2xl border border-violet-300/20 bg-violet-500/10 p-4 sm:rounded-3xl sm:p-6">
            <p className="text-xs font-black uppercase tracking-[.2em] text-violet-200">
              Resumo rápido
            </p>
            <p className="mt-2 text-lg font-black sm:text-2xl">
              Desafie, responda, acumule recursos e busque a vitória.
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              A partida começa com pelo menos 2 jogadores. Cada participante
              inicia com 3 corações e 6 cartas de perguntas. Se ficar sem
              corações, é eliminado. Também é possível vencer ficando sem cartas
              na mão.
            </p>
          </div>

          <Section icon="🎯" title="1. Objetivo do jogo">
            <p>
              Continue na partida enquanto os adversários são eliminados. Você
              pode vencer sendo o último jogador ativo ou ficando sem cartas na
              mão, conforme as condições da partida.
            </p>
            <p>
              Use suas cartas, moedas e habilidades com estratégia para avançar
              e dificultar as jogadas dos adversários.
            </p>
          </Section>

          <Section icon="🚪" title="2. Como começar">
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                Na tela inicial, digite o nome que deseja usar e toque em{" "}
                <strong className="text-white">Continuar</strong>.
              </li>
              <li>
                Na área de lobby, crie uma sala ou entre em uma sala existente
                usando o código fornecido.
              </li>
              <li>
                Convide seus amigos e aguarde os participantes entrarem e
                confirmarem presença.
              </li>
              <li>
                O anfitrião inicia a partida quando houver pelo menos 2
                jogadores.
              </li>
              <li>
                Ao começar, cada jogador recebe 6 cartas de perguntas na própria
                mão.
              </li>
            </ol>
            <p className="text-xs text-slate-500">
              Compartilhe o código da sala somente com as pessoas que deseja
              convidar.
            </p>
          </Section>

          <Section icon="🪑" title="3. A mesa e os turnos">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                A mesa mostra os participantes, seus corações, moedas e situação
                na partida.
              </li>
              <li>Os turnos seguem uma ordem entre os jogadores ativos.</li>
              <li>
                Algumas habilidades podem inverter o sentido da rodada ou afetar
                o turno de outro participante.
              </li>
              <li>
                Quando chega sua vez, escolha uma carta de pergunta da sua mão e
                um adversário ativo para desafiar.
              </li>
              <li>Ao receber um turno, o jogador ganha 2 moedas.</li>
              <li>
                A loja pode ser acessada fora do próprio turno, respeitando as
                condições e recursos disponíveis.
              </li>
            </ul>
          </Section>

          <Section icon="❓" title="4. Como funcionam os desafios">
            <p className="mb-4 text-sm leading-6 text-slate-300">
              As cartas trazem perguntas de{" "}
              <strong className="text-white">Conhecimentos Gerais</strong>, com
              temas como história, geografia, ciências, tecnologia, cultura,
              literatura e atualidades. As dificuldades são divididas em Fácil,
              Médio e Difícil: as perguntas ficam progressivamente mais
              desafiadoras conforme o nível.
            </p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                O desafiante escolhe uma carta de pergunta da própria mão.
              </li>
              <li>Depois, seleciona um adversário ativo para responder.</li>
              <li>
                A pergunta aparece para a pessoa desafiada, com alternativas.
              </li>
              <li>
                O jogador tem{" "}
                <strong className="text-white">30 segundos</strong> para
                selecionar e enviar a resposta.
              </li>
              <li>
                Se o tempo acabar sem resposta, o desafio é considerado errado.
              </li>
            </ol>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3">
                <p className="font-black text-emerald-300">Se acertar</p>
                <p className="mt-1 text-sm">
                  Recebe as recompensas indicadas pela partida, que podem
                  incluir moedas e uma carta de Ajuda.
                </p>
              </div>
              <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
                <p className="font-black text-rose-300">
                  Se errar ou estourar o tempo
                </p>
                <p className="mt-1 text-sm">
                  Perde 1 coração e recebe uma carta extra de pergunta na mão.
                </p>
              </div>
            </div>
            <p>
              Depois que o desafio é resolvido, a partida segue para o próximo
              jogador ativo, conforme o sentido atual da rodada.
            </p>
          </Section>

          <Section icon="❤️" title="5. Corações, escudos e eliminação">
            <ul className="list-disc space-y-2 pl-5">
              <li>Cada jogador começa com 3 corações.</li>
              <li>
                Uma resposta errada ou a falta de resposta dentro dos 30
                segundos tira 1 coração.
              </li>
              <li>Ao chegar a zero corações, o jogador é eliminado.</li>
              <li>
                O Escudo de proteção pode proteger contra uma ação de bloqueio;
                ele não é um coração.
              </li>
              <li>
                Em partidas com 3 ou mais participantes, jogadores eliminados
                podem continuar assistindo em modo espectador, se essa opção
                estiver disponível.
              </li>
            </ul>
          </Section>

          <Section icon="🃏" title="6. Cartas e recursos">
            <div className="grid gap-3 sm:grid-cols-2">
              <Skill
                name="Perguntas"
                description="São usadas pelo jogador da vez para lançar desafios. Cada pergunta utilizada sai da sua mão."
              />
              <Skill
                name="Ajuda"
                description="Durante um desafio recebido, elimina aleatoriamente uma ou duas alternativas incorretas. A carta é consumida ao ser usada."
              />
              <Skill
                name="Saber a resposta"
                description="Exibe a explicação da questão no mesmo painel do desafio, abaixo das alternativas."
              />
              <Skill
                name="Habilidades"
                description="Cartas especiais que alteram a rodada ou afetam recursos e ações dos participantes."
              />
            </div>
          </Section>

          <Section icon="⚡" title="7. Habilidades disponíveis">
            <div className="grid gap-3 sm:grid-cols-2">
              <Skill
                name="Inverter a rodada"
                description="Altera o sentido da sequência de turnos."
              />
              <Skill
                name="Bloquear jogador"
                description="Escolha um adversário para perder o próximo turno. O escudo pode impedir o efeito."
              />
              <Skill
                name="Roubar moedas"
                description="Retira moedas de outro participante e transfere conforme a regra da habilidade."
              />
              <Skill
                name="Escudo de proteção"
                description="Protege contra uma ação de bloqueio."
              />
              <Skill
                name="Troca de mãos"
                description="Troca as cartas da mão com outro jogador, conforme a ação apresentada."
              />
              <Skill
                name="Presentear carta"
                description="Envia uma carta da sua mão para outro participante."
              />
              <Skill
                name="Segunda chance"
                description="Permite uma nova oportunidade diante da situação indicada pela habilidade."
              />
              <Skill
                name="Recuperação"
                description="Recupera um coração, respeitando os limites da partida."
              />
              <Skill
                name="Investigação"
                description="Revela informação sobre um adversário ou seus recursos, conforme o efeito apresentado."
              />
              <Skill
                name="Dobro ou nada"
                description="Aplica o efeito de duplicação indicado pela habilidade."
              />
              <Skill
                name="Reflexo"
                description="Reflete uma habilidade recebida, conforme as condições do jogo."
              />
            </div>
          </Section>

          <Section icon="🛒" title="8. Loja: preços e itens">
            <div className="overflow-hidden rounded-xl border border-white/10">
              {shopItems.map(([item, price, detail]) => (
                <div
                  key={item}
                  className="grid gap-1 border-b border-white/10 p-3 last:border-b-0 sm:grid-cols-[1fr_auto] sm:gap-4"
                >
                  <div>
                    <p className="font-bold text-white">{item}</p>
                    <p className="text-sm leading-6 text-slate-400">{detail}</p>
                  </div>
                  <p className="text-sm font-black text-amber-300 sm:pt-1">
                    {price}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Os preços e a disponibilidade de outros itens devem ser conferidos
              na loja durante a partida.
            </p>
          </Section>

          <Section icon="🏆" title="9. Como vencer">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Continue ativo enquanto os adversários perdem seus corações.
              </li>
              <li>
                Use cartas e moedas com estratégia para se proteger e criar
                oportunidades.
              </li>
              <li>Você vence quando é o último jogador ativo.</li>
              <li>
                Você também pode vencer ao ficar sem cartas na mão, de acordo
                com as condições da partida e sem desafio pendente.
              </li>
            </ul>
          </Section>

          <Section icon="💡" title="10. Dicas para jogar melhor">
            <ul className="list-disc space-y-2 pl-5">
              <li>Administre suas moedas: pense antes de comprar um item.</li>
              <li>
                Use Ajuda quando precisar reduzir as alternativas e aumentar sua
                chance de acertar.
              </li>
              <li>Leia a descrição de cada habilidade antes de utilizá-la.</li>
              <li>
                Observe os corações e os recursos dos adversários para escolher
                seus desafios.
              </li>
              <li>
                Não deixe o cronômetro chegar ao fim: envie sua resposta dentro
                dos 30 segundos.
              </li>
            </ul>
          </Section>

          <Section icon="👥" title="11. Desenvolvimento e créditos">
            <p>
              <strong className="text-white">Nome do projeto:</strong> Batalha
              DNA.
            </p>
            <p>
              <strong className="text-white"> Developer:</strong> Pedro
              Josafá{" "}
            </p>
            <p>
              <strong className="text-white"> Designer :</strong> Mirella Goes
            </p>
            <p>
              <strong className="text-white">Pesquisas:</strong> ......, ....
              ,....{" "}
            </p>
            <p>
              <strong className="text-white">Professora Orientadora:</strong>{" "}
              Jennifer .......{" "}
            </p>

            <p>
              <strong className="text-white">Tecnologias:</strong> React,
              TypeScript, Wouter e Firebase.
            </p>
            <p className="text-xs text-slate-500">
              As regras e os recursos podem receber atualizações. Em caso de
              diferença, prevalecem as instruções apresentadas na versão atual
              do jogo.
            </p>
          </Section>
        </div>

        <footer className="mt-8 flex flex-col items-center gap-3 border-t border-white/10 py-6 text-center">
          <p className="text-sm font-bold text-slate-300">BATALHA DNA</p>
          <p className="text-xs text-slate-500">
            © 2026 Batalha DNA — Desenvolvido por Pedro Neto. Todos os direitos
            reservados.
          </p>
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-extrabold shadow-lg shadow-violet-950/30 transition hover:bg-violet-500"
          >
            Voltar ao início
          </button>
        </footer>
      </div>
    </main>
  );
}
