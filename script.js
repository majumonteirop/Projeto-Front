const produtosMock = [
    {
        id: 1,
        nome: "Clássico Burguer",
        desc: "Pão brioche, blend artesanal de 150g, salada e molho da casa.",
        preco: 28.90,
        imagem: "burguer.jpg"
    },

    {
        id: 2,
        nome: "Master Bacon",
        desc: "Blend de 150g com bacon premium e salada.",
        preco: 34.90,
        imagem: "cheddar.jpg.jpg"
    },

    {
        id: 3,
        nome: "Batata Suprema",
        desc: "Batatas fritas crocantes com cheddar.",
        preco: 18.00,
        imagem: "batata.jpg"
    }
];

// Estado global da aplicação
let itemSelecionadoNoCarrinho = null;


window.addEventListener("DOMContentLoaded", () => {
    carregarCardapio();
    verificarConsentimentoLGPD();
    detectarCanalDeAtendimento();
    
    // Inicia exibindo a tela de cardápio por padrão
    configurarNavegacao();
    exibirTela("cardapio");
});

// Simula a inteligência do front-end em identificar o hardware/canal de acesso
function detectarCanalDeAtendimento() {
    const badge = document.getElementById("badge-canal");
    const largura = window.innerWidth;
    const altura = window.innerHeight;

    // Se a tela for estritamente vertical e de proporções grandes, emula um Totem de autoatendimento física
    if (altura > largura && largura >= 600) {
        badge.innerText = "Canal: Totem Autoatendimento";
        badge.style.backgroundColor = "var(--secondary)";
        badge.style.color = "var(--dark)";
    } else if (largura < 768) {
        badge.innerText = "Canal: Aplicativo Móvel (App)";
        badge.style.backgroundColor = "var(--primary)";
    } else {
        badge.innerText = "Canal: Plataforma Web Desktop";
        badge.style.backgroundColor = "#4a4a4a";
    }
}

/* ==========================================================================
   3. RENDERIZAÇÃO DINÂMICA DO CARDÁPIO
   ========================================================================== */
function carregarCardapio() {
    const gridProdutos = document.getElementById("grid-produtos");
    
    if (!gridProdutos) return;

    // Injeta as strings de HTML baseadas no array de objetos simulados
    gridProdutos.innerHTML = produtosMock.map(produto => `
        <div class="product-card">
            <div class="product-img">
    <img src="${produto.imagem}" alt="${produto.nome}">
</div>
            <div class="product-info">
                <h3>${produto.nome}</h3>
                <p style="color: var(--gray-text); font-size: 0.9rem; margin: 8px 0; flex-grow: 1;">
                    ${produto.desc}
                </p>
                <div class="product-price">R$ ${produto.preco.toFixed(2)}</div>
                <button class="btn" onclick="fluxoIniciarPedido(${produto.id})">Pedir Agora</button>
            </div>
        </div>
    `).join('');
}

/* ==========================================================================
   4. SISTEMA DE NAVEGAÇÃO ENTRE ESTADOS/TELAS
   ========================================================================== */
function configurarNavegacao() {
    const botoesMenu = document.querySelectorAll("#navegacao-principal button");
    
    botoesMenu.forEach(botao => {
        botao.addEventListener("click", () => {
            const destino = botao.getAttribute("data-tela");
            exibirTela(destino);
        });
    });
}

function exibirTela(idTelaAlvo) {
    // Esconde todas as seções logicamente
    const secoes = document.querySelectorAll("#conteudo-principal section");
    secoes.forEach(secao => secao.classList.remove("active"));

    // Remove a classe de destaque visual de todos os botões do menu
    const botoesMenu = document.querySelectorAll("#navegacao-principal button");
    botoesMenu.forEach(btn => btn.classList.remove("active"));

    // Ativa apenas a tela solicitada
    const telaAlvo = document.getElementById(`tela-${idTelaAlvo}`);
    if (telaAlvo) {
        telaAlvo.classList.add("active");
    }

    const botaoAtivo = document.querySelector(`#navegacao-principal button[data-tela="${idTelaAlvo}"]`);
    if (botaoAtivo) {
        botaoAtivo.classList.add("active");
    }
}

function fluxoIniciarPedido(idProduto) {

    itemSelecionadoNoCarrinho = produtosMock.find(p => p.id === idProduto);
    
    const containerCarrinho = document.getElementById("detalhes-carrinho");
    
    if (containerCarrinho && itemSelecionadoNoCarrinho) {
        containerCarrinho.innerHTML = `
            <p style="margin-bottom: 8px;"><strong>Item Selecionado:</strong> ${itemSelecionadoNoCarrinho.nome}</p>
            <p style="margin-bottom: 8px;"><strong>Preparo em:</strong> Unidade Centro</p>
            <hr style="border: 0; border-top: 1px solid var(--gray-light); margin: 8px 0;">
            <p style="font-size: 1.1rem; color: var(--primary);"><strong>Total a Pagar:</strong> R$ ${itemSelecionadoNoCarrinho.preco.toFixed(2)}</p>
        `;
    }

    exibirTela("checkout");
}

function processarPagamentoExterno() {
    const containerCarrinho = document.getElementById("detalhes-carrinho");
    
    if (!containerCarrinho) return;

    containerCarrinho.innerHTML = `
        <div style="text-align: center; padding: 20px;">
            <p>🔄 <strong>Conectando ao gateway de pagamento seguro...</strong></p>
            <p style="font-size: 0.85rem; color: var(--gray-text); margin-top: 5px;">Aguardando retorno do processamento externo do PIX.</p>
        </div>
    `;

    // Desabilita temporariamente o botão para evitar cliques duplicados
    const btnPagamento = document.getElementById("btn-pagamento-externo");
    if (btnPagamento) btnPagamento.disabled = true;


    setTimeout(() => {
        alert("Sucesso! O gateway externo confirmou o recebimento do pagamento.");
        
        // Restaura o botão e avança para a esteira de produção da cozinha
        if (btnPagamento) btnPagamento.disabled = false;
        fluxoAcompanhamentoCozinha();
    }, 2000);
}


document.getElementById("btn-pagamento-externo").addEventListener("click", processarPagamentoExterno);


function fluxoAcompanhamentoCozinha() {
    exibirTela("status");
    
    const textoStatus = document.getElementById("status-texto");
    const barraPreenchimento = document.getElementById("barra-progresso-preenchimento");

  
    textoStatus.innerText = "Recebido & Aguardando Confirmação da Cozinha";
    barraPreenchimento.style.width = "20%";


    setTimeout(() => {
        textoStatus.innerText = "Preparando o seu hambúrguer artesanal...";
        barraPreenchimento.style.width = "60%";
    }, 4000);

    // Estágio 3: Conclusão / Pronto para Retirada (Gatilho após 8 segundos)
    setTimeout(() => {
        textoStatus.innerText = "Pronto! Retire sua senha no balcão da Unidade Centro.";
        barraPreenchimento.style.width = "100%";
        barraPreenchimento.style.backgroundColor = "var(--success)";
    }, 8000);
}

/* ==========================================================================
   7. MECANISMO REGULATÓRIO DE PRIVACIDADE (LGPD)
   ========================================================================== */
function verificarConsentimentoLGPD() {
    const banner = document.getElementById("lgpd-banner");
    const consentimentoDado = localStorage.getItem("lgpd_sistema_lanchonete");

    // Se o cliente já tiver aceitado os termos em acessos anteriores, oculta o banner
    if (consentimentoDado === "aceito" && banner) {
        banner.style.display = "none";
    }
}

document.getElementById("btn-aceitar-lgpd").addEventListener("click", () => {
    localStorage.setItem("lgpd_sistema_lanchonete", "aceito");
    const banner = document.getElementById("lgpd-banner");
    if (banner) banner.style.display = "none";
});

document.getElementById("btn-recusar-lgpd").addEventListener("click", () => {
    // Apenas fecha o banner sem salvar a persistência positiva no navegador
    const banner = document.getElementById("lgpd-banner");
    if (banner) banner.style.display = "none";
});

document.getElementById("btn-resgatar-recompensa").addEventListener("click", () => {
    const campoPontos = document.getElementById("saldo-pontos");
    let saldoAtual = parseInt(campoPontos.innerText);

    if (saldoAtual >= 100) {
        saldoAtual -= 100;
        campoPontos.innerText = saldoAtual;
        alert("Parabéns! Seu cupom de desconto de R$ 10,00 foi ativado e gerado com sucesso.");
    } else {
        alert("Saldo insuficiente. Continue comprando para acumular mais pontos!");
    }

    const carrinho = [];

function fluxoIniciarPedido(idProduto) {

    const produto = produtosMock.find(p => p.id === idProduto);

    carrinho.push(produto);

    atualizarCarrinho();

    document.getElementById("btn-resgatar-recompensa").addEventListener("click", () => {

    const campoPontos = document.getElementById("saldo-pontos");

    let saldoAtual = parseInt(campoPontos.innerText);

    if (saldoAtual >= 100) {

        saldoAtual -= 100;

        campoPontos.innerText = saldoAtual;

        alert("Parabéns! Seu cupom de desconto foi ativado.");

    } else {

        alert("Saldo insuficiente.");

    }

});

}

function atualizarCarrinho() {

    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");

    cartItems.innerHTML = "";

    let total = 0;

    carrinho.forEach(produto => {

        total += produto.preco;

        cartItems.innerHTML += `
            <div class="cart-item">
                <h4>${produto.nome}</h4>
                <span>R$ ${produto.preco.toFixed(2)}</span>
            </div>
        `;

    });

    if(carrinho.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-cart">
                Seu carrinho está vazio.
            </p>
        `;
    }

    cartTotal.innerText = `R$ ${total.toFixed(2)}`;

}

/* FINALIZAR PEDIDO */

const finalizarPedido = document.getElementById("finish-order");

finalizarPedido.addEventListener("click", () => {

    if(carrinho.length === 0) {

        alert("Seu carrinho está vazio.");
        return;
    }

    alert("Pedido enviado com sucesso!");
    

});



    

});