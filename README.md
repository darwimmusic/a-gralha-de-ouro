# A Gralha de Ouro

[**Entrar na taverna**](https://a-gralha-de-ouro.vercel.app/) · [Instagram](https://www.instagram.com/viihferreira/) · [GitHub](https://github.com/darwimmusic) · [Créditos](CREDITOS.md)

Meu portfólio interativo medieval. Aqui, cada jogo ocupa um canto da taverna. Puxe uma cadeira para desafiar Ivo nos dados, siga a música no duelo de canecas ou leve a disputa para o pátio. Antes de ir embora, peça **Ferro e Malte** e olhe para as janelas.

A Gralha de Ouro é um dos espaços do meu multiverso em construção. Em breve, outras portas vão se abrir.

**Criação e direção criativa integral de Victor** · Teste público R11 · Um jogador

[![A banda durante Ferro e Malte, em uma captura do jogo](taverna.jpg)](https://a-gralha-de-ouro.vercel.app/)

## Primeira visita

No celular, a página carrega mapas de iluminação mais leves. A primeira visita transfere até cerca de 17 MB de código, cenário e primeira faixa no celular ou 37 MB no computador, antes da compressão do servidor.

## Jogar pelo celular

Use um navegador com WebGL 2. A taverna funciona em pé e deitada. Para jogar no pátio, experimente virar a tela de lado.

- **Caminhar** — Use o controle de madeira à esquerda. Arraste o cenário com o outro dedo para olhar. Aproxime-se das mesas para revelar as ações.
- **Balcão e palco** — Toque em **Conversar** para ouvir as dicas de Bento em texto. Segure o botão de beber e deslize para cima ou para baixo para dosar a inclinação. No palco, toque em **Trocar** para escolher e em **Show** para deixar uma moeda.
- **Xadrez** — Toque na peça e depois na casa. Arraste para girar, faça pinça para aproximar e toque na seta circular para recentrar.
- **Dados** — Toque em **Lançar**. Quando houver pontos na mesa, **Guardar** passa a vez para Ivo.
- **Canecas** — Toque em um dos quatro números para iniciar. Siga a batida e mantenha o dedo na tecla até o fim das notas longas.
- **Arco e machado** — Arraste para mirar. Segure **Puxar** ou **Balançar** e solte para lançar. É possível corrigir a mira enquanto segura. Use dois dedos para girar e ampliar a visão.
- **Sair** — O botão no canto superior direito devolve você ao salão.

A música começa com uma entrada gradual de quatro segundos até 50% do volume do jogo. Se o navegador bloquear o início automático, toque na tela. Use o alto-falante para silenciar ou retomar.

**Luzes pulsantes** — Toque em **Luz de show** junto ao nome da faixa antes de fazer o pedido se preferir a luz suave, sem apagões ou giros rápidos.

## Jogar pelo computador

Use teclado e mouse. **M** alterna o som. A música começa automaticamente quando o navegador permite. Um clique ou uma tecla libera o som nos demais casos.

**Aviso de luzes pulsantes** — Antes de pedir uma música, pressione **L** para usar a luz suave, sem giros, apagões ou pulsos rápidos. Os pedidos começam com luz de show por padrão.

| Onde | Como jogar |
| --- | --- |
| Salão | Ande com **WASD**, arraste para olhar e use **E** para interagir. **Esc** sai da atividade. |
| Cartaz à esquerda de quem entra | Aproxime-se, vire para a parede da entrada e pressione **E** para abrir meus perfis. |
| Balcão | Converse com Bento usando **Q**. Peça uma bebida com **E**. Segure **Espaço** para beber e use a roda para inclinar a caneca. |
| Palco | **Q** troca a canção. **E** deixa uma moeda no pote e inicia o show. As setas junto ao título retornam à seleção gratuita. |
| Xadrez | Jogue de brancas. Clique na peça e no destino. Arraste para girar, use a roda para aproximar e **R** para recentrar. |
| Dados | Desafie Ivo. **E** lança e **G** guarda os pontos. Quem chegar a 50 primeiro vence. |
| Duelo de canecas | Sente-se, use **E** para começar e siga a batida com **1 2 3 4**. Segure nas notas longas. |
| Arco e machado | Saia pela passagem lateral. Segure o botão esquerdo para preparar o lançamento e solte para disparar. Gire com o direito. |

Cada visita começa com dez moedas fictícias. Uma ficha por jogo vale para todas as revanches. Se o saldo acabar, a casa oferece a ficha. Cada vitória dá uma moeda. Recarregar reinicia a visita.

## Rodar uma cópia local

Com Python 3 instalado, abra o terminal na raiz do repositório e execute o comando abaixo.

    python -m http.server 8000 --bind 127.0.0.1

Abra [localhost na porta 8000](http://127.0.0.1:8000/). O jogo é estático e dispensa instalação de dependências. Os módulos editáveis ficam em [src](src/), os mapas em [mapas](mapas/) e as gravações em [audio](audio/). O arquivo [vercel.json](vercel.json) configura a hospedagem.

Para relatar um problema, [abra uma issue](https://github.com/darwimmusic/a-gralha-de-ouro/issues) e conte qual navegador usou, onde estava na taverna e o que aconteceu.
