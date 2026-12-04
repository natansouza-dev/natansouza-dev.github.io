"""Build pt/index.html from index.html.

Run after any change to the English page:  python3 tools/build-pt.py
Every pair must be found, so a changed English sentence fails loudly instead of being left untranslated.
The projects open in English (live view and links); only the page and the phone screens are in Portuguese.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "index.html").read_text(encoding="utf-8")

PAIRS = [
    # head
    ('<html lang="en">', '<html lang="pt-BR">'),
    ("<title>Natan Souza · Web developer</title>", "<title>Natan Souza · Desenvolvedor web</title>"),
    ('content="Natan Souza designs and builds websites and web systems, each with its own identity. Spin through the work and try every project live."',
     'content="Natan Souza cria sites e sistemas web, cada um com identidade própria. Gire a roda e teste cada projeto ao vivo."'),
    ('<link rel="canonical" href="https://natansouza-dev.github.io/">', '<link rel="canonical" href="https://natansouza-dev.github.io/pt/">'),
    ('<meta property="og:title" content="Natan Souza · Web developer">', '<meta property="og:title" content="Natan Souza · Desenvolvedor web">'),
    ('content="Ten projects, ten identities. Spin the wheel and try every website live."', 'content="Dez projetos, dez identidades. Gire a roda e teste cada site ao vivo."'),
    ('<meta property="og:url" content="https://natansouza-dev.github.io/">', '<meta property="og:url" content="https://natansouza-dev.github.io/pt/">'),
    ('<meta property="og:type" content="website">', '<meta property="og:type" content="website">\n  <meta property="og:locale" content="pt_BR">'),
    ('href="favicon.svg"', 'href="../favicon.svg"'),
    ('href="styles.css"', 'href="../styles.css"'),
    ('<script src="script.js" defer></script>', '<script src="live-pt.js" defer></script>\n  <script src="../script.js" defer></script>'),
    # header
    ("Skip to the project list", "Pular para a lista de projetos"),
    ('<a href="#work">Work</a>', '<a href="#work">Projetos</a>'),
    ('<a href="#about">About</a>', '<a href="#about">Sobre</a>'),
    ('<a href="#contact">Contact</a>', '<a href="#contact">Contato</a>'),
    ('aria-label="Main"', 'aria-label="Principal"'),
    ('<a class="lang" href="/pt/" hreflang="pt-BR" lang="pt-BR" title="Ver em português"><b>EN</b><span aria-hidden="true">/</span>PT</a>',
     '<a class="lang" href="/" hreflang="en" lang="en" title="View in English">EN<span aria-hidden="true">/</span><b>PT</b></a>'),
    # wheel
    ("builds websites with personality.", "cria sites com personalidade."),
    ("Drag, use the arrows, or click a phone.", "Arraste, use as setas ou clique num celular."),
    ("Swipe the phones.", "Deslize os celulares."),
    ('aria-label="Project wheel. Use the left and right arrow keys to turn it."', 'aria-label="Roda de projetos. Use as setas esquerda e direita para girar."'),
    ('aria-label="Previous project"', 'aria-label="Projeto anterior"'),
    ('aria-label="Next project"', 'aria-label="Próximo projeto"'),
    ('aria-label="Projects"', 'aria-label="Projetos"'),
    # projects
    ('<span class="tag">In production</span> Web system · Brazil', '<span class="tag">Em produção</span> Sistema web · Brasil'),
    ("Daily shifts, schedules and member payments for a workers' cooperative, behind a two-step sign-in with light and dark modes. Live and in use.",
     "Diárias, escalas e pagamentos dos cooperados de uma cooperativa de trabalho, com login em duas etapas e modo claro e escuro. No ar e em uso."),
    ("Visit the system", "Acessar o sistema"),
    ('<span class="tag">Live</span> Company website · Brazil', '<span class="tag">No ar</span> Site institucional · Brasil'),
    ("The website of a Brazilian company that builds and runs cloud computing and data resilience technology. Dark, precise and calm, built to earn the trust of big organisations.",
     "O site de uma empresa brasileira que desenvolve e opera tecnologia de computação em nuvem e resiliência de dados. Escuro, preciso e sereno, feito para conquistar a confiança de grandes organizações."),
    ("Visit the site", "Acessar o site"),
    ('<span class="tag">Coming soon</span> Web system · Brazil', '<span class="tag">Em breve</span> Sistema web · Brasil'),
    ("Financial management for Médicos do Pantanal. Sign in with e-mail or CPF, in the green and gold of the team's own badge. Launching soon.",
     "Gestão financeira para os Médicos do Pantanal. Login por e-mail ou CPF, no verde e amarelo do próprio brasão da equipe. Lançamento em breve."),
    ("Not public yet", "Ainda não publicado"),
    ("Nepalese restaurant · Putney, London", "Restaurante nepalês · Putney, Londres"),
    ("123 dishes rescued from a PDF. Every price, spice level and nut warning in one data file, a menu that shows one section at a time, and search.",
     "123 pratos resgatados de um PDF. Cada preço, nível de pimenta e aviso de castanhas num só arquivo de dados, um cardápio que mostra uma seção por vez e busca."),
    ("Patisserie · Roehampton, London", "Confeitaria · Roehampton, Londres"),
    ("A cake designer you play with: size, sponge, filling, topping. The cut-open cake changes live, and the design goes straight to the shop.",
     "Um montador de bolos para brincar: tamanho, massa, recheio, cobertura. O bolo cortado muda na hora, e o pedido vai direto para a loja."),
    ("Italian restaurant · Putney, London", "Restaurante italiano · Putney, Londres"),
    ("Navy and gold, the way the restaurant already dresses. Hand-drawn fresh pasta that animates, and a menu served course by course.",
     "Azul-marinho e dourado, como o restaurante já se veste. Massa fresca desenhada à mão que ganha movimento, e um cardápio servido etapa por etapa."),
    ("Thai restaurant · Putney, London", "Restaurante tailandês · Putney, Londres"),
    ('"Lila" means lilac and the dining room is a jungle. Deep green, orchid purple, an orchid that blooms on arrival and a live "open now" sign.',
     '"Lila" quer dizer lilás, e o salão é uma selva. Verde profundo, roxo de orquídea, uma orquídea que floresce na chegada e um aviso de "aberto agora" em tempo real.'),
    ("Neighbourhood café · Roehampton, London", "Café de bairro · Roehampton, Londres"),
    ("The prices lived on a board behind the counter. Now they live in your pocket, with a drink picker that prices every size.",
     "Os preços ficavam numa lousa atrás do balcão. Agora cabem no bolso, com um seletor de bebidas que mostra o preço de cada tamanho."),
    ("Brazilian grill", "Churrascaria brasileira"),
    ("Charcoal, embers and slow fire. Floating sparks, a tabbed menu and table reservations with form validation.",
     "Carvão, brasa e fogo baixo. Faíscas flutuando, cardápio em abas e reserva de mesa com validação de formulário."),
    ("Dental clinic", "Clínica odontológica"),
    ('Booking in three taps: a service, a date, an open slot. A "next available" badge that updates itself, and an FAQ for the questions people call about.',
     'Agendamento em três toques: um serviço, uma data, um horário livre. Um selo de "próximo horário" que se atualiza sozinho e perguntas frequentes para o que as pessoas mais ligam para saber.'),
    # developer
    ("<p class=\"eyebrow\">The developer</p>", "<p class=\"eyebrow\">O desenvolvedor</p>"),
    ("Hi, I'm Natan.<br><span>I build the whole thing.</span>", "Oi, eu sou o Natan.<br><span>Eu construo tudo.</span>"),
    ("Front end, back end, database and deploy. You talk to one person, from the first message to the day it goes live.",
     "Front-end, back-end, banco de dados e deploy. Você fala com uma só pessoa, da primeira mensagem até o dia em que o site vai ao ar."),
    ('aria-label="Skills"', 'aria-label="Habilidades"'),
    ('<span class="sk-k">Ship it</span>', '<span class="sk-k">Entrega</span>'),
    ("What I can build for you", "O que posso criar para você"),
    ('<span class="sv-t">Web systems</span><span class="sv-d">Logins, dashboards, schedules, payments.</span><span class="sv-see">See Cooperam',
     '<span class="sv-t">Sistemas web</span><span class="sv-d">Login, painéis, escalas, pagamentos.</span><span class="sv-see">Ver Cooperam'),
    ('<span class="sv-t">Redesigns</span><span class="sv-d">Keep everything you have. Make it work on a phone.</span><span class="sv-see">See Munal Tandoori',
     '<span class="sv-t">Redesign</span><span class="sv-d">Mantenha tudo o que você tem. Faça funcionar no celular.</span><span class="sv-see">Ver Munal Tandoori'),
    ('<span class="sv-t">Business websites</span><span class="sv-d">An identity drawn from your shop, plus tools your customers use.</span><span class="sv-see">See Vanilla Patisserie',
     '<span class="sv-t">Sites para negócios</span><span class="sv-d">Uma identidade tirada da sua loja, com ferramentas que seus clientes usam.</span><span class="sv-see">Ver Vanilla Patisserie'),
    ('<span class="sv-t">Landing pages</span><span class="sv-d">One page, one goal: a booking, a call, an order.</span><span class="sv-see">See Lumen Dental',
     '<span class="sv-t">Landing pages</span><span class="sv-d">Uma página, um objetivo: uma reserva, uma ligação, um pedido.</span><span class="sv-see">Ver Lumen Dental'),
    # process
    ('<p class="eyebrow">How it works</p>', '<p class="eyebrow">Como funciona</p>'),
    ("Clear quote. Written scope. <mark>No surprises.</mark>", "Orçamento claro. Escopo por escrito. <mark>Sem surpresas.</mark>"),
    ("<h3>Discovery</h3><p>A short call or a few messages. What do your customers need to find, and what should they do next?</p>",
     "<h3>Descoberta</h3><p>Uma ligação rápida ou algumas mensagens. O que seus clientes precisam encontrar e o que devem fazer em seguida?</p>"),
    ("<h3>Identity</h3><p>Your colours, your logo, your story, turned into a look nobody else has.</p>",
     "<h3>Identidade</h3><p>Suas cores, sua logo, sua história, transformadas num visual que ninguém mais tem.</p>"),
    ("<h3>Build</h3><p>Mobile first, accessible and fast, with short progress updates along the way.</p>",
     "<h3>Construção</h3><p>Pensado primeiro para o celular, acessível e rápido, com atualizações curtas pelo caminho.</p>"),
    ("<h3>Launch</h3><p>Live, tested on real phones, with a round of revisions included.</p>",
     "<h3>Lançamento</h3><p>No ar, testado em celulares de verdade, com uma rodada de ajustes incluída.</p>"),
    # manifesto
    ('<p class="eyebrow">The rule</p>', '<p class="eyebrow">A regra</p>'),
    ('class="mf-title">No <span class="strike">templates', 'class="mf-title">Nada de <span class="strike">templates'),
    ('</span>. Every business gets its own <span class="voice-wrap"><span class="voice" id="voice">voice.</span>',
     '</span>. Cada negócio tem a sua própria <span class="voice-wrap"><span class="voice" id="voice">voz.</span>'),
    ("Ten businesses, ten palettes, ten typefaces. Fan through them like a paint deck, and tap a colour to see its website.",
     "Dez negócios, dez paletas, dez fontes. Abra o leque como um mostruário de tintas e toque numa cor para ver o site."),
    ('aria-label="In numbers"', 'aria-label="Em números"'),
    ("<span>projects built</span>", "<span>projetos entregues</span>"),
    ("<span>identities, none alike</span>", "<span>identidades, nenhuma igual</span>"),
    ("<span>average accessibility, out of 100</span>", "<span>de acessibilidade em média, de 100</span>"),
    ("<span>to reply</span>", "<span>para responder</span>"),
    ("Scores: Google Lighthouse, mobile test, December 2026.", "Notas: Google Lighthouse, teste no celular, dezembro de 2026."),
    ('aria-label="The ten identities"', 'aria-label="As dez identidades"'),
    # contact
    ('<p class="eyebrow">Contact</p>', '<p class="eyebrow">Contato</p>'),
    ("Wish your business was online?", "Queria seu negócio na internet?"),
    ("Tell me what you do and who your customers are. I reply within 24 hours, from Campo Grande, Brazil.",
     "Me conte o que você faz e quem são seus clientes. Respondo em até 24 horas, direto de Campo Grande, MS."),
    ("CAMPO GRANDE · MS · BRAZIL ·", "CAMPO GRANDE · MS · BRASIL ·"),
    ("<small>Email</small>", "<small>E-mail</small>"),
    ("subject=New%20project", "subject=Novo%20projeto"),
    # live view
    ("Live website</p>", "Site ao vivo</p>"),
    ("This is the real site, not a video. Scroll it, open the menu, tap the buttons.", "Este é o site de verdade, não um vídeo. Role, abra o menu, toque nos botões."),
    ("Back to the wheel", "Voltar para a roda"),
    ('aria-label="Close live view"', 'aria-label="Fechar visualização ao vivo"'),
]

# replaced everywhere (several occurrences)
ALL = [
    ("text=Hi%20Natan%2C%20I%20saw%20your%20portfolio", "text=Ol%C3%A1%20Natan%2C%20vi%20seu%20portf%C3%B3lio"),
    ("Open in a new tab", "Abrir em nova aba"),
    ("Open site <span", "Abrir site <span"),
    (">Code</a>", ">Código</a>"),
]

out = src
for en, pt in PAIRS:
    if out.count(en) != 1:
        raise SystemExit(f"Expected exactly one match ({out.count(en)} found): {en[:80]}")
    out = out.replace(en, pt)
for en, pt in ALL:
    if en not in out:
        raise SystemExit(f"Not found: {en[:80]}")
    out = out.replace(en, pt)

# images: Portuguese phone screens where they exist, and paths one folder up
import re
def poster(m):
    path = m.group(1)
    pt_path = path.replace(".webp", "-pt.webp")
    return f'data-poster="../{pt_path if (ROOT / pt_path).exists() else path}"'
out = re.sub(r'data-poster="([^"]+)"', poster, out)
out = out.replace('src="img/', 'src="../img/')

(ROOT / "pt").mkdir(exist_ok=True)
(ROOT / "pt" / "index.html").write_text(out, encoding="utf-8")
print("pt/index.html written")
