export type SubtitleSegment = {
  readonly startRatio: number;
  readonly endRatio: number;
  readonly text: string;
};

export type ActId = "act1" | "act2" | "act3" | "act4" | "act5";

export type ActScript = {
  readonly id: ActId;
  readonly actNumber: number;
  readonly title: string;
  readonly audioFile: string;
  readonly fullText: string;
  readonly subtitles: readonly SubtitleSegment[];
};

export const act1FullText =
  "Você não aceita um emprego no meio da serra, a quarenta quilômetros da cidade mais próxima, porque gosta de paisagem. Você aceita porque o pagamento por seis horas de vigia noturna cobre três meses de aluguel. O lugar se chama Subestação Zero Nove. Uma estrutura antiga de concreto e aço cercada por pinheiros altos e neblina espessa. Seu trabalho é simples no papel: monitorar os painéis de tensão da meia-noite às seis da manhã e garantir que os transformadores não superaqueçam. Quando o supervisor da tarde entrega as chaves para você, ele não explica como operar as máquinas. Ele não mostra onde fica o quadro de disjuntores, nem o número da manutenção de emergência. Ele apenas coloca sobre a mesa um cartão magnético cinza e uma folha plastificada com três instruções impressas em letras pretas. Ele diz para você ler em voz alta antes que ele tranque o portão por fora.";

export const act2FullText =
  "Regra número um: se o gerador principal parar durante a madrugada, nunca abra a porta de aço do Setor C, não importa quem bata do outro lado. Regra número dois: se o rádio transmissor chamar pelo seu nome, não responda. O protocolo exige que você responda apenas se chamarem pelo seu código de turno: Operador Sete. Regra número três: exatamente às três e trinta e três da manhã, desligue todos os monitores da sala de controle por quatro minutos inteiros. Não olhe para o corredor durante esse tempo. O supervisor entra na caminhonete e vai embora. O som do motor desaparece na estrada de terra. Agora, só existe você e o zumbido elétrico.";

export const act3FullText =
  "As primeiras duas horas passam devagar. Você toma café frio, anota a voltagem na prancheta e observa os ponteiros analógicos vibrarem dentro da faixa verde. Tudo parece normal. Às duas e quarenta e um da manhã, os ponteiros despencam para zero em menos de um segundo. O zumbido constante dos transformadores morre. As luzes brancas do teto apagam, e a sala mergulha na luz vermelha das lâmpadas de emergência. O silêncio lá fora é absoluto — nem o vento parece soprar. Então, você ouve passos pesados no corredor metálico. Passos lentos que param bem diante da porta de aço do Setor C. Três batidas firmes. Uma pausa. Mais duas batidas. É exatamente o mesmo código de batida que o supervisor usou quando chegou. Uma voz abafada através do metal diz: Abre aqui, esqueci minha prancheta na sala. Você dá dois passos em direção à maçaneta. Seu dedo encosta no aço gelado. Mas você olha para a folha plastificada no seu bolso. O supervisor foi embora há quase três horas. Você recua em silêncio.";

export const act4FullText =
  "As batidas param. Os passos não se afastam — eles simplesmente cessam. O relógio na parede marca três e trinta e dois. A energia ainda não voltou, mas os monitores auxiliares continuam acesos pela bateria de reserva, iluminando a sala com um brilho azulado. Três e trinta e três. Você aperta o botão principal e desliga todas as telas. A sala fica quase totalmente escura. Sentado na cadeira, você mantém os olhos fixos nos números vermelhos do relógio digital, contando os segundos. Um minuto. Dois minutos. No vidro preto e desligado do monitor central à sua frente, você nota um reflexo fraco da luz de emergência do corredor. Há uma silhueta alta parada logo atrás da sua cadeira. Ela não se mexe. Não respira. No mesmo instante, o rádio sobre a mesa chia e uma voz idêntica à sua pergunta: Ei... você ainda está aí? Você trava a mandíbula e não emite nenhum som. O relógio muda para três e trinta e sete. Você liga os monitores. A cadeira atrás de você está vazia.";

export const act5FullText =
  "Às cinco e cinquenta e cinco, a energia principal retorna sozinha, como se nada tivesse acontecido. Às seis em ponto, o portão externo destranca automaticamente. Antes de sair, você abre a gaveta metálica da mesa para guardar a folha plastificada junto com os relatórios do turno. No fundo da gaveta, embaixo de uma pasta velha, você encontra outra folha idêntica. Ela está assinada por um operador com a data de ontem. E no verso, escrita às pressas com caneta vermelha, existe uma quarta linha que não estava no seu manual: Regra número quatro: se você sobreviveu à primeira noite... não volte na segunda.";

// Ratios sincronizados diretamente a partir dos WordBoundary reais do áudio de narração
export const narrationScripts: readonly ActScript[] = [
  {
    id: "act1",
    actNumber: 1,
    title: "O Contrato e o Isolamento",
    audioFile: "audio/ato1_contrato.mp3",
    fullText: act1FullText,
    subtitles: [
      {
        startRatio: 0.0018,
        endRatio: 0.045,
        text: "Você não aceita um emprego no meio da serra,",
      },
      {
        startRatio: 0.046,
        endRatio: 0.1219,
        text: "a quarenta quilômetros da cidade mais próxima, porque gosta de paisagem.",
      },
      {
        startRatio: 0.1333,
        endRatio: 0.1946,
        text: "Você aceita porque o pagamento por seis horas de vigia noturna",
      },
      {
        startRatio: 0.1956,
        endRatio: 0.2284,
        text: "cobre três meses de aluguel.",
      },
      {
        startRatio: 0.2397,
        endRatio: 0.2869,
        text: "O lugar se chama Subestação Zero Nove.",
      },
      {
        startRatio: 0.2982,
        endRatio: 0.3847,
        text: "Uma estrutura antiga de concreto e aço cercada por pinheiros altos e neblina espessa.",
      },
      {
        startRatio: 0.396,
        endRatio: 0.4901,
        text: "Seu trabalho é simples no papel: monitorar os painéis de tensão da meia-noite às seis da manhã",
      },
      {
        startRatio: 0.4911,
        endRatio: 0.5437,
        text: "e garantir que os transformadores não superaqueçam.",
      },
      {
        startRatio: 0.555,
        endRatio: 0.6555,
        text: "Quando o supervisor da tarde entrega as chaves para você, ele não explica como operar as máquinas.",
      },
      {
        startRatio: 0.6668,
        endRatio: 0.7631,
        text: "Ele não mostra onde fica o quadro de disjuntores, nem o número da manutenção de emergência.",
      },
      {
        startRatio: 0.7744,
        endRatio: 0.8296,
        text: "Ele apenas coloca sobre a mesa um cartão magnético cinza",
      },
      {
        startRatio: 0.8306,
        endRatio: 0.9058,
        text: "e uma folha plastificada com três instruções impressas em letras pretas.",
      },
      {
        startRatio: 0.9171,
        endRatio: 0.9883,
        text: "Ele diz para você ler em voz alta antes que ele tranque o portão por fora.",
      },
    ],
  },
  {
    id: "act2",
    actNumber: 2,
    title: "As Três Regras",
    audioFile: "audio/ato2_regras.mp3",
    fullText: act2FullText,
    subtitles: [
      {
        startRatio: 0.0022,
        endRatio: 0.089,
        text: "Regra número um: se o gerador principal parar durante a madrugada,",
      },
      {
        startRatio: 0.0899,
        endRatio: 0.198,
        text: "nunca abra a porta de aço do Setor C, não importa quem bata do outro lado.",
      },
      {
        startRatio: 0.2122,
        endRatio: 0.3265,
        text: "Regra número dois: se o rádio transmissor chamar pelo seu nome, não responda.",
      },
      {
        startRatio: 0.3406,
        endRatio: 0.4724,
        text: "O protocolo exige que você responda apenas se chamarem pelo seu código de turno: Operador Sete.",
      },
      {
        startRatio: 0.4864,
        endRatio: 0.5705,
        text: "Regra número três: exatamente às três e trinta e três da manhã,",
      },
      {
        startRatio: 0.5713,
        endRatio: 0.6688,
        text: "desligue todos os monitores da sala de controle por quatro minutos inteiros.",
      },
      {
        startRatio: 0.6829,
        endRatio: 0.7405,
        text: "Não olhe para o corredor durante esse tempo.",
      },
      {
        startRatio: 0.7545,
        endRatio: 0.822,
        text: "O supervisor entra na caminhonete e vai embora.",
      },
      {
        startRatio: 0.836,
        endRatio: 0.9032,
        text: "O som do motor desaparece na estrada de terra.",
      },
      {
        startRatio: 0.9172,
        endRatio: 0.9855,
        text: "Agora, só existe você e o zumbido elétrico.",
      },
    ],
  },
  {
    id: "act3",
    actNumber: 3,
    title: "O Apagão no Setor C",
    audioFile: "audio/ato3_apagao.mp3",
    fullText: act3FullText,
    subtitles: [
      {
        startRatio: 0.0013,
        endRatio: 0.0345,
        text: "As primeiras duas horas passam devagar.",
      },
      {
        startRatio: 0.043,
        endRatio: 0.082,
        text: "Você toma café frio, anota a voltagem na prancheta",
      },
      {
        startRatio: 0.083,
        endRatio: 0.1619,
        text: "e observa os ponteiros analógicos vibrarem dentro da faixa verde. Tudo parece normal.",
      },
      {
        startRatio: 0.1703,
        endRatio: 0.2361,
        text: "Às duas e quarenta e um da manhã, os ponteiros despencam para zero em menos de um segundo.",
      },
      {
        startRatio: 0.2445,
        endRatio: 0.2843,
        text: "O zumbido constante dos transformadores morre.",
      },
      {
        startRatio: 0.2928,
        endRatio: 0.3713,
        text: "As luzes brancas do teto apagam, e a sala mergulha na luz vermelha das lâmpadas de emergência.",
      },
      {
        startRatio: 0.3798,
        endRatio: 0.431,
        text: "O silêncio lá fora é absoluto — nem o vento parece soprar.",
      },
      {
        startRatio: 0.4395,
        endRatio: 0.4887,
        text: "Então, você ouve passos pesados no corredor metálico.",
      },
      {
        startRatio: 0.4971,
        endRatio: 0.5489,
        text: "Passos lentos que param bem diante da porta de aço do Setor C.",
      },
      {
        startRatio: 0.5574,
        endRatio: 0.6316,
        text: "Três batidas firmes. Uma pausa. Mais duas batidas.",
      },
      {
        startRatio: 0.64,
        endRatio: 0.698,
        text: "É exatamente o mesmo código de batida que o supervisor usou quando chegou.",
      },
      {
        startRatio: 0.7064,
        endRatio: 0.7773,
        text: "Uma voz abafada através do metal diz: “Abre aqui, esqueci minha prancheta na sala.”",
      },
      {
        startRatio: 0.7857,
        endRatio: 0.8621,
        text: "Você dá dois passos em direção à maçaneta. Seu dedo encosta no aço gelado.",
      },
      {
        startRatio: 0.8705,
        endRatio: 0.9147,
        text: "Mas você olha para a folha plastificada no seu bolso.",
      },
      {
        startRatio: 0.9231,
        endRatio: 0.9909,
        text: "O supervisor foi embora há quase três horas. Você recua em silêncio.",
      },
    ],
  },
  {
    id: "act4",
    actNumber: 4,
    title: "Os Quatro Minutos no Escuro",
    audioFile: "audio/ato4_monitores.mp3",
    fullText: act4FullText,
    subtitles: [
      {
        startRatio: 0.0013,
        endRatio: 0.0746,
        text: "As batidas param. Os passos não se afastam — eles simplesmente cessam.",
      },
      {
        startRatio: 0.083,
        endRatio: 0.124,
        text: "O relógio na parede marca três e trinta e dois.",
      },
      {
        startRatio: 0.1324,
        endRatio: 0.2127,
        text: "A energia ainda não voltou, mas os monitores auxiliares continuam acesos pela bateria de reserva,",
      },
      {
        startRatio: 0.2139,
        endRatio: 0.2454,
        text: "iluminando a sala com um brilho azulado.",
      },
      {
        startRatio: 0.2539,
        endRatio: 0.3315,
        text: "Três e trinta e três. Você aperta o botão principal e desliga todas as telas.",
      },
      {
        startRatio: 0.3399,
        endRatio: 0.3725,
        text: "A sala fica quase totalmente escura.",
      },
      {
        startRatio: 0.3809,
        endRatio: 0.4776,
        text: "Sentado na cadeira, você mantém os olhos fixos nos números vermelhos do relógio digital, contando os segundos.",
      },
      {
        startRatio: 0.486,
        endRatio: 0.5231,
        text: "Um minuto. Dois minutos.",
      },
      {
        startRatio: 0.5316,
        endRatio: 0.6272,
        text: "No vidro preto e desligado do monitor central à sua frente, você nota um reflexo fraco da luz de emergência do corredor.",
      },
      {
        startRatio: 0.6356,
        endRatio: 0.7304,
        text: "Há uma silhueta alta parada logo atrás da sua cadeira. Ela não se mexe. Não respira.",
      },
      {
        startRatio: 0.7389,
        endRatio: 0.8031,
        text: "No mesmo instante, o rádio sobre a mesa chia e uma voz idêntica à sua pergunta:",
      },
      {
        startRatio: 0.8042,
        endRatio: 0.8296,
        text: "“Ei... você ainda está aí?”",
      },
      {
        startRatio: 0.8381,
        endRatio: 0.877,
        text: "Você trava a mandíbula e não emite nenhum som.",
      },
      {
        startRatio: 0.8855,
        endRatio: 0.9521,
        text: "O relógio muda para três e trinta e sete. Você liga os monitores.",
      },
      {
        startRatio: 0.9605,
        endRatio: 0.9909,
        text: "A cadeira atrás de você está vazia.",
      },
    ],
  },
  {
    id: "act5",
    actNumber: 5,
    title: "A Quarta Regra",
    audioFile: "audio/ato5_gancho.mp3",
    fullText: act5FullText,
    subtitles: [
      {
        startRatio: 0.0024,
        endRatio: 0.1549,
        text: "Às cinco e cinquenta e cinco, a energia principal retorna sozinha, como se nada tivesse acontecido.",
      },
      {
        startRatio: 0.1704,
        endRatio: 0.2684,
        text: "Às seis em ponto, o portão externo destranca automaticamente.",
      },
      {
        startRatio: 0.2839,
        endRatio: 0.4567,
        text: "Antes de sair, você abre a gaveta metálica da mesa para guardar a folha plastificada junto com os relatórios do turno.",
      },
      {
        startRatio: 0.4722,
        endRatio: 0.6027,
        text: "No fundo da gaveta, embaixo de uma pasta velha, você encontra outra folha idêntica.",
      },
      {
        startRatio: 0.6181,
        endRatio: 0.6954,
        text: "Ela está assinada por um operador com a data de ontem.",
      },
      {
        startRatio: 0.7109,
        endRatio: 0.8593,
        text: "E no verso, escrita às pressas com caneta vermelha, existe uma quarta linha que não estava no seu manual:",
      },
      {
        startRatio: 0.8602,
        endRatio: 0.9839,
        text: "“Regra número quatro: se você sobreviveu à primeira noite... não volte na segunda.”",
      },
    ],
  },
];

export const getActiveSubtitle = (
  segments: readonly SubtitleSegment[],
  progress: number,
): string => {
  const clamped = Math.max(0, Math.min(1, progress));
  const match = segments.find(
    (segment) => clamped >= segment.startRatio && clamped <= segment.endRatio,
  );
  return match ? match.text : "";
};
