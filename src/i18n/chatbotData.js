const GAMES_EN = [
  { id: 'vibe_sync', icon: '🔮', name: 'Vibe Sync', tag: 'Blind Reveal · 5 Categories', desc: 'Surprise Mix, Chill Vibes, Would You Rather, Deep 3AM, or Flirt & Spicy.' },
  { id: 'memory_flip', icon: '🃏', name: 'Flip the Card', tag: '4×4 Matrix · 3 or 5 Rounds', desc: 'Take turns flipping cards and matching pairs faster than your partner.' },
  { id: 'draw_guess', icon: '🎨', name: 'Draw & Guess', tag: '3, 5, or 10 Rounds', desc: 'Draw secret words live on a shared canvas while your partner guesses.' },
  { id: 'tic_tac_toe', icon: '❌⭕', name: 'Tic-Tac-Toe', tag: 'Quick Match', desc: 'Classic fast-paced 3×3 round right inside your chat.' },
  { id: 'rps', icon: '🪨📄✂️', name: 'Stone Paper Scissors', tag: 'Best of 3 Showdown', desc: 'Pick your move secretly—both choices reveal together each round.' }
];

const GENERAL_EN = [
  {
    id: 'free-no-signup',
    category: 'privacy',
    q: 'Do I need to pay or sign up to chat?',
    a: 'No! ChatNPlay is 100% free with zero paid tiers, and no sign-up, email, or phone number is needed—just pick a nickname and start chatting.',
    keywords: ['free', 'price', 'cost', 'pay', 'paying', 'money', 'signup', 'sign up', 'register', 'account', 'login', 'email', 'phone'],
    followUps: ['data-stored', 'online-now']
  },
  {
    id: 'data-stored',
    category: 'privacy',
    q: 'Are my messages or personal data stored?',
    a: 'Your conversations are ephemeral: messages travel through active server memory for live delivery only and are cleared once a chat ends—zero chat logs are saved. Only your local preferences (like nickname and Vibe Pass token) stay in your browser.',
    keywords: ['data', 'stored', 'store', 'log', 'logs', 'history', 'save', 'saved', 'database', 'privacy', 'anonymous', 'anon', 'track'],
    link: { label: 'Read Privacy Policy', route: '/privacy' },
    followUps: ['free-no-signup', 'vibe-pass']
  },
  {
    id: 'online-now',
    category: 'chat',
    q: 'How many people are online right now?',
    a: null,
    keywords: ['online', 'active', 'users', 'people', 'live', 'many', 'lounges', 'status', 'who'],
    followUps: ['free-no-signup', 'explore-games']
  },
  {
    id: 'intro-limit',
    category: 'chat',
    q: 'Why is there a 2-message intro limit?',
    a: 'When messaging someone new directly, you can send up to 2 intro messages first. As soon as your partner replies, full unlimited chat and voice calling unlock automatically. This keeps cold-spam flooding out.',
    keywords: ['2', 'two', 'limit', 'intro', 'message', 'unlock', 'reply', 'spam', 'wait'],
    followUps: ['voice-calls', 'vibe-pass']
  },
  {
    id: 'voice-calls',
    category: 'chat',
    q: 'Can I make voice calls, and when do they unlock?',
    a: 'Yes—you can make audio-only calls (there is no webcam/video mode). In direct chats, the Call button unlocks once your partner replies to your intro message, and a live WebRTC audio call only starts if they accept.',
    keywords: ['voice', 'call', 'calls', 'audio', 'mic', 'when', 'unlock', 'video', 'camera', 'webcam', 'webrtc'],
    followUps: ['intro-limit', 'data-stored']
  },
  {
    id: 'explore-games',
    category: 'all_only',
    q: '🎮 Show me all ChatNPlay Games & how to play',
    type: 'show_games',
    keywords: ['game', 'games', 'play', 'list'],
    followUps: []
  },
  {
    id: 'vibe-pass',
    category: 'chat',
    q: 'What is Vibe Pass & Saved Vibes?',
    a: 'If both people mutually tap "Save Vibe" during a chat, your connection is saved with an anonymous Vibe Pass token stored locally in your browser. That lets you spot each other online again later without ever sharing phone numbers or socials.',
    keywords: ['vibe', 'pass', 'saved', 'bond', 'bonds', 'sparks', 'streak', 'friend', 'reconnect'],
    followUps: ['data-stored', 'explore-games']
  },
  {
    id: 'moderation-blocked',
    category: 'safety',
    q: 'Why was my message blocked by moderation?',
    a: 'ChatNPlay automatically filters abusive profanity, off-platform social media handle spam, and disguised phone numbers before delivery to keep conversations respectful and scam-free.',
    keywords: ['moderate', 'moderation', 'blocked', 'filter', 'censor', 'profanity', 'handle', 'instagram', 'snapchat', 'telegram'],
    link: { label: 'Community Guidelines', route: '/guidelines' },
    followUps: ['block-report', 'data-stored']
  },
  {
    id: 'block-report',
    category: 'safety',
    q: 'What if someone uses abusive words or I need to report?',
    a: 'ChatNPlay automatically blocks abusive profanity, social-handle spam, and phone numbers before delivery. You can also tap Block or Report anytime inside a chat—multiple community reports automatically mute repeat offenders.',
    keywords: ['abusive', 'abuse', 'bad', 'words', 'swear', 'curse', 'slur', 'block', 'report', 'harass', 'mute', 'ban', 'safe', 'safety', 'stranger', '18+'],
    link: { label: 'Safety Guidelines', route: '/safety' },
    followUps: ['moderation-blocked', 'data-stored']
  }
];

const GAME_Q_EN = [
  {
    id: 'game-start',
    category: 'games',
    q: 'How do I start a game with my partner?',
    a: 'Open any active 1-on-1 chat (or pick a 1-tap starter game in a fresh chat) and click the Games button in the message bar. Choose any of the 5 games—your partner gets a live invite card right in the chat.',
    keywords: ['start game', 'launch game', 'how to play', 'invite', 'games button'],
    followUps: ['game-split-chat', 'game-draw-guess']
  },
  {
    id: 'game-split-chat',
    category: 'games',
    q: 'Can we keep chatting while playing a game?',
    a: 'Yes! ChatNPlay opens games in a 70/30 Split Studio—the game board stays on one side while your live text chat stays open right next to it so you never miss a message.',
    keywords: ['split', 'chat while playing', 'side by side', 'studio', 'messages during game'],
    followUps: ['game-draw-guess', 'game-vibe-sync']
  },
  {
    id: 'game-draw-guess',
    category: 'games',
    q: 'How does Draw & Guess work?',
    a: 'Pick 3, 5, or 10 rounds. You and your partner take turns picking a secret word and sketching it on the shared neon canvas while the other person types guesses in real time to earn points.',
    keywords: ['draw', 'guess', 'canvas', 'sketch', 'drawing', 'rounds'],
    followUps: ['game-flip-card', 'game-split-chat']
  },
  {
    id: 'game-flip-card',
    category: 'games',
    q: 'How does Flip the Card (4×4) work?',
    a: 'It is a 4×4 memory card grid played across 3 or 5 rounds. Players take turns flipping two cards—find a matching pair to score a point and keep your streak going!',
    keywords: ['flip', 'card', 'memory', '4x4', 'matrix', 'pairs'],
    followUps: ['game-vibe-sync', 'game-ttt-rps']
  },
  {
    id: 'game-vibe-sync',
    category: 'games',
    q: 'What is Vibe Sync & its 5 categories?',
    a: 'Vibe Sync is a blind-reveal compatibility game. Both players answer the same prompt secretly before answers unlock together. Categories include Surprise Mix, Chill Vibes, Would You Rather, Deep 3AM, and Flirt & Spicy.',
    keywords: ['vibe sync', 'blind', 'reveal', 'would you rather', 'deep 3am', 'spicy', 'chill'],
    followUps: ['game-ttt-rps', 'game-start']
  },
  {
    id: 'game-ttt-rps',
    category: 'games',
    q: 'How do Tic-Tac-Toe & Stone Paper Scissors work?',
    a: 'Tic-Tac-Toe gives you an instant 3×3 match right in chat. Stone Paper Scissors (RPS) runs as a Best-of-3 showdown where both players lock in Rock, Paper, or Scissors secretly before each round reveals.',
    keywords: ['tic', 'tac', 'toe', 'rps', 'stone', 'paper', 'scissors', 'rock', 'best of 3'],
    followUps: ['game-start', 'game-split-chat']
  }
];

export const CHATBOT_STRINGS = {
  en: {
    dir: 'ltr',
    botName: 'Angel',
    botTagline: 'Welcome to the sea of strangers.',
    onlineBadge: 'Online',
    tapMinimize: 'Tap to minimize',
    restartChat: 'Restart chat',
    closeBot: 'Close Angel',
    greetingText: "Hey user! 👋 I'm Angel — Welcome to the sea of strangers. Pick any question below to get an instant answer:",
    questionnaireTitle: 'Quick Questionnaire',
    tapQuestion: 'Tap a question',
    allGamesHeader: 'All 5 Live Games on ChatNPlay',
    askGameHeader: 'Now ask a question about these games:',
    askGameFollowHeader: 'Ask a game question:',
    allQuestionsBtn: '📋 All Questions',
    gamesShowcaseIntro: (count) =>
      `Here are all ${count} live games you can play side-by-side while chatting! Pick any game question below to learn how it works:`,
    fallbackText:
      'I only answer pre-loaded ChatNPlay questions. Try picking one of these popular questions or check our full FAQ:',
    openFullFaq: 'Open Full FAQ',
    inputPlaceholder: 'Ask Angel (e.g. games, free, voice)...',
    sendAria: 'Send question',
    formatOnlineReply: (count, lounges, activeRooms) =>
      count > 0
        ? `Right now there ${count === 1 ? 'is' : 'are'} ${count} user${count === 1 ? '' : 's'} online across ${lounges} Topic Lounges${activeRooms > 0 ? ` (${activeRooms} active 1-on-1 room${activeRooms === 1 ? '' : 's'})` : ''}.`
        : `${lounges} Topic Lounges are currently open and ready for you! Click "Start Chatting" anytime to jump in.`,
    onlineFallbackReply: 'Live rooms and 5 Topic Lounges are ready—click "Start Chatting" on the home page to jump straight in!',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'privacy', label: 'Privacy' },
      { id: 'chat', label: 'Chat & Calls' },
      { id: 'games', label: '🎮 Games' },
      { id: 'safety', label: 'Safety' }
    ],
    games: GAMES_EN,
    generalQuestions: GENERAL_EN,
    gameQuestions: GAME_Q_EN
  },

  de: {
    dir: 'ltr',
    botName: 'Angel',
    botTagline: 'Willkommen im Meer der Fremden.',
    onlineBadge: 'Online',
    tapMinimize: 'Zum Minimieren tippen',
    restartChat: 'Chat neu starten',
    closeBot: 'Angel schließen',
    greetingText: 'Hey user! 👋 Ich bin Angel — Willkommen im Meer der Fremden. Wähle unten eine Frage für eine sofortige Antwort:',
    questionnaireTitle: 'Schnell-Hilfe',
    tapQuestion: 'Frage antippen',
    allGamesHeader: 'Alle 5 Live-Spiele auf ChatNPlay',
    askGameHeader: 'Stelle jetzt eine Frage zu diesen Spielen:',
    askGameFollowHeader: 'Frage zu den Spielen stellen:',
    allQuestionsBtn: '📋 Alle Fragen',
    gamesShowcaseIntro: (count) =>
      `Hier sind alle ${count} Live-Spiele, die du direkt neben deinem Chat spielen kannst! Wähle unten eine Spielfrage:`,
    fallbackText:
      'Ich beantworte nur vorbereitete ChatNPlay-Fragen. Wähle eine dieser häufigen Fragen oder öffne unsere FAQ:',
    openFullFaq: 'Komplette FAQ öffnen',
    inputPlaceholder: 'Frage Angel (z. B. Spiele, kostenlos, Audio)...',
    sendAria: 'Frage senden',
    formatOnlineReply: (count, lounges, activeRooms) =>
      count > 0
        ? `Aktuell sind ${count} Nutzer in ${lounges} Themen-Lounges online${activeRooms > 0 ? ` (${activeRooms} aktive 1-zu-1-Chats)` : ''}.`
        : `${lounges} Themen-Lounges sind offen! Klicke auf „Chat starten“, um sofort einzusteigen.`,
    onlineFallbackReply: 'Live-Räume und 5 Themen-Lounges sind bereit—klicke auf der Startseite auf „Chat starten“!',
    categories: [
      { id: 'all', label: 'Alle' },
      { id: 'privacy', label: 'Datenschutz' },
      { id: 'chat', label: 'Chat & Anrufe' },
      { id: 'games', label: '🎮 Spiele' },
      { id: 'safety', label: 'Sicherheit' }
    ],
    games: [
      { id: 'vibe_sync', icon: '🔮', name: 'Vibe Sync', tag: 'Verdeckte Wahl · 5 Decks', desc: 'Überraschungs-Mix, Chill Vibes, Würdest du eher, Deep 3AM oder Flirt & Spicy.' },
      { id: 'memory_flip', icon: '🃏', name: 'Flip the Card', tag: '4×4-Feld · 3 oder 5 Runden', desc: 'Deckt abwechselnd Karten auf und findet Paare schneller als dein Gegenüber.' },
      { id: 'draw_guess', icon: '🎨', name: 'Zeichnen & Raten', tag: '3, 5 oder 10 Runden', desc: 'Male geheime Wörter live auf einer Leinwand, während dein Partner rät.' },
      { id: 'tic_tac_toe', icon: '❌⭕', name: 'Tic-Tac-Toe', tag: 'Schnelles Match', desc: 'Schnelle klassische 3×3-Runde direkt im Chat.' },
      { id: 'rps', icon: '🪨📄✂️', name: 'Schere Stein Papier', tag: 'Best of 3 Duell', desc: 'Wählt geheim euren Zug—beide Entscheidungen erscheinen gleichzeitig.' }
    ],
    generalQuestions: [
      {
        id: 'free-no-signup',
        category: 'privacy',
        q: 'Muss ich zum Chatten bezahlen oder mich anmelden?',
        a: 'Nein! ChatNPlay ist zu 100 % kostenlos ohne Bezahlschranken, Anmeldung, E-Mail oder Handynummer—einfach Spitznamen wählen und loschatten.',
        keywords: ['kostenlos', 'gratis', 'preis', 'bezahlen', 'geld', 'anmeldung', 'registrieren', 'konto', 'login', 'free'],
        followUps: ['data-stored', 'online-now']
      },
      {
        id: 'data-stored',
        category: 'privacy',
        q: 'Werden meine Nachrichten oder Daten gespeichert?',
        a: 'Gespräche sind flüchtig: Nachrichten laufen nur für die Live-Zustellung durch den Arbeitsspeicher und werden am Ende gelöscht—keine Chat-Logs. Nur lokale Einstellungen bleiben im Browser.',
        keywords: ['daten', 'gespeichert', 'speichern', 'protokoll', 'verlauf', 'datenschutz', 'anonym'],
        link: { label: 'Datenschutzerklärung lesen', route: '/privacy' },
        followUps: ['free-no-signup', 'vibe-pass']
      },
      {
        id: 'online-now',
        category: 'chat',
        q: 'Wie viele Personen sind gerade online?',
        a: null,
        keywords: ['online', 'aktiv', 'nutzer', 'leute', 'live', 'wie viele', 'lounges'],
        followUps: ['free-no-signup', 'explore-games']
      },
      {
        id: 'intro-limit',
        category: 'chat',
        q: 'Warum gibt es ein Limit von 2 Einstiegsnachrichten?',
        a: 'Bei neuen Direktnachrichten kannst du zuerst maximal 2 Nachrichten senden. Sobald dein Gegenüber antwortet, schalten sich unbegrenzter Chat und Sprachanrufe frei.',
        keywords: ['2', 'zwei', 'limit', 'einstieg', 'nachricht', 'antwort', 'spam'],
        followUps: ['voice-calls', 'vibe-pass']
      },
      {
        id: 'voice-calls',
        category: 'chat',
        q: 'Kann ich Sprachanrufe führen und wann werden sie frei?',
        a: 'Ja—du kannst reine Audioanrufe führen (ohne Kamera/Video). Im Direktchat schaltet sich die Anruf-Taste nach der Antwort deines Partners frei und startet nur bei Annahme.',
        keywords: ['stimme', 'anruf', 'anrufe', 'audio', 'mikro', 'kamera', 'video', 'voice'],
        followUps: ['intro-limit', 'data-stored']
      },
      {
        id: 'explore-games',
        category: 'all_only',
        q: '🎮 Zeig mir alle ChatNPlay Spiele & Regeln',
        type: 'show_games',
        keywords: ['spiel', 'spiele', 'chat spiele', 'liste'],
        followUps: []
      },
      {
        id: 'vibe-pass',
        category: 'chat',
        q: 'Was sind Vibe Pass & Gespeicherte Vibes?',
        a: 'Wenn beide im Chat auf „Vibe speichern“ tippen, speichert ein anonymer Vibe-Pass-Token lokal im Browser eure Verbindung zum Wiederfinden ohne Social-Media-Daten.',
        keywords: ['vibe', 'pass', 'gespeichert', 'sparks', 'freund'],
        followUps: ['data-stored', 'explore-games']
      },
      {
        id: 'moderation-blocked',
        category: 'safety',
        q: 'Warum wurde meine Nachricht blockiert?',
        a: 'ChatNPlay filtert automatisch Schimpfwörter, fremde Social-Media-Handles und getarnte Telefonnummern vor der Zustellung.',
        keywords: ['moderation', 'blockiert', 'filter', 'schimpfwort', 'instagram', 'whatsapp', 'telefon'],
        link: { label: 'Community-Richtlinien', route: '/guidelines' },
        followUps: ['block-report', 'data-stored']
      },
      {
        id: 'block-report',
        category: 'safety',
        q: 'Was tun bei Beleidigungen oder wenn ich jemanden melden muss?',
        a: 'Missbrauch wird automatisch gefiltert. Zudem kannst du jederzeit im Chat auf Blockieren oder Melden tippen—mehrere Meldungen schalten Störer automatisch stumm.',
        keywords: ['beleidigung', 'missbrauch', 'blockieren', 'melden', 'sicherheit', '18+'],
        link: { label: 'Sicherheitskodex', route: '/safety' },
        followUps: ['moderation-blocked', 'data-stored']
      }
    ],
    gameQuestions: [
      {
        id: 'game-start',
        category: 'games',
        q: 'Wie starte ich ein Spiel mit meinem Partner?',
        a: 'Öffne einen aktiven 1-zu-1-Chat und klicke auf die Spiele-Taste neben dem Eingabefeld. Wähle eines der 5 Spiele—dein Partner erhält sofort eine Einladung im Chat.',
        keywords: ['spiel starten', 'einladung', 'wie spiele'],
        followUps: ['game-split-chat', 'game-draw-guess']
      },
      {
        id: 'game-split-chat',
        category: 'games',
        q: 'Können wir beim Spielen weiter chatten?',
        a: 'Ja! Das 70/30 Split-Studio zeigt Spielfeld und Live-Chat direkt nebeneinander.',
        keywords: ['split', 'nebeneinander', 'weiter chatten'],
        followUps: ['game-draw-guess', 'game-vibe-sync']
      },
      {
        id: 'game-draw-guess',
        category: 'games',
        q: 'Wie funktioniert Zeichnen & Raten?',
        a: 'Wählt 3, 5 oder 10 Runden. Ihr malt abwechselnd geheime Wörter auf der Neon-Leinwand, während der andere live rät.',
        keywords: ['zeichnen', 'raten', 'leinwand', 'runden'],
        followUps: ['game-flip-card', 'game-split-chat']
      },
      {
        id: 'game-flip-card',
        category: 'games',
        q: 'Wie funktioniert Flip the Card (4×4)?',
        a: 'Ein 4×4-Memory-Feld über 3 oder 5 Runden—wer passende Paare aufdeckt, punktet!',
        keywords: ['memory', 'karten', 'flip', '4x4'],
        followUps: ['game-vibe-sync', 'game-ttt-rps']
      },
      {
        id: 'game-vibe-sync',
        category: 'games',
        q: 'Was ist Vibe Sync mit seinen 5 Decks?',
        a: 'Ein Kompatibilitätsspiel mit verdeckten Antworten in 5 Kategorien (Überraschungs-Mix, Chill Vibes, Würdest du eher, Deep 3AM, Flirt & Spicy).',
        keywords: ['vibe sync', 'verdeckt', 'decks', 'fragen'],
        followUps: ['game-ttt-rps', 'game-start']
      },
      {
        id: 'game-ttt-rps',
        category: 'games',
        q: 'Wie laufen Tic-Tac-Toe & Schere Stein Papier ab?',
        a: 'Tic-Tac-Toe spielt ihr direkt auf 3×3 Feldern; Schere Stein Papier läuft als Best-of-3 mit geheimer Wahl pro Runde.',
        keywords: ['tic', 'tac', 'schere', 'stein', 'papier'],
        followUps: ['game-start', 'game-split-chat']
      }
    ]
  },

  es: {
    dir: 'ltr',
    botName: 'Angel',
    botTagline: 'Bienvenido al mar de desconocidos.',
    onlineBadge: 'En línea',
    tapMinimize: 'Toca para minimizar',
    restartChat: 'Reiniciar chat',
    closeBot: 'Cerrar Angel',
    greetingText: '¡Hola, usuario! 👋 Soy Angel — Bienvenido al mar de desconocidos. Elige una pregunta abajo para recibir respuesta al instante:',
    questionnaireTitle: 'Preguntas rápidas',
    tapQuestion: 'Toca una pregunta',
    allGamesHeader: 'Los 5 juegos en vivo de ChatNPlay',
    askGameHeader: 'Haz una pregunta sobre estos juegos:',
    askGameFollowHeader: 'Pregunta sobre los juegos:',
    allQuestionsBtn: '📋 Todas las preguntas',
    gamesShowcaseIntro: (count) =>
      `Aquí tienes los ${count} juegos en vivo para jugar lado a lado mientras chateas. Elige cualquiera abajo:`,
    fallbackText:
      'Solo respondo preguntas predefinidas de ChatNPlay. Prueba eligiendo una de estas o revisa la FAQ completa:',
    openFullFaq: 'Abrir FAQ completa',
    inputPlaceholder: 'Pregunta a Angel (ej. juegos, gratis, voz)...',
    sendAria: 'Enviar pregunta',
    formatOnlineReply: (count, lounges, activeRooms) =>
      count > 0
        ? `Ahora mismo hay ${count} usuario${count === 1 ? '' : 's'} conectado${count === 1 ? '' : 's'} en ${lounges} Salas Temáticas${activeRooms > 0 ? ` (${activeRooms} salas 1 a 1 activas)` : ''}.`
        : `¡Las ${lounges} Salas Temáticas están abiertas! Pulsa "Empezar a chatear" para entrar.`,
    onlineFallbackReply: 'Las salas en vivo están listas: pulsa "Empezar a chatear" en la portada.',
    categories: [
      { id: 'all', label: 'Todo' },
      { id: 'privacy', label: 'Privacidad' },
      { id: 'chat', label: 'Chat y Llamadas' },
      { id: 'games', label: '🎮 Juegos' },
      { id: 'safety', label: 'Seguridad' }
    ],
    games: [
      { id: 'vibe_sync', icon: '🔮', name: 'Vibe Sync', tag: '5 Categorías', desc: 'Mix Sorpresa, Chill Vibes, Qué Prefieres, Deep 3AM o Coqueteo.' },
      { id: 'memory_flip', icon: '🃏', name: 'Voltea la Carta', tag: '4×4 · 3 o 5 rondas', desc: 'Voltea cartas por turnos y encuentra parejas antes que tu pareja.' },
      { id: 'draw_guess', icon: '🎨', name: 'Dibuja y Adivina', tag: '3, 5 o 10 rondas', desc: 'Dibuja palabras secretas en vivo mientras la otra persona adivina.' },
      { id: 'tic_tac_toe', icon: '❌⭕', name: 'Tres en Raya', tag: 'Partida rápida', desc: 'Clásico duelo 3×3 directo dentro de tu chat.' },
      { id: 'rps', icon: '🪨📄✂️', name: 'Piedra Papel Tijera', tag: 'Al mejor de 3', desc: 'Elijan su jugada en secreto y revélenla juntos en cada ronda.' }
    ],
    generalQuestions: [
      {
        id: 'free-no-signup',
        category: 'privacy',
        q: '¿Debo pagar o registrarme para chatear?',
        a: '¡No! ChatNPlay es 100 % gratis sin pagos ni registro, correo o teléfono: solo elige un apodo y entra.',
        keywords: ['gratis', 'pagar', 'precio', 'costo', 'registro', 'registrar', 'cuenta', 'correo'],
        followUps: ['data-stored', 'online-now']
      },
      {
        id: 'data-stored',
        category: 'privacy',
        q: '¿Se guardan mis mensajes o datos personales?',
        a: 'Las conversaciones son efímeras en memoria activa y se borran al terminar el chat: cero registros guardados.',
        keywords: ['datos', 'guardan', 'historial', 'privacidad', 'anonimo'],
        link: { label: 'Política de Privacidad', route: '/privacy' },
        followUps: ['free-no-signup', 'vibe-pass']
      },
      {
        id: 'online-now',
        category: 'chat',
        q: '¿Cuánta gente está conectada ahora?',
        a: null,
        keywords: ['conectados', 'online', 'gente', 'usuarios', 'salas'],
        followUps: ['free-no-signup', 'explore-games']
      },
      {
        id: 'intro-limit',
        category: 'chat',
        q: '¿Por qué hay límite de 2 mensajes iniciales?',
        a: 'Al escribir a alguien nuevo puedes enviar hasta 2 mensajes iniciales. Cuando responde, el chat y llamadas quedan ilimitados.',
        keywords: ['2', 'dos', 'limite', 'mensajes', 'spam'],
        followUps: ['voice-calls', 'vibe-pass']
      },
      {
        id: 'voice-calls',
        category: 'chat',
        q: '¿Puedo hacer llamadas de voz y cuándo se activan?',
        a: 'Sí, llamadas de solo audio sin cámara. Se desbloquean en chats directos tras recibir respuesta y conectan solo si se aceptan.',
        keywords: ['voz', 'llamada', 'audio', 'camara', 'microfono'],
        followUps: ['intro-limit', 'data-stored']
      },
      {
        id: 'explore-games',
        category: 'all_only',
        q: '🎮 Muéstrame los juegos de ChatNPlay',
        type: 'show_games',
        keywords: ['juego', 'juegos', 'jugar'],
        followUps: []
      },
      {
        id: 'vibe-pass',
        category: 'chat',
        q: '¿Qué es Vibe Pass y Vibes Guardados?',
        a: 'Si ambos pulsan Guardar Vibe, un token anónimo guardado localmente en tu navegador os permite reencontraros sin dar redes sociales.',
        keywords: ['vibe', 'pass', 'guardar', 'amigos'],
        followUps: ['data-stored', 'explore-games']
      },
      {
        id: 'moderation-blocked',
        category: 'safety',
        q: '¿Por qué la moderación bloqueó mi mensaje?',
        a: 'Filtramos automáticamente insultos, redes sociales no autorizadas y números telefónicos ocultos para prevenir estafas.',
        keywords: ['moderacion', 'bloqueado', 'filtro', 'spam'],
        link: { label: 'Normas de la Comunidad', route: '/guidelines' },
        followUps: ['block-report', 'data-stored']
      },
      {
        id: 'block-report',
        category: 'safety',
        q: '¿Qué hago si alguien insulta o molesta?',
        a: 'Puedes tocar Bloquear o Reportar al instante en el chat para cortar la conexión inmediatamente.',
        keywords: ['insulto', 'abuso', 'bloquear', 'reportar', 'seguridad', '18+'],
        link: { label: 'Código de Seguridad', route: '/safety' },
        followUps: ['moderation-blocked', 'data-stored']
      }
    ],
    gameQuestions: [
      { id: 'game-start', category: 'games', q: '¿Cómo empiezo un juego en el chat?', a: 'Pulsa el botón Juegos junto a la barra de mensajes en un chat activo y elige uno de los 5 juegos.', keywords: ['empezar', 'iniciar juego'], followUps: ['game-split-chat', 'game-draw-guess'] },
      { id: 'game-split-chat', category: 'games', q: '¿Podemos seguir chateando mientras jugamos?', a: 'Sí, el estudio 70/30 mantiene tablero y chat abiertos lado a lado.', keywords: ['pantalla dividida', 'chatear jugando'], followUps: ['game-draw-guess', 'game-vibe-sync'] },
      { id: 'game-draw-guess', category: 'games', q: '¿Cómo funciona Dibuja y Adivina?', a: 'Turnos de 3, 5 o 10 rondas dibujando en lienzo neón mientras tu pareja adivina.', keywords: ['dibuja', 'adivina'], followUps: ['game-flip-card', 'game-split-chat'] },
      { id: 'game-flip-card', category: 'games', q: '¿Cómo funciona Voltea la Carta?', a: 'Tablero de memoria 4×4 en 3 o 5 rondas buscando pares iguales.', keywords: ['voltea', 'carta', 'memoria'], followUps: ['game-vibe-sync', 'game-ttt-rps'] },
      { id: 'game-vibe-sync', category: 'games', q: '¿Qué es Vibe Sync?', a: 'Respuestas secretas simultáneas en 5 categorías para descubrir afinidad.', keywords: ['vibe sync', 'categorias'], followUps: ['game-ttt-rps', 'game-start'] },
      { id: 'game-ttt-rps', category: 'games', q: '¿Cómo funcionan Tres en Raya y Piedra Papel Tijera?', a: 'Duelos rápidos en vivo dentro del chat sin salir de la sala.', keywords: ['tres en raya', 'piedra', 'papel', 'tijera'], followUps: ['game-start', 'game-split-chat'] }
    ]
  },

  pt: {
    dir: 'ltr',
    botName: 'Angel',
    botTagline: 'Bem-vindo ao mar de desconhecidos.',
    onlineBadge: 'Online',
    tapMinimize: 'Toque para minimizar',
    restartChat: 'Reiniciar chat',
    closeBot: 'Fechar Angel',
    greetingText: 'Olá, usuário! 👋 Eu sou Angel — Bem-vindo ao mar de desconhecidos. Escolha uma pergunta abaixo para resposta imediata:',
    questionnaireTitle: 'Perguntas Rápidas',
    tapQuestion: 'Toque em uma pergunta',
    allGamesHeader: 'Todos os 5 Jogos ao Vivo',
    askGameHeader: 'Faça uma pergunta sobre os jogos:',
    askGameFollowHeader: 'Perguntar sobre jogos:',
    allQuestionsBtn: '📋 Todas as perguntas',
    gamesShowcaseIntro: (count) =>
      `Veja todos os ${count} jogos ao vivo para jogar lado a lado enquanto conversa. Escolha abaixo:`,
    fallbackText:
      'Respondo apenas perguntas pré-carregadas do ChatNPlay. Escolha uma opção abaixo ou abra nosso FAQ:',
    openFullFaq: 'Abrir FAQ Completo',
    inputPlaceholder: 'Pergunte à Angel (ex: jogos, grátis, voz)...',
    sendAria: 'Enviar pergunta',
    formatOnlineReply: (count, lounges, activeRooms) =>
      count > 0
        ? `Agora há ${count} pessoa${count === 1 ? '' : 's'} online em ${lounges} Salas Temáticas${activeRooms > 0 ? ` (${activeRooms} chats 1 a 1 ativos)` : ''}.`
        : `${lounges} Salas Temáticas estão abertas! Clique em "Começar a conversar" para entrar.`,
    onlineFallbackReply: 'As salas estão prontas! Clique em "Começar a conversar" na página inicial.',
    categories: [
      { id: 'all', label: 'Todos' },
      { id: 'privacy', label: 'Privacidade' },
      { id: 'chat', label: 'Chat e Voz' },
      { id: 'games', label: '🎮 Jogos' },
      { id: 'safety', label: 'Segurança' }
    ],
    games: [
      { id: 'vibe_sync', icon: '🔮', name: 'Vibe Sync', tag: '5 Categorias', desc: 'Mix Surpresa, Chill Vibes, O que Prefere, Deep 3AM ou Paquera.' },
      { id: 'memory_flip', icon: '🃏', name: 'Vire a Carta', tag: '4×4 · 3 ou 5 rodadas', desc: 'Vire cartas em turnos para achar pares antes do parceiro.' },
      { id: 'draw_guess', icon: '🎨', name: 'Desenhe e Adivinhe', tag: '3, 5 ou 10 rodadas', desc: 'Desenhe palavras secretas na tela néon enquanto o outro adivinha.' },
      { id: 'tic_tac_toe', icon: '❌⭕', name: 'Jogo da Velha', tag: 'Partida rápida', desc: 'Clássico 3×3 direto dentro do seu chat.' },
      { id: 'rps', icon: '🪨📄✂️', name: 'Pedra Papel Tesoura', tag: 'Melhor de 3', desc: 'Escolha em segredo e revelem juntos cada rodada.' }
    ],
    generalQuestions: [
      { id: 'free-no-signup', category: 'privacy', q: 'Preciso pagar ou me cadastrar para conversar?', a: 'Não! O ChatNPlay é 100% grátis sem cadastro, e-mail ou telefone—basta escolher um apelido.', keywords: ['grátis', 'gratis', 'pagar', 'cadastro', 'conta'], followUps: ['data-stored', 'online-now'] },
      { id: 'data-stored', category: 'privacy', q: 'Minhas mensagens ou dados ficam salvos?', a: 'As conversas vivem apenas em memória temporária e são apagadas quando o chat termina—zero logs.', keywords: ['dados', 'salvos', 'histórico', 'privacidade'], link: { label: 'Política de Privacidade', route: '/privacy' }, followUps: ['free-no-signup', 'vibe-pass'] },
      { id: 'online-now', category: 'chat', q: 'Quantas pessoas estão online agora?', a: null, keywords: ['online', 'pessoas', 'salas', 'ativos'], followUps: ['free-no-signup', 'explore-games'] },
      { id: 'intro-limit', category: 'chat', q: 'Por que há limite de 2 mensagens iniciais?', a: 'Você envia até 2 recados iniciais até o parceiro responder—isso evita spam na caixa de entrada.', keywords: ['2', 'limite', 'mensagens', 'spam'], followUps: ['voice-calls', 'vibe-pass'] },
      { id: 'voice-calls', category: 'chat', q: 'Posso fazer chamadas de voz e quando liberam?', a: 'Sim, apenas áudio sem câmera. Libera após resposta mútua e conecta só se aceito.', keywords: ['voz', 'chamada', 'áudio', 'câmera'], followUps: ['intro-limit', 'data-stored'] },
      { id: 'explore-games', category: 'all_only', q: '🎮 Mostrar todos os jogos do ChatNPlay', type: 'show_games', keywords: ['jogo', 'jogos', 'jogar'], followUps: [] },
      { id: 'vibe-pass', category: 'chat', q: 'O que é Vibe Pass e Vibes Salvos?', a: 'Um token anônimo salvo no seu navegador para reconhecer conexões mútuas sem passar redes sociais.', keywords: ['vibe', 'pass', 'amigos'], followUps: ['data-stored', 'explore-games'] },
      { id: 'moderation-blocked', category: 'safety', q: 'Por que minha mensagem foi bloqueada?', a: 'Bloqueamos automaticamente palavrões, contatos externos e telefones disfarçados contra golpes.', keywords: ['moderação', 'bloqueada', 'filtro'], link: { label: 'Diretrizes da Comunidade', route: '/guidelines' }, followUps: ['block-report', 'data-stored'] },
      { id: 'block-report', category: 'safety', q: 'E se alguém for ofensivo ou mandar spam?', a: 'Toque em Bloquear ou Reportar na hora para desconectar imediatamente.', keywords: ['ofensivo', 'bloquear', 'reportar', 'segurança', '18+'], link: { label: 'Código de Segurança', route: '/safety' }, followUps: ['moderation-blocked', 'data-stored'] }
    ],
    gameQuestions: [
      { id: 'game-start', category: 'games', q: 'Como inicio um jogo com meu parceiro?', a: 'Toque no botão Jogos dentro de qualquer conversa 1 a 1 ativa.', keywords: ['iniciar jogo'], followUps: ['game-split-chat', 'game-draw-guess'] },
      { id: 'game-split-chat', category: 'games', q: 'Dá para continuar conversando enquanto joga?', a: 'Sim! O modo 70/30 mantém o jogo e o chat lado a lado.', keywords: ['dividida', 'conversar jogando'], followUps: ['game-draw-guess', 'game-vibe-sync'] },
      { id: 'game-draw-guess', category: 'games', q: 'Como funciona Desenhe e Adivinhe?', a: 'Desenhe palavras secretas na tela néon em 3, 5 ou 10 rodadas.', keywords: ['desenhe', 'adivinhe'], followUps: ['game-flip-card', 'game-split-chat'] },
      { id: 'game-flip-card', category: 'games', q: 'Como funciona Vire a Carta?', a: 'Jogo da memória 4×4 em 3 ou 5 rodadas.', keywords: ['vire', 'carta', 'memória'], followUps: ['game-vibe-sync', 'game-ttt-rps'] },
      { id: 'game-vibe-sync', category: 'games', q: 'O que é Vibe Sync?', a: 'Perguntas reveladas simultaneamente para testar afinidade.', keywords: ['vibe sync'], followUps: ['game-ttt-rps', 'game-start'] },
      { id: 'game-ttt-rps', category: 'games', q: 'Como funciona Jogo da Velha e Pedra Papel Tesoura?', a: 'Partidas rápidas de 30 segundos direto no chat.', keywords: ['velha', 'pedra', 'papel'], followUps: ['game-start', 'game-split-chat'] }
    ]
  },

  hi: {
    dir: 'ltr',
    botName: 'Angel',
    botTagline: 'अजनबियों के सागर में आपका स्वागत है।',
    onlineBadge: 'ऑनलाइन',
    tapMinimize: 'छोटा करने के लिए टैप करें',
    restartChat: 'चैट रीसेट करें',
    closeBot: 'Angel बंद करें',
    greetingText: 'नमस्ते यूज़र! 👋 मैं Angel हूँ — अजनबियों के सागर में आपका स्वागत है। तुरंत जवाब पाने के लिए नीचे कोई भी सवाल चुनें:',
    questionnaireTitle: 'त्वरित सवाल',
    tapQuestion: 'सवाल पर टैप करें',
    allGamesHeader: 'ChatNPlay के सभी 5 लाइव गेम्स',
    askGameHeader: 'इन गेम्स के बारे में पूछें:',
    askGameFollowHeader: 'गेम से जुड़ा सवाल पूछें:',
    allQuestionsBtn: '📋 सभी सवाल',
    gamesShowcaseIntro: (count) =>
      `यहाँ सभी ${count} लाइव गेम्स हैं जिन्हें आप चैट करते समय साथ-साथ खेल सकते हैं:`,
    fallbackText:
      'मैं केवल पहले से तैयार ChatNPlay सवालों के जवाब देती हूँ। नीचे से कोई सवाल चुनें या पूरा FAQ देखें:',
    openFullFaq: 'पूरा FAQ खोलें',
    inputPlaceholder: 'Angel से पूछें (जैसे गेम्स, मुफ़्त, वॉइस)...',
    sendAria: 'सवाल भेजें',
    formatOnlineReply: (count, lounges, activeRooms) =>
      count > 0
        ? `अभी ${lounges} टॉपिक लाउंज में ${count} यूज़र ऑनलाइन हैं${activeRooms > 0 ? ` (${activeRooms} सक्रिय 1-ऑन-1 चैट)` : ''}।`
        : `${lounges} टॉपिक लाउंज अभी खुले हैं! जुड़ने के लिए "चैट शुरू करें" दबाएँ।`,
    onlineFallbackReply: 'लाइव रूम और 5 टॉपिक लाउंज तैयार हैं—होमपेज पर "चैट शुरू करें" पर क्लिक करें!',
    categories: [
      { id: 'all', label: 'सभी' },
      { id: 'privacy', label: 'गोपनीयता' },
      { id: 'chat', label: 'चैट व कॉल' },
      { id: 'games', label: '🎮 गेम्स' },
      { id: 'safety', label: 'सुरक्षा' }
    ],
    games: [
      { id: 'vibe_sync', icon: '🔮', name: 'वाइब सिंक', tag: '5 श्रेणियाँ', desc: 'गुप्त उत्तर लॉक करें और एक साथ मैचिंग स्कोर देखें।' },
      { id: 'memory_flip', icon: '🃏', name: 'फ़्लिप द कार्ड', tag: '4×4 · 3 या 5 राउंड', desc: 'बारी-बारी कार्ड पलटकर इमोजी जोड़े मिलाएँ।' },
      { id: 'draw_guess', icon: '🎨', name: 'ड्रॉ और गेस', tag: '3, 5 या 10 राउंड', desc: 'नियॉन कैनवास पर चित्र बनाएँ और पार्टनर अंदाज़ा लगाए।' },
      { id: 'tic_tac_toe', icon: '❌⭕', name: 'टिक-टैक-टो', tag: 'तेज़ मैच', desc: 'चैट के अंदर ही तुरंत 3×3 मुकाबला।' },
      { id: 'rps', icon: '🪨📄✂️', name: 'पत्थर कागज़ कैंची', tag: 'बेस्ट ऑफ़ 3', desc: 'चुपचाप चाल चुनें—दोनों के जवाब साथ खुलते हैं।' }
    ],
    generalQuestions: [
      { id: 'free-no-signup', category: 'privacy', q: 'क्या चैट के लिए पैसे या साइन-अप चाहिए?', a: 'नहीं! ChatNPlay 100% मुफ़्त है—कोई ईमेल, फ़ोन या अकाउंट नहीं चाहिए।', keywords: ['मुफ़्त', 'फ्री', 'पैसा', 'साइन-अप', 'लॉगिन', 'free'], followUps: ['data-stored', 'online-now'] },
      { id: 'data-stored', category: 'privacy', q: 'क्या मेरे संदेश या डेटा सेव होते हैं?', a: 'बिल्कुल नहीं। संदेश केवल लाइव सत्र तक मेमोरी में रहते हैं और चैट खत्म होते ही मिट जाते हैं।', keywords: ['डेटा', 'सेव', 'लॉग', 'गोपनीयता', 'प्राइवेसी'], link: { label: 'गोपनीयता नीति पढ़ें', route: '/privacy' }, followUps: ['free-no-signup', 'vibe-pass'] },
      { id: 'online-now', category: 'chat', q: 'अभी कितने लोग ऑनलाइन हैं?', a: null, keywords: ['ऑनलाइन', 'कितने', 'लोग', 'लाइव', 'online'], followUps: ['free-no-signup', 'explore-games'] },
      { id: 'intro-limit', category: 'chat', q: 'शुरुआती 2 मैसेज की सीमा क्यों है?', a: 'नए चैट में जवाब मिलने से पहले अधिकतम 2 मैसेज भेज सकते हैं—इससे स्पैम रुकता है।', keywords: ['2', 'दो', 'सीमा', 'मैसेज', 'स्पैम'], followUps: ['voice-calls', 'vibe-pass'] },
      { id: 'voice-calls', category: 'chat', q: 'क्या वॉइस कॉल कर सकते हैं और यह कब अनलॉक होती है?', a: 'हाँ, केवल ऑडियो कॉल (बिना कैमरे के)। सामने वाले के जवाब के बाद कॉल बटन अनलॉक होता है।', keywords: ['वॉइस', 'कॉल', 'ऑडियो', 'कैमरा', 'voice'], followUps: ['intro-limit', 'data-stored'] },
      { id: 'explore-games', category: 'all_only', q: '🎮 सभी ChatNPlay गेम्स और नियम दिखाएँ', type: 'show_games', keywords: ['गेम', 'गेम्स', 'खेल'], followUps: [] },
      { id: 'vibe-pass', category: 'chat', q: 'Vibe Pass और Saved Vibes क्या हैं?', a: 'दोनों द्वारा Save Vibe दबाने पर ब्राउज़र में गुमनाम टोकन सुरक्षित रहता है ताकि बिना सोशल मीडिया दिए फिर मिल सकें।', keywords: ['वाइब', 'पास', 'vibe'], followUps: ['data-stored', 'explore-games'] },
      { id: 'moderation-blocked', category: 'safety', q: 'मेरा संदेश मॉडरेशन द्वारा ब्लॉक क्यों हुआ?', a: 'हमारा सिस्टम गाली, फ़ोन नंबर और बाहरी सोशल हैंडल स्पैम को अपने आप रोकता है।', keywords: ['ब्लॉक', 'मॉडरेशन', 'फ़िल्टर'], link: { label: 'कम्युनिटी गाइडलाइंस', route: '/guidelines' }, followUps: ['block-report', 'data-stored'] },
      { id: 'block-report', category: 'safety', q: 'अगर कोई गलत व्यवहार करे तो क्या करें?', a: 'चैट में तुरंत Block या Report बटन दबाएँ—रिपीट ऑफेंडर अपने आप म्यूट हो जाते हैं।', keywords: ['गाली', 'रिपोर्ट', 'सुरक्षा', '18+'], link: { label: 'सुरक्षा संहिता', route: '/safety' }, followUps: ['moderation-blocked', 'data-stored'] }
    ],
    gameQuestions: [
      { id: 'game-start', category: 'games', q: 'पार्टनर के साथ गेम कैसे शुरू करें?', a: 'सक्रिय 1-ऑन-1 चैट में गेम्स बटन दबाएँ और 5 में से कोई भी गेम चुनें।', keywords: ['गेम शुरू'], followUps: ['game-split-chat', 'game-draw-guess'] },
      { id: 'game-split-chat', category: 'games', q: 'क्या गेम खेलते हुए चैट चालू रहेगी?', a: 'हाँ! 70/30 स्प्लिट स्क्रीन में गेम और चैट साथ चलते हैं।', keywords: ['स्प्लिट', 'चैट'], followUps: ['game-draw-guess', 'game-vibe-sync'] },
      { id: 'game-draw-guess', category: 'games', q: 'ड्रॉ और गेस कैसे खेलते हैं?', a: '3, 5 या 10 राउंड में कैनवास पर चित्र बनाकर शब्द अनुमान लगाएँ।', keywords: ['ड्रॉ', 'गेस'], followUps: ['game-flip-card', 'game-split-chat'] },
      { id: 'game-flip-card', category: 'games', q: 'फ़्लिप द कार्ड (4×4) क्या है?', a: '4×4 मेमोरी बोर्ड पर जोड़े ढूँढने का खेल।', keywords: ['फ़्लिप', 'कार्ड'], followUps: ['game-vibe-sync', 'game-ttt-rps'] },
      { id: 'game-vibe-sync', category: 'games', q: 'वाइब सिंक क्या है?', a: '5 श्रेणियों में गुप्त उत्तर देकर अनुकूलता देखने का गेम।', keywords: ['वाइब सिंक'], followUps: ['game-ttt-rps', 'game-start'] },
      { id: 'game-ttt-rps', category: 'games', q: 'टिक-टैक-टो और पत्थर कागज़ कैंची कैसे चलते हैं?', a: 'चैट के अंदर ही तेज़ 3×3 और बेस्ट-ऑफ़-3 मुकाबले।', keywords: ['टिक', 'पत्थर'], followUps: ['game-start', 'game-split-chat'] }
    ]
  },

  ar: {
    dir: 'rtl',
    botName: 'Angel',
    botTagline: 'مرحباً بك في بحر الغرباء.',
    onlineBadge: 'متصل',
    tapMinimize: 'اضغط للتصغير',
    restartChat: 'إعادة تشغيل الدردشة',
    closeBot: 'إغلاق Angel',
    greetingText: 'مرحباً أيها المستخدم! 👋 أنا Angel — مرحباً بك في بحر الغرباء. اختر أي سؤال أدناه للحصول على إجابة فورية:',
    questionnaireTitle: 'الأسئلة السريعة',
    tapQuestion: 'اختر سؤالاً',
    allGamesHeader: 'جميع الألعاب الـ 5 المباشرة',
    askGameHeader: 'اسأل عن هذه الألعاب:',
    askGameFollowHeader: 'اسأل عن الألعاب:',
    allQuestionsBtn: '📋 كل الأسئلة',
    gamesShowcaseIntro: (count) =>
      `إليك جميع الألعاب الـ ${count} المباشرة التي يمكنك لعبها بجانب الدردشة. اختر سؤالاً أدناه:`,
    fallbackText:
      'أجيب فقط عن أسئلة ChatNPlay الجاهزة. جرّب اختيار أحد الأسئلة الشائعة أو راجع صفحة الأسئلة:',
    openFullFaq: 'فتح الأسئلة الشائعة',
    inputPlaceholder: 'اسأل Angel (مثال: ألعاب، مجاني، صوت)...',
    sendAria: 'إرسال السؤال',
    formatOnlineReply: (count, lounges, activeRooms) =>
      count > 0
        ? `يوجد الآن ${count} متصل في ${lounges} غرف مواضيع${activeRooms > 0 ? ` (${activeRooms} محادثة فردية نشطة)` : ''}.`
        : `${lounges} غرف مواضيع مفتوحة الآن! اضغط "ابدأ الدردشة" للانضمام فوراً.`,
    onlineFallbackReply: 'الغرف المباشرة جاهزة—اضغط "ابدأ الدردشة" في الصفحة الرئيسية!',
    categories: [
      { id: 'all', label: 'الكل' },
      { id: 'privacy', label: 'الخصوصية' },
      { id: 'chat', label: 'الدردشة والصوت' },
      { id: 'games', label: '🎮 الألعاب' },
      { id: 'safety', label: 'الأمان' }
    ],
    games: [
      { id: 'vibe_sync', icon: '🔮', name: 'تناغم الأجواء Vibe Sync', tag: '5 مجموعات', desc: 'إجابات سرية تُكشف معاً لقياس التوافق.' },
      { id: 'memory_flip', icon: '🃏', name: 'اقلب البطاقة', tag: '4×4 · 3 أو 5 جولات', desc: 'اقلبا البطاقات بالتناوب لاكتشاف الأزواج المتطابقة.' },
      { id: 'draw_guess', icon: '🎨', name: 'ارسم وخمّن', tag: '3 أو 5 أو 10 جولات', desc: 'ارسم كلمة سرية مباشرة بينما يخمنها شريكك.' },
      { id: 'tic_tac_toe', icon: '❌⭕', name: 'إكس أو', tag: 'مباراة سريعة', desc: 'تحدي 3×3 سريع داخل المحادثة.' },
      { id: 'rps', icon: '🪨📄✂️', name: 'حجر ورقة مقص', tag: 'الأفضل من 3', desc: 'اختر حركتك سراً وتُكشف النتيجة معاً.' }
    ],
    generalQuestions: [
      { id: 'free-no-signup', category: 'privacy', q: 'هل أحتاج للدفع أو التسجيل للدردشة؟', a: 'لا! ChatNPlay مجاني 100% دون اشتراكات أو بريد أو هاتف—اختر اسماً مستعاراً وابدأ فوراً.', keywords: ['مجاني', 'دفع', 'تسجيل', 'حساب', 'free'], followUps: ['data-stored', 'online-now'] },
      { id: 'data-stored', category: 'privacy', q: 'هل تُحفظ رسائلي أو بياناتي الشخصية؟', a: 'المحادثات مؤقتة في الذاكرة النشطة وتُمحى فور انتهاء الجلسة—صفر سجلات محفوظة.', keywords: ['بيانات', 'حفظ', 'سجل', 'خصوصية'], link: { label: 'سياسة الخصوصية', route: '/privacy' }, followUps: ['free-no-signup', 'vibe-pass'] },
      { id: 'online-now', category: 'chat', q: 'كم عدد المتصلين الآن؟', a: null, keywords: ['متصل', 'كم', 'أونلاين', 'غرف'], followUps: ['free-no-signup', 'explore-games'] },
      { id: 'intro-limit', category: 'chat', q: 'لماذا يوجد حد رسالتين في البداية؟', a: 'يمكنك إرسال رسالتين في البداية حتى يرد الطرف الآخر لمنع الإزعاج والسبام.', keywords: ['رسالتين', 'حد', 'سبام'], followUps: ['voice-calls', 'vibe-pass'] },
      { id: 'voice-calls', category: 'chat', q: 'هل يمكنني إجراء مكالمات صوتية ومتى تفتح؟', a: 'نعم، صوت فقط بدون كاميرا. تتاح بعد رد الطرف الآخر وتبدأ عند القبول فقط.', keywords: ['صوت', 'مكالمة', 'كاميرا'], followUps: ['intro-limit', 'data-stored'] },
      { id: 'explore-games', category: 'all_only', q: '🎮 اعرض لي جميع ألعاب ChatNPlay', type: 'show_games', keywords: ['لعبة', 'ألعاب', 'لعب'], followUps: [] },
      { id: 'vibe-pass', category: 'chat', q: 'ما هو Vibe Pass؟', a: 'رمز محلي مجهول في المتصفح يحفظ التواصل المتبادل دون تبادل حسابات شخصية.', keywords: ['vibe', 'رمز'], followUps: ['data-stored', 'explore-games'] },
      { id: 'moderation-blocked', category: 'safety', q: 'لماذا حُظرت رسالتي؟', a: 'يتم حظر الألفاظ المسيئة وأرقام الهواتف والروابط الدعائية تلقائياً لحماية المستخدمين.', keywords: ['حظر', 'فلتر', 'ممنوع'], link: { label: 'إرشادات المجتمع', route: '/guidelines' }, followUps: ['block-report', 'data-stored'] },
      { id: 'block-report', category: 'safety', q: 'ماذا أفعل عند وجود إساءة أو إزعاج؟', a: 'اضغط حظر أو إبلاغ داخل الدردشة للفصل الفوري ومنع المتصل من مراسلتك.', keywords: ['إساءة', 'بلاغ', 'أمان', '18+'], link: { label: 'ميثاق الأمان', route: '/safety' }, followUps: ['moderation-blocked', 'data-stored'] }
    ],
    gameQuestions: [
      { id: 'game-start', category: 'games', q: 'كيف أبدأ لعبة مع شريكي؟', a: 'اضغط زر الألعاب بجانب مربع الكتابة واختر أي لعبة من الألعاب الخمس.', keywords: ['بدء لعبة'], followUps: ['game-split-chat', 'game-draw-guess'] },
      { id: 'game-split-chat', category: 'games', q: 'هل تبقى الدردشة مفتوحة أثناء اللعب؟', a: 'نعم، الشاشة المنقسمة 70/30 تعرض اللعبة والدردشة معاً.', keywords: ['شاشة منقسمة'], followUps: ['game-draw-guess', 'game-vibe-sync'] },
      { id: 'game-draw-guess', category: 'games', q: 'كيف تعمل لعبة ارسم وخمّن؟', a: 'ارسم الكلمة السرية خلال 3 أو 5 أو 10 جولات بينما يخمن شريكك.', keywords: ['ارسم', 'خمن'], followUps: ['game-flip-card', 'game-split-chat'] },
      { id: 'game-flip-card', category: 'games', q: 'كيف تعمل لعبة اقلب البطاقة؟', a: 'تحدي ذاكرة 4×4 للعثور على الأزواج المتطابقة.', keywords: ['بطاقة', 'ذاكرة'], followUps: ['game-vibe-sync', 'game-ttt-rps'] },
      { id: 'game-vibe-sync', category: 'games', q: 'ما هي لعبة Vibe Sync؟', a: 'أسئلة سرية متزامنة في 5 مجموعات لقياس التوافق.', keywords: ['vibe sync'], followUps: ['game-ttt-rps', 'game-start'] },
      { id: 'game-ttt-rps', category: 'games', q: 'كيف تعمل إكس أو وحجر ورقة مقص؟', a: 'جولات سريعة مباشرة داخل المحادثة.', keywords: ['حجر', 'ورقة', 'مقص'], followUps: ['game-start', 'game-split-chat'] }
    ]
  }
};

export function getChatbotLocaleConfig(locale) {
  return CHATBOT_STRINGS[locale] || CHATBOT_STRINGS.en;
}

export function localizeChatbotHref(locale, route) {
  if (!route) return '/';
  if (locale === 'en') return route;
  return route === '/' ? `/${locale}` : `/${locale}${route}`;
}
