document.addEventListener('DOMContentLoaded', () => {
    // 1. Exibir Data Atual Formatada
    const dataAtualEl = document.getElementById('data-atual');
    const hoje = new Date();
    const opcoesData = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    dataAtualEl.textContent = hoje.toLocaleDateString('pt-BR', opcoesData);

    // 2. Gerenciamento de Cor Litúrgica (Automática ou Manual)
    const seletorLiturgico = document.getElementById('cor-liturgica');
    const nomeTempoLiturgico = document.getElementById('nome-tempo-liturgico');

    const nomesTempos = {
        verde: 'Tempo Comum • Esperança e Crescimento',
        roxo: 'Advento / Quaresma • Conversão e Espera',
        branco: 'Tempo Pascal / Natal / Festas • Alegria e Luz',
        vermelho: 'Pentecostes / Mártires • Fogo do Espírito e Amor',
        rosa: 'Domingo Gaudete / Laetare • Júbilo Próximo'
    };

    function detectarCorLiturgicaAutomatica(data) {
        const mes = data.getMonth() + 1;
        const dia = data.getDate();

        if ((mes === 12 && dia >= 25) || (mes === 1 && dia <= 12)) return 'branco';
        if ((mes === 11 && dia >= 27) || (mes === 12 && dia <= 24)) return 'roxo';
        if (mes === 3) return 'roxo';
        if (mes === 4) return 'branco';
        if (mes === 5 && dia >= 15 && dia <= 25) return 'vermelho';

        return 'verde';
    }

    const preferenciaSalva = localStorage.getItem('corLiturgicaPreferencia') || 'auto';
    seletorLiturgico.value = preferenciaSalva;
    atualizarTema(preferenciaSalva);

    seletorLiturgico.addEventListener('change', (e) => {
        const escolha = e.target.value;
        localStorage.setItem('corLiturgicaPreferencia', escolha);
        atualizarTema(escolha);
    });

    function atualizarTema(escolha) {
        const corFinal = escolha === 'auto' ? detectarCorLiturgicaAutomatica(hoje) : escolha;
        document.body.setAttribute('data-tema', corFinal);
        const prefixoAuto = escolha === 'auto' ? 'Automático: ' : '';
        nomeTempoLiturgico.textContent = prefixoAuto + (nomesTempos[corFinal] || nomesTempos.verde);
    }

    // 3. Navegação por Abas
    const botoesAba = document.querySelectorAll('.aba-btn');
    const conteudosAba = document.querySelectorAll('.conteudo-aba');

    botoesAba.forEach(btn => {
        btn.addEventListener('click', () => {
            botoesAba.forEach(b => b.classList.remove('ativo'));
            conteudosAba.forEach(c => c.classList.remove('ativo'));

            btn.classList.add('ativo');
            const alvo = document.getElementById(`aba-${btn.dataset.aba}`);
            if (alvo) alvo.classList.add('ativo');
        });
    });

    // 4. Banco de Versículos Diários
    const versiculos = [
        { texto: '"O Senhor é o meu pastor, nada me faltará."', ref: 'Salmo 23, 1' },
        { texto: '"Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei."', ref: 'Mateus 11, 28' },
        { texto: '"Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho."', ref: 'Salmo 119, 105' },
        { texto: '"Não tenhas medo, porque eu estou contigo; não te assustes, porque eu sou o teu Deus."', ref: 'Isaías 41, 10' },
        { texto: '"Tudo posso naquele que me fortalece."', ref: 'Filipenses 4, 13' },
        { texto: '"Alegrai-vos sempre no Senhor; outra vez digo: alegrai-vos!"', ref: 'Filipenses 4, 4' },
        { texto: '"Sede fortes e corajosos! Não temais, pois o Senhor vosso Deus vai convosco."', ref: 'Deuteronômio 31, 6' }
    ];

    const textoVersiculoEl = document.getElementById('texto-versiculo');
    const refVersiculoEl = document.getElementById('referencia-versiculo');
    const btnNovoVersiculo = document.getElementById('btn-novo-versiculo');

    const diaDoAno = Math.floor((hoje - new Date(hoje.getFullYear(), 0, 0)) / 86400000);
    let indiceVersiculo = diaDoAno % versiculos.length;
    mostrarVersiculo(indiceVersiculo);

    btnNovoVersiculo.addEventListener('click', () => {
        indiceVersiculo = (indiceVersiculo + 1) % versiculos.length;
        mostrarVersiculo(indiceVersiculo);
    });

    function mostrarVersiculo(indice) {
        textoVersiculoEl.textContent = versiculos[indice].texto;
        refVersiculoEl.textContent = versiculos[indice].ref;
    }

    // 5. Diário Espiritual (Persistência no LocalStorage)
    const formDiario = document.getElementById('form-diario');
    const listaNotasEl = document.getElementById('lista-notas');
    const btnExportar = document.getElementById('btn-exportar-notas');

    let notas = JSON.parse(localStorage.getItem('diarioEspiritualNotas')) || [];
    renderizarNotas();

    formDiario.addEventListener('submit', (e) => {
        e.preventDefault();
        const titulo = document.getElementById('titulo-nota').value.trim();
        const texto = document.getElementById('texto-nota').value.trim();

        if (!titulo || !texto) return;

        const novaNota = {
            id: Date.now(),
            titulo,
            texto,
            data: new Date().toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        notas.unshift(novaNota);
        salvarNotas();
        renderizarNotas();
        formDiario.reset();
    });

    function salvarNotas() {
        localStorage.setItem('diarioEspiritualNotas', JSON.stringify(notas));
    }

    function renderizarNotas() {
        if (notas.length === 0) {
            listaNotasEl.innerHTML = '<p class="aviso-local">Você ainda não escreveu nenhuma reflexão. Comece hoje!</p>';
            return;
        }

        listaNotasEl.innerHTML = notas.map(nota => `
            <div class="nota-item">
                <div class="nota-topo">
                    <h3>${escaparHTML(nota.titulo)}</h3>
                    <span class="nota-data">${nota.data}</span>
                </div>
                <p class="nota-texto">${escaparHTML(nota.texto)}</p>
                <button class="btn-excluir" onclick="excluirNota(${nota.id})">Excluir anotação</button>
            </div>
        `).join('');
    }

    window.excluirNota = function(id) {
        if (confirm('Deseja realmente apagar esta anotação do seu diário?')) {
            notas = notas.filter(n => n.id !== id);
            salvarNotas();
            renderizarNotas();
        }
    };

    btnExportar.addEventListener('click', () => {
        if (notas.length === 0) {
            alert('Não há anotações para exportar.');
            return;
        }
        const conteudo = notas.map(n => `Data: ${n.data}\nTítulo: ${n.titulo}\nReflexão:\n${n.texto}\n----------------------------------------`).join('\n\n');
        const blob = new Blob([conteudo], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `meu-diario-espiritual-${hoje.toISOString().slice(0,10)}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    });

    // 6. Homilias e Reflexões Diárias
    const homilias = [
        {
            titulo: 'Homilia do Dia: A Confiança na Providência',
            leitura: 'Evangelho segundo São Mateus 6, 25-34',
            paragrafos: [
                'Muitas vezes nos deixamos consumir pelas preocupações do amanhã e esquecemos que temos um Pai que cuida de cada detalhe da nossa existência. Quando Jesus nos convida a observar as aves do céu e os lírios do campo, Ele não está incentivando a acomodação, mas sim a libertação da ansiedade que paralisa a alma.',
                'Buscar em primeiro lugar o Reino de Deus significa colocar os valores do Evangelho — o amor, o perdão, a justiça e a caridade — no centro das nossas decisões diárias. Quando o coração está ordenado em Deus, todas as outras coisas encontram o seu devido lugar.',
                'Propósito para hoje: Entregue em oração aquela preocupação que mais tira a sua paz neste momento e dê um passo concreto de confiança.'
            ]
        },
        {
            titulo: 'Homilia do Dia: Permanecer no Amor de Cristo',
            leitura: 'Evangelho segundo São João 15, 9-17',
            paragrafos: [
                'Jesus nos revela o segredo da verdadeira alegria: permanecer no seu amor. Assim como o ramo não pode dar fruto por si mesmo se não permanecer na videira, nossa vida espiritual seca quando nos afastamos da oração e dos sacramentos.',
                'O mandamento novo não é um peso jurídico, mas um transbordamento: amar como fomos amados primeiro. No cotidiano, isso se traduz na paciência com os defeitos alheios, na escuta atenta e no serviço silencioso.',
                'Propósito para hoje: Pratique um gesto concreto de caridade ou reconciliação com alguém próximo de você.'
            ]
        },
        {
            titulo: 'Homilia do Dia: A Casa Construída sobre a Rocha',
            leitura: 'Evangelho segundo São Mateus 7, 21.24-27',
            paragrafos: [
                'Ouvir a Palavra de Deus é o primeiro passo, mas é a prática que escava o alicerce profundo da nossa fé. As tempestades, os ventos e as provações chegam para todos, tanto para o prudente quanto para o insensato.',
                'A diferença está no fundamento. Quem transforma a escuta do Evangelho em atitudes concretas não desaba diante das crises, pois sua segurança não está nas circunstâncias externas, mas na fidelidade de Deus.',
                'Propósito para hoje: Releia um trecho curto do Evangelho e escolha uma palavra para colocar em prática até o fim do dia.'
            ]
        }
    ];

    let indiceHomilia = diaDoAno % homilias.length;
    const homiliaTituloEl = document.getElementById('homilia-titulo');
    const homiliaLeituraEl = document.getElementById('homilia-leitura');
    const homiliaCorpoEl = document.getElementById('homilia-corpo');
    const btnTrocarHomilia = document.getElementById('btn-trocar-homilia');

    function mostrarHomilia(idx) {
        const h = homilias[idx];
        homiliaTituloEl.textContent = h.titulo;
        homiliaLeituraEl.textContent = h.leitura;
        homiliaCorpoEl.innerHTML = h.paragrafos.map(p => `<p>${p}</p>`).join('');
    }

    mostrarHomilia(indiceHomilia);
    btnTrocarHomilia.addEventListener('click', () => {
        indiceHomilia = (indiceHomilia + 1) % homilias.length;
        mostrarHomilia(indiceHomilia);
    });

    // 7. Orações Tradicionais
    const oracoes = [
        {
            titulo: 'Oração da Manhã',
            texto: 'Senhor, no silêncio deste dia que amanhece, venho pedir-Te a paz, a sabedoria e a força.\n\nQuero olhar hoje o mundo com olhos cheios de amor, ser paciente, compreensivo, manso e prudente.\n\nVer além das aparências os Teus filhos como Tu mesmo os vês, e assim não ver senão o bem em cada um. Amém.'
        },
        {
            titulo: 'Oração ao Espírito Santo',
            texto: 'Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do Vosso Amor.\n\nEnviai o Vosso Espírito e tudo será criado, e renovareis a face da terra.\n\nOremos: Ó Deus que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, fazei que apreciemos retamente todas as coisas segundo o mesmo Espírito e gozemos sempre da sua consolação. Por Cristo Senhor Nosso. Amém.'
        },
        {
            titulo: 'Alma de Cristo (Anima Christi)',
            texto: 'Alma de Cristo, santificai-me.\nCorpo de Cristo, salvai-me.\nSangue de Cristo, inebriai-me.\nÁgua do lado de Cristo, lavai-me.\nPaixão de Cristo, confortai-me.\nÓ bom Jesus, ouvi-me.\nDentro das Vossas chagas, escondei-me.\nNão permitais que eu me separe de Vós. Amém.'
        },
        {
            titulo: 'Oração da Noite (Exame de Consciência)',
            texto: 'Senhor meu Deus, agradeço-Te por este dia que chega ao fim. Pelas alegrias vividas, pelas pessoas que encontrei e até pelas dificuldades que me fizeram crescer.\n\nPeço perdão pelas vezes em que faltei no amor, na paciência ou na caridade.\n\nGuarda o meu sono e o da minha família sob a Tua proteção. Amém.'
        }
    ];

    const containerOracoes = document.getElementById('container-oracoes');
    containerOracoes.innerHTML = oracoes.map(o => `
        <article class="card oracao-card">
            <h3>${o.titulo}</h3>
            <p>${o.texto}</p>
        </article>
    `).join('');

    // 8. Notícias do Vaticano (Via RSS Público convertido em JSON no navegador)
    const listaNoticiasEl = document.getElementById('lista-noticias');
    const btnAtualizarNoticias = document.getElementById('btn-atualizar-noticias');

    async function carregarNoticiasVaticano() {
        listaNoticiasEl.innerHTML = '<p class="aviso-local">Buscando atualizações do Vatican News...</p>';
        const rssUrl = encodeURIComponent('https://www.vaticannews.va/pt.rss.xml');
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`;

        try {
            const resposta = await fetch(apiUrl);
            if (!resposta.ok) throw new Error('Falha na rede');
            const dados = await resposta.json();

            if (dados.status === 'ok' && dados.items && dados.items.length > 0) {
                listaNoticiasEl.innerHTML = dados.items.slice(0, 6).map(item => {
                    const dataPub = new Date(item.pubDate).toLocaleDateString('pt-BR', {
                        day: '2-digit', month: 'long', year: 'numeric'
                    });
                    const resumoLimpo = item.description.replace(/<[^>]*>?/gm, '').slice(0, 180) + '...';
                    return `
                        <article class="noticia-item">
                            <h3><a href="${item.link}" target="_blank" rel="noopener noreferrer">${item.title}</a></h3>
                            <p class="noticia-meta">Publicado em ${dataPub}</p>
                            <p>${resumoLimpo}</p>
                        </article>
                    `;
                }).join('');
            } else {
                exibirNoticiasFallback();
            }
        } catch (erro) {
            exibirNoticiasFallback();
        }
    }

    function exibirNoticiasFallback() {
        listaNoticiasEl.innerHTML = `
            <article class="noticia-item">
                <h3><a href="https://www.vaticannews.va/pt.html" target="_blank" rel="noopener noreferrer">Acompanhe as notícias oficiais no portal Vatican News</a></h3>
                <p class="noticia-meta">Portal Oficial da Santa Sé</p>
                <p>Não foi possível carregar o feed automático neste momento (verifique sua conexão). Clique no título acima para acessar diretamente as mensagens do Papa, audiências e notícias da Igreja em português.</p>
            </article>
        `;
    }

    carregarNoticiasVaticano();
    btnAtualizarNoticias.addEventListener('click', carregarNoticiasVaticano);

    function escaparHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
