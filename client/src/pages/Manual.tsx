import { useLocation } from "wouter";

const Section = ({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
}) => (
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

const Skill = ({
  name,
  description,
}: {
  name: string;
  description: string;
}) => (
  <div className="rounded-xl border border-white/10 bg-black/20 p-3">
    <p className="font-bold text-violet-200">{name}</p>
    <p className="mt-1 text-sm leading-6 text-slate-300">{description}</p>
  </div>
);

export default function Manual() {
  const [, setLocation] = useLocation();

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080d19] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_10%_0%,rgba(111,70,220,.2),transparent_35%),radial-gradient(circle_at_95%_90%,rgba(14,165,233,.12),transparent_30%)]" />
      <div className="relative mx-auto w-full max-w-5xl px-4 py-5 sm:px-7 sm:py-8">
        <header className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[.25em] text-violet-300">
              Batalha de Cartas
            </p>
            <h1 className="mt-2 text-3xl font-black sm:text-5xl">
              Manual do jogador
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Tudo o que você precisa saber para entrar na partida, lançar
              desafios, usar suas cartas e chegar à vitória.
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
              Desafie, responda, acumule recursos e seja o último sobrevivente.
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              A partida começa com pelo menos 2 jogadores. Cada participante
              inicia com 3 corações e recebe 6 cartas de perguntas. Se ficar sem
              corações, é eliminado. Também é possível vencer ficando sem cartas
              na mão.
            </p>
          </div>

          <Section icon="🎯" title="1. Objetivo do jogo">
            <p>
              O objetivo é continuar na partida enquanto os adversários são
              eliminados. Você pode vencer de duas formas: ser o último jogador
              ativo ou ficar sem cartas na mão, condição que encerra a partida
              automaticamente a seu favor.
            </p>
            <p>
              Seus corações representam sua resistência. Seus recursos e cartas
              devem ser usados com estratégia para avançar e dificultar a vida
              dos adversários.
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
                Ao começar, cada jogador recebe 6 cartas de perguntas em sua mão
                privada.
              </li>
            </ol>
            <p className="text-xs text-slate-500">
              O código da sala deve ser compartilhado somente com quem você
              deseja convidar.
            </p>
          </Section>

          <Section icon="🪑" title="3. A mesa e os turnos">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                A mesa mostra os participantes, seus corações, moedas e situação
                na partida.
              </li>
              <li>
                Os turnos seguem uma ordem. No início, a sequência é definida
                pelos jogadores que entraram na sala.
              </li>
              <li>Uma habilidade pode inverter o sentido da rodada.</li>
              <li>
                Quando chega sua vez, você pode escolher uma carta de pergunta e
                um adversário ativo para desafiar.
              </li>
              <li>Ao receber um turno, o jogador ganha 2 moedas.</li>
              <li>
                Os participantes podem consultar e comprar itens na loja mesmo
                quando não é seu turno, respeitando as restrições mostradas no
                jogo.
              </li>
            </ul>
          </Section>

          <Section icon="❓" title="4. Como funcionam os desafios">
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                É a vez do desafiante: ele escolhe uma carta de pergunta da
                própria mão.
              </li>
              <li>Depois, seleciona um adversário ativo para responder.</li>
              <li>
                A pergunta aparece para a pessoa desafiada, com alternativas
                para escolher.
              </li>
              <li>
                O jogador tem{" "}
                <strong className="text-white">30 segundos</strong> para
                selecionar e enviar sua resposta.
              </li>
              <li>
                Se o tempo acabar sem resposta, o desafio é considerado errado e
                o jogador perde 1 coração.
              </li>
            </ol>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3">
                <p className="font-black text-emerald-300">Se acertar</p>
                <p className="mt-1 text-sm">
                  Recebe 2 moedas e uma carta de Ajuda. Se tiver usado a carta
                  Ajuda naquele desafio, recebe 1 moeda em vez disso.
                </p>
              </div>
              <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
                <p className="font-black text-rose-300">
                  Se errar ou estourar o tempo
                </p>
                <p className="mt-1 text-sm">
                  Perde 1 coração. O desafiante recebe moedas: normalmente 2, ou
                  4 se a pessoa desafiada usou Ajuda.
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
                O Escudo de proteção protege contra uma ação de bloqueio; ele
                não deve ser confundido com um coração.
              </li>
              <li>
                É possível comprar corações na loja, respeitando o limite de 3
                corações e o máximo de 2 compras por partida.
              </li>
              <li>
                Em partidas com 3 ou mais participantes, jogadores eliminados
                podem escolher continuar assistindo em modo espectador.
              </li>
            </ul>
          </Section>

          <Section icon="🃏" title="6. Cartas e recursos">
            <div className="grid gap-3 sm:grid-cols-2">
              <Skill
                name="Perguntas"
                description="São usadas pelo jogador da vez para lançar desafios. Cada pergunta usada sai da sua mão."
              />
              <Skill
                name="Ajuda"
                description="Durante um desafio recebido, elimina aleatoriamente 1 ou 2 alternativas incorretas. A carta é consumida ao ser usada."
              />
              <Skill
                name="Saber a resposta"
                description="Mostra a explicação da questão no próprio painel da pergunta. Não revela diretamente a alternativa correta."
              />
              <Skill
                name="Habilidades"
                description="Cartas especiais com efeitos variados. Leia a descrição da carta e escolha o alvo quando o jogo solicitar."
              />
            </div>
            <p>
              A mão é privada: cada participante visualiza suas próprias cartas.
              Não conte com a possibilidade de consultar as cartas dos outros
              jogadores, exceto quando uma habilidade permitir revelar uma
              delas.
            </p>
          </Section>

          <Section icon="⚡" title="7. Habilidades disponíveis">
            <p>
              As habilidades são recebidas aleatoriamente. Seus efeitos são:
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Skill
                name="Inverter a rodada"
                description="Inverte a direção da sequência de turnos."
              />
              <Skill
                name="Bloquear jogador"
                description="O jogador escolhido perde o próximo turno."
              />
              <Skill
                name="Roubar moedas"
                description="Transfere até 2 moedas de outro jogador."
              />
              <Skill
                name="Escudo de proteção"
                description="Protege você contra uma ação de bloqueio."
              />
              <Skill
                name="Troca de mãos"
                description="Troca toda a sua mão com a de um adversário."
              />
              <Skill
                name="Presentear carta"
                description="Escolha uma carta da sua mão e entregue a outro jogador."
              />
              <Skill
                name="Segunda chance"
                description="Se errar o próximo desafio, você pode tentar responder novamente."
              />
              <Skill
                name="Recuperação"
                description="Recupera imediatamente 1 coração, até o limite de 3."
              />
              <Skill
                name="Investigação"
                description="Revela uma carta aleatória da mão de um adversário."
              />
              <Skill
                name="Dobro ou nada"
                description="Dobra as moedas recebidas se você acertar seu próximo desafio."
              />
              <Skill
                name="Reflexo"
                description="Anula a próxima habilidade negativa usada contra você."
              />
            </div>
            <p className="text-xs text-slate-500">
              Algumas habilidades dependem de um alvo ou de uma situação
              específica. Siga as instruções exibidas na tela ao ativar cada
              carta.
            </p>
          </Section>

          <Section icon="🛒" title="8. Loja: preços e itens">
            <p>
              As moedas são usadas para comprar recursos. Você pode abrir a loja
              durante a partida, inclusive fora do seu turno, desde que não
              esteja em uma situação que bloqueie a compra.
            </p>
            <div className="overflow-hidden rounded-xl border border-white/10">
              {[
                [
                  "Ajuda",
                  "5 moedas",
                  "Recebe uma carta que elimina 1 ou 2 alternativas incorretas.",
                ],
                [
                  "Saber a resposta",
                  "3 moedas",
                  "Recebe uma utilização para mostrar a explicação da pergunta.",
                ],
                [
                  "Habilidade aleatória",
                  "5 moedas",
                  "Recebe uma habilidade especial surpresa.",
                ],
                [
                  "Bloquear outro jogador",
                  "8 moedas",
                  "Recebe a habilidade de bloquear o próximo turno de um adversário.",
                ],
                [
                  "Comprar 1 coração",
                  "9 moedas",
                  "Recupera 1 coração, até 3 no total e 2 compras por partida.",
                ],
                [
                  "Escudo de proteção",
                  "5 moedas",
                  "Recebe proteção contra uma ação de bloqueio.",
                ],
              ].map(([item, price, detail]) => (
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
              A compra só é concluída se você tiver moedas suficientes e o item
              estiver disponível para sua situação na partida.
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
                Você também vence automaticamente se ficar sem cartas na mão,
                desde que não exista um desafio pendente.
              </li>
            </ul>
          </Section>

          <Section icon="💡" title="10. Dicas para jogar melhor">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Administre suas moedas: nem sempre vale a pena comprar o
                primeiro item disponível.
              </li>
              <li>
                Use Ajuda quando precisar reduzir as alternativas e aumentar sua
                chance de acertar.
              </li>
              <li>
                Leia com atenção a descrição de cada habilidade antes de
                utilizá-la.
              </li>
              <li>
                Observe os corações e os recursos dos adversários para escolher
                seus desafios.
              </li>
              <li>
                Não deixe o cronômetro chegar ao fim: selecione e envie sua
                resposta dentro dos 30 segundos.
              </li>
            </ul>
          </Section>

          <Section icon="👥" title="11. Desenvolvimento e créditos">
            <p>
              <strong className="text-white">Nome do projeto:</strong> Batalha
              de Cartas.
            </p>
            <p>
              <strong className="text-white">Desenvolvimento:</strong> Pedro
              Josafá e equipe do projeto.
            </p>
            <p>
              <strong className="text-white">Formato:</strong> jogo educativo
              multiplayer para navegador, com salas e partidas em tempo real.
            </p>
            <p>
              <strong className="text-white">Tecnologias:</strong> React,
              TypeScript, Wouter e Firebase.
            </p>
            <p className="text-xs text-slate-500">
              Protótipo em desenvolvimento. Regras e recursos podem receber
              atualizações; em caso de diferença, prevalecem as instruções
              apresentadas na versão atual do jogo.
            </p>
          </Section>
        </div>

        <footer className="mt-8 flex flex-col items-center gap-3 border-t border-white/10 py-6 text-center">
          <p className="text-sm font-bold text-slate-300">BATALHA DE CARTAS</p>
          <p className="text-xs text-slate-500">
            Manual do jogador • Divirta-se e boa partida!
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
